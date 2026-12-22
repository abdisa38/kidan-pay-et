import mongoose, { Schema, type Document } from "mongoose";

export interface IMenuItem extends Document {
  id: string;
  en: string;
  am: string;
  category: number;
  staff: number | null;
  student: number | null;
  photo: string;
  description: string;
  available: boolean;
  popular: boolean;
  order: number;
}

const menuItemSchema = new Schema<IMenuItem>(
  {
    id: { type: String, required: true, unique: true, index: true },
    en: { type: String, required: true, trim: true },
    am: { type: String, required: true, trim: true },
    category: { type: Number, required: true },
    staff: { type: Number, default: null },
    student: { type: Number, default: null },
    photo: { type: String, required: true },
    description: { type: String, default: "" },
    available: { type: Boolean, default: true },
    popular: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const MenuItem = mongoose.model<IMenuItem>("MenuItem", menuItemSchema);
