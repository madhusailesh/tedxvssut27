import { Resend } from "resend";
import QRCode from "qrcode";
import { EVENT_INFO, TICKET_TIERS, TicketTierKey } from "./constants";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendTicketEmailParams {
  to: string;
  name: string;
  ticketId: string;
  tier: TicketTierKey;
  qrToken: string;
}

export async function sendTicketConfirmationEmail({
  to,
  name,
  ticketId,
  tier,
  qrToken,
}: SendTicketEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not set — skipping email send.");
    return;
  }

  const tierInfo = TICKET_TIERS[tier];
  const qrBuffer = await QRCode.toBuffer(qrToken, { width: 320, margin: 2 });

  await resend.emails.send({
    from: "TEDxVSSUT <tickets@yourdomain.com>", // Apna verified domain daalein (ya dev mein onboarding@resend.dev)
    to,
    subject: `Your TEDxVSSUT Pass is Confirmed! (${ticketId})`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #111; color: #fff; padding: 28px; border-radius: 12px;">
        <h2 style="color: #e62b1e; margin-top: 0;">TEDxVSSUT</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>Your registration and payment are confirmed! Here is your official digital pass:</p>
        <div style="background: #1c1c1c; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 4px 0;"><strong>Ticket ID:</strong> ${ticketId}</p>
          <p style="margin: 4px 0;"><strong>Pass Tier:</strong> ${tierInfo.name} (₹${tierInfo.price})</p>
          <p style="margin: 4px 0;"><strong>Date:</strong> ${EVENT_INFO.date} | ${EVENT_INFO.time}</p>
          <p style="margin: 4px 0;"><strong>Venue:</strong> ${EVENT_INFO.venue}</p>
        </div>
        <p style="font-size: 13px; color: #bbb;">Please present the attached QR code at the entry gate and kit counter. You can also view & download your pass anytime from your TEDxVSSUT dashboard.</p>
      </div>
    `,
    attachments: [
      {
        filename: `${ticketId}-QR.png`,
        content: qrBuffer,
      },
    ],
  });
}
export async function sendPasswordResetOtpEmail(to: string, name: string, otp: string) {
  if (!process.env.RESEND_API_KEY) {
    console.warn(`[DEV] Password Reset OTP for ${to}: ${otp}`);
    return;
  }

  await resend.emails.send({
    from: "TEDxVSSUT <tickets@yourdomain.com>", // Dev mein onboarding@resend.dev use karein
    to,
    subject: "Password Reset OTP — TEDxVSSUT",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #111; color: #fff; padding: 28px; border-radius: 12px;">
        <h2 style="color: #e62b1e; margin-top: 0;">TEDxVSSUT</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>Aapke password reset ke liye OTP neeche diya gaya hai:</p>
        <div style="background: #1c1c1c; padding: 18px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #e62b1e;">${otp}</span>
        </div>
        <p style="font-size: 13px; color: #bbb;">Yeh OTP <strong>10 minutes</strong> ke liye valid hai. Agar aapne request nahi ki, toh is email ko ignore karein.</p>
      </div>
    `,
  });
}