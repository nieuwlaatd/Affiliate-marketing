const BREVO_API_URL = "https://api.brevo.com/v3";

interface SendEmailParams {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
}

export async function sendEmail({ to, subject, htmlContent }: SendEmailParams) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("BREVO_API_KEY not set, skipping email");
    return null;
  }

  const response = await fetch(`${BREVO_API_URL}/smtp/email`, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // Sender must be a verified sender in Brevo. Set BREVO_SENDER_EMAIL in
      // Vercel; the old harkuhh.nl address belongs to the previous brand.
      sender: { name: "Best Bike For Me", email: process.env.BREVO_SENDER_EMAIL ?? "hello@bestbikeforme.com" },
      to,
      subject,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("Brevo email error:", error);
    throw new Error(`Failed to send email: ${response.status}`);
  }

  return response.json();
}
