
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const schema = z.object({
  email: z.string().email("Please enter a valid email address."),
  otp: z.string().regex(/^\d{6}$/, "Please enter a valid 6-digit OTP."),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid input.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase().trim();

    const user = await User.findOne({ email });

    if (!user || !user.resetOtpHash || !user.resetOtpExpiry) {
      return NextResponse.json(
        { error: "Please request a password reset OTP first." },
        { status: 400 }
      );
    }

    if (Date.now() > new Date(user.resetOtpExpiry).getTime()) {
      user.resetOtpHash = null;
      user.resetOtpExpiry = null;
      await user.save();

      return NextResponse.json(
        {
          error: "OTP has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    const isOtpValid = await bcrypt.compare(
      parsed.data.otp,
      user.resetOtpHash
    );

    if (!isOtpValid) {
      return NextResponse.json(
        { error: "Invalid OTP. Please try again." },
        { status: 400 }
      );
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);

    user.resetOtpHash = null;
    user.resetOtpExpiry = null;

    await user.save();

    return NextResponse.json({
      message: "Password reset successfully. You can now log in.",
    });
  } catch (err) {
    console.error("RESET_PASSWORD_ERROR:", err);

    return NextResponse.json(
      { error: "An error occurred while resetting your password." },
      { status: 500 }
    );
  }
}
