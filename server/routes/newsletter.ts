import type { RequestHandler } from 'express';
import { z } from 'zod';
import type { NewsletterResponse } from '@shared/api';

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
});

const PRODUCTION_URL = 'https://period-ontario.vercel.app';
const FAILED = "We couldn't submit your signup. Please try again later.";

/**
 * Where the confirmation link in the email points. It never comes from the request itself,
 * so nobody can make our emails link to another site; local development uses localhost.
 */
function siteUrl(host: string | undefined) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const name = (host ?? '').split(':')[0];
  return name === 'localhost' || name === '127.0.0.1' ? `http://${host}` : PRODUCTION_URL;
}

// Sign-ups live in a Google Sheet behind a Google Apps Script web app, which also sends the
// confirmation email. Its URL is kept server-side in NEWSLETTER_SHEET_WEBHOOK_URL
// (see google-apps-script/newsletter.gs).
async function callSheet(body: Record<string, string>) {
  const webhookUrl = process.env.NEWSLETTER_SHEET_WEBHOOK_URL;
  if (!webhookUrl) throw new Error('NEWSLETTER_SHEET_WEBHOOK_URL is not set');
  const sheetRes = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!sheetRes.ok) throw new Error(`Sheet responded with status ${sheetRes.status}`);
  const text = await sheetRes.text();
  try {
    return JSON.parse(text) as { ok?: boolean; error?: string; already?: boolean };
  } catch {
    // Apps Script answers with an HTML error page when the script itself fails; keep its message for the logs.
    const message = text
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300);
    throw new Error(`Sheet script failed: ${message}`);
  }
}

/** Saves the email as pending and emails it a confirmation link. Nobody is subscribed until they click it. */
export const handleNewsletter: RequestHandler = async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    } as NewsletterResponse);
    return;
  }

  try {
    const result = await callSheet({
      action: 'subscribe',
      email: parsed.data.email,
      confirmUrl: `${siteUrl(req.headers.host)}/api/newsletter-confirm`,
    });
    if (!result.ok) throw new Error(`Sheet said: ${result.error ?? 'unknown error'}`);

    // Someone already on the list gets no email, so say so instead of leaving them waiting for one.
    if (result.already) {
      res.json({
        success: true,
        message: "You're already signed up for The Periodical!",
        alreadySubscribed: true,
      } as NewsletterResponse);
      return;
    }

    res.json({
      success: true,
      message: 'Almost there! Check your inbox to confirm your email.',
    } as NewsletterResponse);
  } catch (error) {
    console.error('Newsletter signup error:', error);
    res.status(502).json({ success: false, message: FAILED } as NewsletterResponse);
  }
};

/** The link from the confirmation email. Marks the email confirmed, then sends the reader back to the site. */
export const handleNewsletterConfirm: RequestHandler = async (req, res) => {
  const token = String(req.query?.token ?? '');
  const back = (outcome: 'confirmed' | 'expired' | 'error') => res.redirect(303, `/?newsletter=${outcome}#newsletter`);

  if (!/^[a-f0-9]{32}$/.test(token)) {
    back('expired');
    return;
  }

  try {
    const result = await callSheet({ action: 'confirm', token });
    back(result.ok ? 'confirmed' : 'expired');
  } catch (error) {
    console.error('Newsletter confirm error:', error);
    back('error');
  }
};
