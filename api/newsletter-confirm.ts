// The .js extension is required: Vercel runs this as a Node ES module, which won't resolve extensionless paths.
import { handleNewsletterConfirm } from '../server/routes/newsletter.js';

export default function handler(req: unknown, res: unknown) {
  return handleNewsletterConfirm(req as never, res as never, () => undefined);
}
