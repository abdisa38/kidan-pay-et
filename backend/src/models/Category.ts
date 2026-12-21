import mongoose, { Schema, type Document } from "mongoose";

export interface ICategory extends Document {
  id: number;
  en: string;
  am: string;
  drink: boolean;
}

const categorySchema = new Schema<ICategory>({
  id: { type: Number, required: true, unique: true, index: true },
  en: { type: String, required: true, trim: true },
  am: { type: String, required: true, trim: true },
  drink: { type: Boolean, default: false },
});

export const Category = mongoose.model<ICategory>("Category", categorySchema);
