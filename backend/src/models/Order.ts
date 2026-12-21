import mongoose, { Schema, type Document } from "mongoose";

export type OrderStatus = "Paid" | "Preparing" | "Ready" | "Served";
export type PriceTier = "staff" | "student";
export type PaymentMethod = "Cash" | "StarPay";

export interface IOrderLine {
  id: string;
  qty: number;
  en: string;
  am: string;
  price: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  bono: string;
  table: string;
  lines: IOrderLine[];
  tier: PriceTier;
  note: string;
  time: number;
  status: OrderStatus;
  method: PaymentMethod;
  ownerSessionId: string | null;
  userId: string | null;
  paymentId: string | null;
  bonoAttempts: number;
}

const orderLineSchema = new Schema<IOrderLine>(
  {
    id: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    en: { type: String, required: true },
    am: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    bono: { type: String, required: true },
    table: { type: String, required: true, index: true },
    lines: { type: [orderLineSchema], required: true },
    tier: { type: String, enum: ["staff", "student"], required: true },
    note: { type: String, default: "", maxlength: 180 },
    time: { type: Number, required: true, index: true },
    status: {
      type: String,
      enum: ["Paid", "Preparing", "Ready", "Served"],
      default: "Paid",
      index: true,
    },
    method: { type: String, enum: ["Cash", "StarPay"], required: true },
    ownerSessionId: { type: String, default: null, index: true },
    userId: { type: String, default: null, index: true },
    paymentId: { type: String, default: null },
    bonoAttempts: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Order = mongoose.model<IOrder>("Order", orderSchema);
