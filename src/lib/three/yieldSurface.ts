import * as THREE from 'three';

/**
 * "Yield surface": a field of term-structure curves receding into depth.
 * Each line is a Nelson to Siegel yield curve (short end on the left, 30Y on
 * the right); depth is time. The surface breathes slowly, as the curve does.
 * Shared by the live hero canvas and the offline poster renderer.
 */
export interface SurfaceOptions {
  lines?: number;
  points?: number;
  interactive?: boolean;
  /** Fixed time (seconds) for deterministic still renders. */
  stillTime?: number;
  pixelRatio?: number;
  palette?: { back: string; mid: string; front: string };
}

const ns = (m: number, b0: number, b1: number, b2: number, tau: number) => {
  const x = m / tau;
  const f = (1 - Math.exp(-x)) / x;
  return b0 + b1 * f + b2 * (f - Math.exp(-x));
};

export function mountYieldSurface(canvas: HTMLCanvasElement, opts: SurfaceOptions = {}) {
  const LINES = opts.lines ?? 46;
  const POINTS = opts.points ?? 140;
  const palette = opts.palette ?? { back: '#0e3a52', mid: '#0b7d3d', front: '#b4f34b' };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: opts.stillTime !== undefined, powerPreference: 'low-power' });
  renderer.setPixelRatio(opts.pixelRatio ?? Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const group = new THREE.Group();
  scene.add(group);

  const W = 16; // x extent (maturity)
  const D = 11; // z extent (time)
  const back = new THREE.Color(palette.back);
  const mid = new THREE.Color(palette.mid);
  const front = new THREE.Color(palette.front);

  const lines: { geo: THREE.BufferGeometry; phase: number; z: number }[] = [];
  for (let i = 0; i < LINES; i++) {
    const t = i / (LINES - 1); // 0 back → 1 front
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(POINTS * 3);
    const col = new Float32Array(POINTS * 3);
    const c = t < 0.6 ? back.clone().lerp(mid, t / 0.6) : mid.clone().lerp(front, (t - 0.6) / 0.4);
    for (let j = 0; j < POINTS; j++) {
      const u = j / (POINTS - 1);
      // fade line ends so the field dissolves at its edges
      const edge = Math.min(1, u * 6, (1 - u) * 6) * (0.25 + 0.75 * Math.pow(t, 1.4));
      col.set([c.r * edge, c.g * edge, c.b * edge], j * 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(geo, mat);
    group.add(line);
    lines.push({ geo, phase: i * 0.37, z: -D / 2 + t * D });
  }

  // Front-curve markers at benchmark tenors
  const tenors = [0.25, 0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30];
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tenors.length * 3), 3));
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: palette.front, size: 0.11, sizeAttenuation: true, transparent: true, opacity: 0.95 }));
  group.add(dots);

  const maturityAt = (u: number) => 0.1 + Math.pow(u, 1.6) * 29.9;
  const xAt = (m: number) => -W / 2 + Math.pow((m - 0.1) / 29.9, 1 / 1.6) * W;

  function update(time: number) {
    for (let i = 0; i < LINES; i++) {
      const { geo, phase, z } = lines[i];
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const k = time * 0.18 + phase * 0.35;
      // curve regime drifts through time: level, slope and curvature
      const b0 = 1.2 + 0.25 * Math.sin(k * 0.7);
      const b1 = -1.1 + 0.7 * Math.sin(k * 0.45 + 1.3);
      const b2 = 1.6 * Math.sin(k * 0.33 + 0.4);
      const tau = 2.2 + 0.8 * Math.sin(k * 0.2);
      for (let j = 0; j < POINTS; j++) {
        const u = j / (POINTS - 1);
        const m = maturityAt(u);
        const y = ns(m, b0, b1, b2, tau) + 0.05 * Math.sin(u * 18 + k * 2.4) * (1 - u);
        pos.setXYZ(j, -W / 2 + u * W, y * 2.1 - 1.2, z);
      }
      pos.needsUpdate = true;
      if (i === LINES - 1) {
        const dp = dotGeo.attributes.position as THREE.BufferAttribute;
        tenors.forEach((m, n) => dp.setXYZ(n, xAt(m), ns(m, b0, b1, b2, tau) * 2.1 - 1.2, z));
        dp.needsUpdate = true;
      }
    }
  }

  let target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  function place() {
    group.rotation.y = -0.5 + current.x * 0.12;
    group.rotation.x = 0.1 + current.y * 0.05;
    camera.position.set(-1.2, 5.2, 16);
    camera.lookAt(-2.2, 0.2, 0);
  }

  function resize() {
    const w = canvas.clientWidth || canvas.width;
    const h = canvas.clientHeight || canvas.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the field filling wide and tall frames alike
    camera.fov = w / h < 1 ? 46 : 32;
    camera.updateProjectionMatrix();
  }
  resize();

  if (opts.stillTime !== undefined) {
    update(opts.stillTime);
    place();
    renderer.render(scene, camera);
    return { dispose: () => renderer.dispose(), renderer };
  }

  let raf = 0;
  let running = true;
  const start = performance.now();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!running) return;
    current.x += (target.x - current.x) * 0.04;
    current.y += (target.y - current.y) * 0.04;
    update((performance.now() - start) / 1000 + 12);
    place();
    renderer.render(scene, camera);
  };
  loop();

  const onMove = (e: PointerEvent) => {
    target = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
  };
  if (opts.interactive) window.addEventListener('pointermove', onMove, { passive: true });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => (running = e.isIntersecting && !document.hidden));
  io.observe(canvas);
  const onVis = () => (running = !document.hidden);
  document.addEventListener('visibilitychange', onVis);

  return {
    renderer,
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      io.disconnect();
      lines.forEach((l) => l.geo.dispose());
      dotGeo.dispose();
      renderer.dispose();
    },
  };
}
