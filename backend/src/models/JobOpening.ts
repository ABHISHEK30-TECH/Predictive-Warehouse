import mongoose, { Schema, Document, Types } from "mongoose";

export const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const;

export interface IJobOpening extends Document {
  title: string;
  department: string;
  location: string;
  type: (typeof JOB_TYPES)[number];
  description: string; // Markdown
  closingDate: Date | null;
  isOpen: boolean;
  updatedBy?: Types.ObjectId;
}

const JobOpeningSchema = new Schema<IJobOpening>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    department: { type: String, default: "", trim: true, maxlength: 80 },
    location: { type: String, default: "", trim: true, maxlength: 100 },
    type: { type: String, enum: [...JOB_TYPES], default: "Full-time" },
    description: { type: String, required: true, maxlength: 10000 },
    closingDate: { type: Date, default: null },
    isOpen: { type: Boolean, default: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const JobOpening = mongoose.model<IJobOpening>(
  "JobOpening",
  JobOpeningSchema,
);
