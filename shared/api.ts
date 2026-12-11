// Contact form submission
export interface ContactRequest {
  name: string;
  email: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
}

// The Periodical newsletter signup
export interface NewsletterRequest {
  email: string;
}

export interface NewsletterResponse {
  success: boolean;
  message: string;
  /** True when the email had already confirmed, so no new confirmation email was sent. */
  alreadySubscribed?: boolean;
}
