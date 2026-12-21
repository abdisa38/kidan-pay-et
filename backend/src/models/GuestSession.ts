import mongoose, { Schema, type Document } from "mongoose";

export interface IGuestSession extends Document {
  sessionId: string;
  favorites: string[];
  expiresAt: Date;
}

const guestSessionSchema = new Schema<IGuestSession>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    favorites: { type: [String], default: [] },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      index: { expires: 0 },
    },
  },
  { timestamps: true },
);

export const GuestSession = mongoose.model<IGuestSession>("GuestSession", guestSessionSchema);
