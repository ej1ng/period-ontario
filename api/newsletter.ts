import { handleNewsletter } from '../server/routes/newsletter';

export default function handler(req: unknown, res: unknown) {
  return handleNewsletter(req as never, res as never, () => undefined);
}
