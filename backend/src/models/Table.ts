import mongoose, { Schema, type Document } from "mongoose";

export interface ITable extends Document {
  number: string;
}

const tableSchema = new Schema<ITable>({
  number: { type: String, required: true, unique: true, index: true },
});

export const Table = mongoose.model<ITable>("Table", tableSchema);
