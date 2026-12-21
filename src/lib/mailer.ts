import QRCode from "qrcode";
import { EVENT_INFO, TICKET_TIERS, TicketTierKey } from "./constants";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

interface BrevoAttachment {
  name: string;
  content: string;
}

interface SendViaBrevoParams {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
  attachments?: BrevoAttachment[];
}

// Escape dynamic content before inserting it into HTML.
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

async function sendViaBrevo({
  toEmail,
  toName,
  subject,
  htmlContent,
  attachments,
}: SendViaBrevoParams) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "TEDxVSSUT";

  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY or BREVO_SENDER_EMAIL is missing.");
  }

  const res = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey.trim(),
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail.trim(),
      },
      to: [
        {
          email: toEmail,
          name: toName,
        },
      ],
      subject,
      htmlContent,
      ...(attachments?.length ? { attachment: attachments } : {}),
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("BREVO_EMAIL_ERROR:", res.status, errorText);
    throw new Error(`Brevo failed (${res.status}): ${errorText}`);
  }
}

// --------------------------------------------------
// SHARED EMAIL DESIGN
// --------------------------------------------------

function emailLayout(content: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>TEDxVSSUT</title>
      </head>

      <body style="
        margin: 0;
        padding: 0;
        background-color: #090909;
        font-family: Arial, Helvetica, sans-serif;
        color: #ffffff;
      ">

        <table width="100%" cellpadding="0" cellspacing="0"
          style="background-color: #090909; padding: 40px 15px;">

          <tr>
            <td align="center">

              <table width="100%" cellpadding="0" cellspacing="0"
                style="
                  max-width: 560px;
                  background-color: #141414;
                  border: 1px solid #292929;
                  border-radius: 14px;
                  overflow: hidden;
                ">

                <tr>
                  <td style="
                    height: 5px;
                    background-color: #e62b1e;
                    font-size: 0;
                  ">&nbsp;</td>
                </tr>

                <tr>
                  <td style="padding: 30px 32px 10px;">

                    <div style="
                      font-size: 28px;
                      font-weight: 900;
                      letter-spacing: -1px;
                      color: #ffffff;
                    ">
                      TED<span style="color: #e62b1e;">x</span>VSSUT
                    </div>

                    <div style="
                      margin-top: 7px;
                      font-size: 10px;
                      letter-spacing: 3px;
                      color: #888888;
                      text-transform: uppercase;
                    ">
                      Dialects of Discovery
                    </div>

                  </td>
                </tr>

                <tr>
                  <td style="padding: 20px 32px 32px;">
                    ${content}
                  </td>
                </tr>

                <tr>
                  <td style="
                    border-top: 1px solid #292929;
                    padding: 22px 32px;
                    text-align: center;
                  ">

                    <p style="
                      color: #777777;
                      font-size: 11px;
                      line-height: 1.7;
                      margin: 0;
                    ">
                      This is an automated email from TEDxVSSUT.<br />
                      Please do not reply directly to this email.
                    </p>

                    <p style="
                      color: #e62b1e;
                      font-size: 11px;
                      font-weight: bold;
                      letter-spacing: 2px;
                      margin: 14px 0 0;
                    ">
                      INDEPENDENTLY ORGANIZED TED EVENT
                    </p>

                  </td>
                </tr>

              </table>

            </td>
          </tr>

        </table>

      </body>
    </html>
  `;
}

// --------------------------------------------------
// TICKET CONFIRMATION EMAIL
// --------------------------------------------------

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
  const tierInfo = TICKET_TIERS[tier];

  const safeName = escapeHtml(name);
  const safeTicketId = escapeHtml(ticketId);
  const safeTierName = escapeHtml(tierInfo.name);
  const safeDate = escapeHtml(String(EVENT_INFO.date));
  const safeTime = escapeHtml(String(EVENT_INFO.time));
  const safeVenue = escapeHtml(String(EVENT_INFO.venue));

  const qrBuffer = await QRCode.toBuffer(qrToken, {
    width: 400,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  const qrBase64 = qrBuffer.toString("base64");
  const qrFileName = `${ticketId}-QR.png`;

  const content = `
    <div style="
      display: inline-block;
      background: #251311;
      color: #ff6258;
      padding: 7px 13px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: bold;
      letter-spacing: 2px;
      margin-bottom: 22px;
    ">
      REGISTRATION CONFIRMED
    </div>

    <h1 style="
      color: #ffffff;
      font-size: 30px;
      line-height: 1.2;
      letter-spacing: -1px;
      margin: 0 0 15px;
    ">
      You're on the list.
      <span style="color: #e62b1e;">See you there.</span>
    </h1>

    <p style="
      color: #b0b0b0;
      font-size: 14px;
      line-height: 1.8;
      margin: 0 0 24px;
    ">
      Hi <strong style="color: #ffffff;">${safeName}</strong>,
      <br /><br />
      Your registration and payment have been successfully confirmed.
      Your official TEDxVSSUT digital pass is ready.
      Get ready for a day of inspiring ideas, fresh perspectives,
      and conversations worth having.
    </p>

    <div style="
      background: #1d1d1d;
      border: 1px solid #333333;
      border-radius: 10px;
      padding: 22px;
      margin: 25px 0;
    ">

      <div style="
        color: #888888;
        font-size: 10px;
        letter-spacing: 2px;
        margin-bottom: 8px;
      ">
        YOUR TICKET ID
      </div>

      <div style="
        color: #ffffff;
        font-size: 22px;
        font-weight: bold;
        letter-spacing: 1px;
        word-break: break-word;
      ">
        ${safeTicketId}
      </div>

      <div style="
        height: 1px;
        background: #333333;
        margin: 20px 0;
      "></div>

      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding: 8px 0; color: #888888; font-size: 12px;">
            PASS TYPE
          </td>
          <td align="right" style="padding: 8px 0; color: #ffffff; font-size: 13px; font-weight: bold;">
            ${safeTierName}
          </td>
        </tr>

        <tr>
          <td style="padding: 8px 0; color: #888888; font-size: 12px;">
            AMOUNT PAID
          </td>
          <td align="right" style="padding: 8px 0; color: #ffffff; font-size: 13px; font-weight: bold;">
            ₹${Number(tierInfo.price).toLocaleString("en-IN")}
          </td>
        </tr>

        <tr>
          <td style="padding: 8px 0; color: #888888; font-size: 12px;">
            DATE & TIME
          </td>
          <td align="right" style="padding: 8px 0; color: #ffffff; font-size: 13px;">
            ${safeDate}<br />${safeTime}
          </td>
        </tr>

        <tr>
          <td style="padding: 8px 0; color: #888888; font-size: 12px;">
            VENUE
          </td>
          <td align="right" style="padding: 8px 0; color: #ffffff; font-size: 13px;">
            ${safeVenue}
          </td>
        </tr>
      </table>

    </div>

    <div style="
      background: #ffffff;
      border-radius: 10px;
      padding: 22px;
      text-align: center;
      margin: 25px 0;
    ">

      <p style="
        color: #111111;
        font-size: 12px;
        font-weight: bold;
        letter-spacing: 2px;
        margin: 0 0 15px;
      ">
        YOUR DIGITAL PASS
      </p>

      <img
        src="cid:${safeTicketId}-QR.png"
        alt="TEDxVSSUT QR Code"
        width="200"
        height="200"
        style="
          display: block;
          margin: 0 auto 14px;
          border: 1px solid #eeeeee;
          border-radius: 8px;
        "
      />

      <p style="
        color: #555555;
        font-size: 12px;
        line-height: 1.6;
        margin: 0;
      ">
        Scan this QR code at the entry gate and kit counter.<br />
        A downloadable PNG copy is also attached to this email.
      </p>

    </div>

    <h3 style="
      color: #ffffff;
      font-size: 15px;
      margin: 25px 0 10px;
    ">
      A few things to remember
    </h3>

    <p style="
      color: #aaaaaa;
      font-size: 13px;
      line-height: 1.9;
      margin: 0;
    ">
      &bull; Present your QR code at the entry gate.<br />
      &bull; Keep the same QR code available for kit collection.<br />
      &bull; Do not share your ticket QR code with anyone.<br />
      &bull; You can access your digital pass anytime through your TEDxVSSUT dashboard.
    </p>

    <div style="
      border-left: 3px solid #e62b1e;
      padding: 12px 15px;
      margin-top: 28px;
      background: #1d1716;
    ">
      <p style="
        color: #ffffff;
        font-size: 13px;
        line-height: 1.6;
        margin: 0;
      ">
        Great ideas deserve great audiences.
        <strong>We're glad you'll be part of ours.</strong>
      </p>
    </div>
  `;

  await sendViaBrevo({
    toEmail: to,
    toName: name,
    subject: `Your TEDxVSSUT Pass is Confirmed! (${ticketId})`,
    htmlContent: emailLayout(content),
    attachments: [
      {
        name: qrFileName,
        content: qrBase64,
      },
    ],
  });
}

// --------------------------------------------------
// PASSWORD RESET OTP EMAIL
// --------------------------------------------------

export async function sendPasswordResetOtpEmail(
  to: string,
  name: string,
  otp: string
) {
  const safeName = escapeHtml(name);
  const safeOtp = escapeHtml(otp);

  const content = `
    <div style="
      display: inline-block;
      background: #251311;
      color: #ff6258;
      padding: 7px 13px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: bold;
      letter-spacing: 2px;
      margin-bottom: 22px;
    ">
      SECURITY VERIFICATION
    </div>

    <h1 style="
      color: #ffffff;
      font-size: 29px;
      line-height: 1.25;
      letter-spacing: -1px;
      margin: 0 0 15px;
    ">
      Let's get you
      <span style="color: #e62b1e;">back in.</span>
    </h1>

    <p style="
      color: #b0b0b0;
      font-size: 14px;
      line-height: 1.8;
      margin: 0 0 25px;
    ">
      Hi <strong style="color: #ffffff;">${safeName}</strong>,
      <br /><br />
      We received a request to reset your TEDxVSSUT account password.
      Use the verification code below to continue.
    </p>

    <div style="
      background: #1d1d1d;
      border: 1px solid #383838;
      border-radius: 10px;
      padding: 28px 15px;
      text-align: center;
      margin: 25px 0;
    ">

      <p style="
        color: #888888;
        font-size: 10px;
        font-weight: bold;
        letter-spacing: 3px;
        margin: 0 0 18px;
      ">
        YOUR VERIFICATION CODE
      </p>

      <div style="
        color: #e62b1e;
        font-size: 34px;
        font-weight: bold;
        letter-spacing: 9px;
        font-family: Arial, sans-serif;
      ">
        ${safeOtp}
      </div>

      <p style="
        color: #777777;
        font-size: 11px;
        margin: 18px 0 0;
      ">
        Enter this code on the password reset page.
      </p>

    </div>

    <div style="
      background: #251311;
      border: 1px solid #49221e;
      border-radius: 8px;
      padding: 16px;
      margin: 25px 0;
    ">

      <p style="
        color: #ff7168;
        font-size: 13px;
        font-weight: bold;
        margin: 0 0 6px;
      ">
        Important security information
      </p>

      <p style="
        color: #c0a5a2;
        font-size: 12px;
        line-height: 1.8;
        margin: 0;
      ">
        This OTP is valid for <strong>10 minutes</strong>.
        Never share this code with anyone.
        Our team will never ask you for your OTP.
      </p>

    </div>

    <p style="
      color: #888888;
      font-size: 12px;
      line-height: 1.7;
      margin: 25px 0 0;
    ">
      Didn't request a password reset?
      No worries. Simply ignore this email.
      Your account will remain secure.
    </p>
  `;

  await sendViaBrevo({
    toEmail: to,
    toName: name,
    subject: "Your Password Reset Code | TEDxVSSUT",
    htmlContent: emailLayout(content),
  });
}