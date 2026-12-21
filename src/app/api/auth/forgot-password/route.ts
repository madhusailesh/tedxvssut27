import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { sendPasswordResetOtpEmail } from "@/lib/mailer";
 
const schema = z.object({
  email: z.string().email("Valid email enter karein"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: "Is email se koi account nahi mila" },
        { status: 404 }
      );
    }

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    user.resetOtpHash = otpHash;
    user.resetOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    await sendPasswordResetOtpEmail(user.email, user.name, otp);

    return NextResponse.json({
      message: "OTP aapke email par bhej diya gaya hai (10 min valid).",
    });
  } catch (err) {
    console.error("FORGOT_PASSWORD_ERROR:", err);
    return NextResponse.json(
      { error: "OTP bhejne mein error aaya" },
      { status: 500 }
    );
  }
}