import "server-only";

const DEFAULT_ALERT_PHONE = "+18652664142";

export type SmsResult = {
  status: "sent" | "skipped" | "failed";
  detail: string;
};

type LeadAlert = {
  name: string;
  phone: string;
  want: string;
  moveInDate: string;
  message: string;
};

function configured(): { accountSid: string; keySid: string; keySecret: string; from: string; to: string } | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim() ?? "";
  const keySid = process.env.TWILIO_API_KEY_SID?.trim() ?? "";
  const keySecret = process.env.TWILIO_API_KEY_SECRET?.trim() ?? "";
  const from = process.env.TWILIO_FROM_NUMBER?.trim() ?? "";
  const to = (process.env.LEAD_ALERT_PHONE?.trim() || DEFAULT_ALERT_PHONE);
  if (!accountSid || !keySid || !keySecret || !from) return null;
  if (!/^AC[0-9a-fA-F]{32}$/.test(accountSid)) return null;
  if (!/^SK[0-9a-fA-F]{32}$/.test(keySid)) return null;
  if (keySecret.length < 16 || keySecret.length > 128 || /[\r\n]/.test(keySecret)) return null;
  if (!/^\+[1-9]\d{8,14}$/.test(from) || !/^\+[1-9]\d{8,14}$/.test(to)) return null;
  return { accountSid, keySid, keySecret, from, to };
}

function alertBody(lead: LeadAlert): string {
  const when = lead.moveInDate ? ` Move-in ${lead.moveInDate}.` : "";
  const note = lead.message ? ` Note: ${lead.message.replace(/\s+/g, " ").slice(0, 140)}` : "";
  return `Harbor & Home lead: ${lead.name}, ${lead.phone}. Wants ${lead.want}.${when}${note}`.slice(0, 640);
}

export async function sendLeadAlert(lead: LeadAlert): Promise<SmsResult> {
  const creds = configured();
  if (!creds) {
    console.info("SMS skipped: Twilio is not configured");
    return { status: "skipped", detail: "Twilio is not configured" };
  }

  const body = new URLSearchParams({
    To: creds.to,
    From: creds.from,
    Body: alertBody(lead),
  });

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${creds.accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${creds.keySid}:${creds.keySecret}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok) {
      console.info(`SMS failed: Twilio responded ${response.status}`);
      const detail = response.status === 401 ? "Twilio rejected the API key" : `Twilio responded ${response.status}`;
      return { status: "failed", detail };
    }
    console.info("SMS sent");
    return { status: "sent", detail: "Sent to the office phone" };
  } catch {
    console.info("SMS failed: could not reach Twilio");
    return { status: "failed", detail: "Could not reach Twilio" };
  }
}

export function twilioReady(): boolean {
  return configured() !== null;
}
