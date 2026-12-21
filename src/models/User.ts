import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  college: string;
  branch?: string;
  role: "attendee" | "admin";
  createdAt: Date;
  updatedAt: Date;
  resetOtpHash?: string | null;
  resetOtpExpiry?: Date | null;
  
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, required: true, trim: true },
    college: { type: String, required: true, trim: true },
    branch: { type: String, trim: true, default: "" },
    role: { type: String, enum: ["attendee", "admin"], default: "attendee" },
    resetOtpHash: { type: String, default: null },
    resetOtpExpiry: { type: Date, default: null },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;