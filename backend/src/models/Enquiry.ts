import { Schema, model } from "mongoose";

const enquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      index: true,
    },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ["new", "handled"],
      default: "new",
      index: true,
    },
    // A one-way hash of the visitor's address, used only to limit spam. The address itself is never stored.
    ipHash: { type: String, index: true },
    handledBy: { type: Schema.Types.ObjectId, ref: "User" },
    handledAt: { type: Date },
  },
  { timestamps: true },
);

export const Enquiry = model("Enquiry", enquirySchema);
