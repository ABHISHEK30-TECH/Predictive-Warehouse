import mongoose, { Schema, Document, Types } from "mongoose";

export interface IMedia extends Document {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  alt: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true },
    width: { type: Number },
    height: { type: Number },
    format: { type: String },
    bytes: { type: Number },
    alt: { type: String, default: "", trim: true, maxlength: 160 },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export const Media = mongoose.model<IMedia>("Media", MediaSchema);
