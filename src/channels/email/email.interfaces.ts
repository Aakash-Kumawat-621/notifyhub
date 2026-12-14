/** What every email provider (SMTP, Brevo...) receives. */
export interface EmailMessage {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}
