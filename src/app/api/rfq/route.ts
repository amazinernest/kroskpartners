import { rfqSchema } from '@/lib/validation';
import { handlePublicForm } from '@/lib/public-form';
import { createRfq } from '@/lib/enquiries';

export async function POST(req: Request) {
  return handlePublicForm(req, rfqSchema, (data, meta) => createRfq(data, meta));
}
