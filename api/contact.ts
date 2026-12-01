// The .js extension is required: Vercel runs this as a Node ES module, which won't resolve extensionless paths.
import { handleContact } from '../server/routes/contact.js';

export default function handler(req: unknown, res: unknown) {
  return handleContact(req as never, res as never, () => undefined);
}
