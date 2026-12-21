import mongoose, { Schema, type Document } from "mongoose";

export interface IAuditLog extends Document {
  action: string;
  actorId: string;
  actorRole: string;
  targetId: string;
  details: Record<string, unknown>;
  ip: string;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true, index: true },
    actorId: { type: String, required: true },
    actorRole: { type: String, required: true },
    targetId: { type: String, default: "" },
    details: { type: Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "" },
  },
  { timestamps: true },
);

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", auditLogSchema);
