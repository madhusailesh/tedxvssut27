import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const schema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, "6-digit OTP enter karein"),
  newPassword: z.string().min(6, "Password kam se kam 6 characters ka hona chahiye"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const user = await User.findOne({ email });

    if (!user || !user.resetOtpHash || !user.resetOtpExpiry) {
      return NextResponse.json(
        { error: "Pehle OTP request karein" },
        { status: 400 }
      );
    }

    if (new Date() > new Date(user.resetOtpExpiry)) {
      user.resetOtpHash = null;
      user.resetOtpExpiry = null;
      await user.save();
      return NextResponse.json(
        { error: "OTP expire ho gaya hai. Dobara OTP mangwayein." },
        { status: 400 }
      );
    }

    const isOtpValid = await bcrypt.compare(parsed.data.otp, user.resetOtpHash);
    if (!isOtpValid) {
      return NextResponse.json({ error: "Galat OTP hai" }, { status: 400 });
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    user.resetOtpHash = null;
    user.resetOtpExpiry = null;
    await user.save();

    return NextResponse.json({
      message: "Password successfully reset ho gaya! Ab aap login kar sakte hain.",
    });
  } catch (err) {
    console.error("RESET_PASSWORD_ERROR:", err);
    return NextResponse.json(
      { error: "Password reset karne mein error aaya" },
      { status: 500 }
    );
  }
}