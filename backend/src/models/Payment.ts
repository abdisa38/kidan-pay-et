import mongoose, { Schema, type Document } from "mongoose";
import type { IOrderLine, PaymentMethod, PriceTier } from "./Order.js";

export type PaymentStatus = "pending" | "paid" | "failed" | "expired";

export interface IPayment extends Document {
  paymentKey: string;
  status: PaymentStatus;
  method: PaymentMethod;
  amount: number;
  phone: string;
  table: string;
  tier: PriceTier;
  lines: IOrderLine[];
  note: string;
  ownerSessionId: string | null;
  userId: string | null;
  orderNumber: string | null;
}

const paymentLineSchema = new Schema<IOrderLine>(
  {
    id: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    en: { type: String, required: true },
    am: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const paymentSchema = new Schema<IPayment>(
  {
    paymentKey: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "expired"],
      default: "pending",
      required: true,
    },
    method: { type: String, enum: ["Cash", "StarPay"], required: true },
    amount: { type: Number, required: true, min: 0 },
    phone: { type: String, default: "" },
    table: { type: String, required: true },
    tier: { type: String, enum: ["staff", "student"], required: true },
    lines: { type: [paymentLineSchema], required: true },
    note: { type: String, default: "" },
    ownerSessionId: { type: String, default: null },
    userId: { type: String, default: null },
    orderNumber: { type: String, default: null },
  },
  { timestamps: true },
);

export const Payment = mongoose.model<IPayment>("Payment", paymentSchema);
