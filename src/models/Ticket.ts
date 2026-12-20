import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITicket extends Document {
  userId: Types.ObjectId;
  ticketId: string;
  tier: "399" | "499" | "599";
  amount: number;
  attendeeSnapshot: {
    name: string;
    email: string;
    phone: string;
    college: string;
    branch: string;
  };
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paymentStatus: "pending" | "paid" | "failed";
  qrToken?: string;
  entryCount: number;
  lastEntryAt?: Date;
  kitDistributed: boolean;
  kitDistributedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    ticketId: { type: String, required: true, unique: true, index: true },
    tier: { type: String, enum: ["399", "499", "599"], required: true },
    amount: { type: Number, required: true },
    attendeeSnapshot: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      college: { type: String, required: true },
      branch: { type: String, default: "" },
    },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
      index: true,
    },
    qrToken: { type: String },
    entryCount: { type: Number, default: 0 },
    lastEntryAt: { type: Date },
    kitDistributed: { type: Boolean, default: false },
    kitDistributedAt: { type: Date },
  },
  { timestamps: true }
);

// Strictly prevent 2 paid tickets for the same account
TicketSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { paymentStatus: "paid" },
  }
);

const Ticket: Model<ITicket> =
  mongoose.models.Ticket || mongoose.model<ITicket>("Ticket", TicketSchema);

export default Ticket;