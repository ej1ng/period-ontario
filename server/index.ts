import 'dotenv/config';
import express from 'express';
import { handleContact } from './routes/contact';
import { handleNewsletter, handleNewsletterConfirm } from './routes/newsletter';

export function createServer() {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/api/ping', (req, res) => {
    res.json({ message: 'pong' });
  });

  // Contact form endpoint
  app.post('/api/contact', handleContact);

  // The Periodical newsletter signup endpoint
  app.post('/api/newsletter', handleNewsletter);

  // The link in the confirmation email
  app.get('/api/newsletter-confirm', handleNewsletterConfirm);

  return app;
}
