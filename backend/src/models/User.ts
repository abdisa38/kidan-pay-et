import mongoose, { Schema, type Document } from "mongoose";

export type UserRole = "customer" | "cashier" | "waiter" | "owner";

export interface IUser extends Document {
  name: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  favorites: string[];
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    phone: { type: String, required: true, unique: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "cashier", "waiter", "owner"],
      default: "customer",
      required: true,
    },
    favorites: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", userSchema);
