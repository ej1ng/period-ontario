import type { RequestHandler } from 'express';
import { z } from 'zod';
import type { NewsletterResponse } from '@shared/api';

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
});

// Sign-ups are appended to a Google Sheet through a Google Apps Script web app.
// The web app URL is kept server-side in NEWSLETTER_SHEET_WEBHOOK_URL (see google-apps-script/newsletter.gs).
export const handleNewsletter: RequestHandler = async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    } as NewsletterResponse);
    return;
  }

  const webhookUrl = process.env.NEWSLETTER_SHEET_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('Newsletter signup failed: NEWSLETTER_SHEET_WEBHOOK_URL is not set');
    res.status(500).json({
      success: false,
      message: "We couldn't submit your signup. Please try again later.",
    } as NewsletterResponse);
    return;
  }

  try {
    const sheetRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: parsed.data.email }),
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await sheetRes.json()) as { ok?: boolean };

    if (!sheetRes.ok || !result.ok) {
      throw new Error(`Sheet responded with status ${sheetRes.status}`);
    }

    res.json({
      success: true,
      message: 'Thanks for signing up for The Periodical!',
    } as NewsletterResponse);
  } catch (error) {
    console.error('Newsletter signup error:', error);
    res.status(502).json({
      success: false,
      message: "We couldn't submit your signup. Please try again later.",
    } as NewsletterResponse);
  }
};
