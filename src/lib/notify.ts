/**
 * Notification provider interface. In-app notifications are real. Email/SMS adapters are NOT connected:
 * configure a provider (e.g. an SMTP/transactional email service and a Bangladesh-licensed SMS gateway),
 * implement `send` below, and set the API key env vars. Until then results are "not_configured".
 */
export interface NotificationProvider { channel: "email" | "sms"; send(to: string, subject: string, body: string): Promise<{ ok: boolean }> }
export function getProvider(channel: "email" | "sms"): NotificationProvider | null {
  const key = channel === "email" ? process.env.EMAIL_PROVIDER_API_KEY : process.env.SMS_PROVIDER_API_KEY;
  if (!key) return null; // do not pretend to send
  return null; // no adapter implemented yet
}
export async function dispatch(channel: "email" | "sms", to: string, subject: string, body: string): Promise<"delivered" | "not_configured"> {
  const p = getProvider(channel); if (!p) return "not_configured";
  return (await p.send(to, subject, body)).ok ? "delivered" : "not_configured";
}
