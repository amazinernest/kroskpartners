'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en-NG">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#07111f', color: '#fff', display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center', padding: 32 }}>
          <h1 style={{ fontWeight: 400, fontSize: 40, letterSpacing: '-0.03em' }}>Something went wrong</h1>
          <p style={{ color: '#a9b3c2' }}>Please try again, or call the desk on +234 803 801 8023.</p>
          <button onClick={reset} style={{ marginTop: 24, background: '#b4f34b', border: 0, padding: '12px 20px', borderRadius: 4, fontSize: 16, cursor: 'pointer' }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
