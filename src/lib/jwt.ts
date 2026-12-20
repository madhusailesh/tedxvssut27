import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback_dev_secret_change_in_prod"
);
const QR_SECRET = new TextEncoder().encode(
  process.env.QR_SECRET || "fallback_qr_secret_change_in_prod"
);

export const SESSION_COOKIE_NAME = "tedxvssut_session";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "attendee" | "admin";
}

export interface QrPayload {
  ticketId: string;
  userId: string;
}

// Create Session JWT (7 days expiry)
export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

// Verify Session JWT
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role === "admin" ? "admin" : "attendee",
    };
  } catch {
    return null;
  }
}

// Create Tamper-Proof QR Token (No expiry until event ends)
export async function signQrToken(payload: QrPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .sign(QR_SECRET);
}

// Verify QR Token at Admin Scanner
export async function verifyQrToken(token: string): Promise<QrPayload | null> {
  try {
    const { payload } = await jwtVerify(token, QR_SECRET);
    return {
      ticketId: String(payload.ticketId),
      userId: String(payload.userId),
    };
  } catch {
    return null;
  }
}