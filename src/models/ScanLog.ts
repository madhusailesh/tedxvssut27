import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IScanLog extends Document {
  ticketId?: string;
  scannedToken?: string;
  scanType: "entry" | "kit" | "lookup";
  status: "success" | "duplicate_kit" | "unpaid" | "invalid";
  message: string;
  scannedBy: Types.ObjectId;
  timestamp: Date;
}

const ScanLogSchema = new Schema<IScanLog>({
  ticketId: { type: String, index: true },
  scannedToken: { type: String },
  scanType: { type: String, enum: ["entry", "kit", "lookup"], required: true },
  status: {
    type: String,
    enum: ["success", "duplicate_kit", "unpaid", "invalid"],
    required: true,
  },
  message: { type: String, required: true },
  scannedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  timestamp: { type: Date, default: Date.now, index: true },
});

const ScanLog: Model<IScanLog> =
  mongoose.models.ScanLog || mongoose.model<IScanLog>("ScanLog", ScanLogSchema);

export default ScanLog;