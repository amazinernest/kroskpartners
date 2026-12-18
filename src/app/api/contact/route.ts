import { contactSchema } from '@/lib/validation';
import { handlePublicForm } from '@/lib/public-form';
import { createContactEnquiry } from '@/lib/enquiries';

export async function POST(req: Request) {
  return handlePublicForm(req, contactSchema, (data, meta) => createContactEnquiry(data, meta));
}
