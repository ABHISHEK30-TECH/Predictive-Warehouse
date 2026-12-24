import mongoose, { Schema } from "mongoose";

const ApplicationSchema = new Schema(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "JobOpening", required: true },
    jobTitle: { type: String, required: true }, // kept if the job is deleted
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String, default: "" },
    resumeId: { type: String, required: true }, // private file, never a public link
    consentAt: { type: Date, required: true },
    status: { type: String, enum: ["new", "reviewed"], default: "new" },
    ipHash: { type: String, required: true },
  },
  { timestamps: true },
);

ApplicationSchema.index({ createdAt: -1 });

export const Application = mongoose.model("Application", ApplicationSchema);
