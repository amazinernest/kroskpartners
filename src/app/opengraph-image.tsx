import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const alt = 'Krosk Partners — Fixed income liquidity, brokered with discretion.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage() {
  const bg = await readFile(path.join(process.cwd(), 'public/images/og-base.png'));
  const src = `data:image/png;base64,${bg.toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#07111f' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={1200} height={630} alt="" style={{ position: 'absolute', inset: 0 }} />
      </div>
    ),
    size,
  );
}
