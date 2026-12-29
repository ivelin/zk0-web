import { SITE_URL } from "./site";

export const EMAIL_SENDER_ENTITY = "zk0 Robotics, Inc.";

/** MUST be replaced before production merge. */
export const EMAIL_POSTAL_ADDRESS = "[POSTAL ADDRESS — pending Ivelin]";

export function assertProductionPostalAddress(
  address: string = EMAIL_POSTAL_ADDRESS,
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
): void {
  if (vercelEnv === "production" && /pending/i.test(address)) {
    throw new Error(
      "EMAIL_POSTAL_ADDRESS still contains pending; replace before production",
    );
  }
}

assertProductionPostalAddress();

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

const sent: EmailPayload[] = [];

export function getMockEmails(): EmailPayload[] {
  return sent;
}

export function clearMockEmails(): void {
  sent.length = 0;
}

export function isMockEmail(): boolean {
  return (process.env.EMAIL_MODE || "mock") !== "live";
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  if (isMockEmail()) {
    sent.push(payload);
    return;
  }
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is required when EMAIL_MODE=live");
  }
  const from =
    process.env.RESEND_FROM_EMAIL || "updates@send.zk0.bot";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      headers: payload.headers,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend failed: ${res.status} ${body}`);
  }
}

const CAN_SPAM_POSTAL = `${EMAIL_SENDER_ENTITY} · ${EMAIL_POSTAL_ADDRESS}`;

export function confirmationEmail(
  email: string,
  confirmToken: string,
  unsubToken: string,
): EmailPayload {
  const confirmUrl = `${SITE_URL}/newsletter/confirm/?token=${encodeURIComponent(confirmToken)}`;
  const unsubscribeUrl = `${SITE_URL}/newsletter/unsubscribe/?token=${encodeURIComponent(unsubToken)}`;
  const listUnsubscribeUrl = `${SITE_URL}/api/newsletter/unsubscribe/?token=${encodeURIComponent(unsubToken)}`;
  return {
    to: email,
    subject: "Confirm your zk0.bot newsletter subscription",
    text: `Confirm your subscription: ${confirmUrl}

Unsubscribe: ${unsubscribeUrl}

${CAN_SPAM_POSTAL}

If you did not request this, ignore this email.`,
    html: `<p>Confirm your zk0.bot newsletter subscription:</p><p><a href="${confirmUrl}">Confirm subscription</a></p><p><a href="${unsubscribeUrl}">Unsubscribe</a></p><p>${CAN_SPAM_POSTAL}</p><p>If you did not request this, you can ignore this email.</p>`,
    headers: {
      "List-Unsubscribe": `<${listUnsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
