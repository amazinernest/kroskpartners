import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Not found', { status: 404 });
  const m = await db.query.media.findFirst({ where: eq(schema.media.id, id) });
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(m.data), {
    headers: {
      'Content-Type': m.mime,
      'Content-Length': String(m.size),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': `inline; filename="${m.filename.replace(/[^\w.-]/g, '_')}"`,
    },
  });
}
