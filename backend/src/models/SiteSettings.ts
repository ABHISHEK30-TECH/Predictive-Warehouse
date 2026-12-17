import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISiteSettings extends Document {
  key: string;
  siteName: string;
  tagline: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  supportHours: string;
  social: {
    linkedin: string;
    twitter: string;
    facebook: string;
    instagram: string;
    youtube: string;
  };
  footerText: string;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SocialSchema = new Schema(
  {
    linkedin: { type: String, default: "" },
    twitter: { type: String, default: "" },
    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    youtube: { type: String, default: "" },
  },
  { _id: false },
);

// There is exactly one settings document (key "main"). Changes are live immediately.
const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "main", unique: true },
    siteName: {
      type: String,
      default: "Warehouse Intel Agent",
      trim: true,
      maxlength: 80,
    },
    tagline: {
      type: String,
      default:
        "Predictive stockout alerts and automated reordering for warehouses.",
      trim: true,
      maxlength: 160,
    },
    logoUrl: { type: String, default: "" },
    contactEmail: { type: String, default: "", trim: true, maxlength: 160 },
    contactPhone: { type: String, default: "", trim: true, maxlength: 30 },
    address: { type: String, default: "", trim: true, maxlength: 300 },
    supportHours: { type: String, default: "", trim: true, maxlength: 120 },
    social: { type: SocialSchema, default: () => ({}) },
    footerText: { type: String, default: "", trim: true, maxlength: 300 },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const SiteSettings = mongoose.model<ISiteSettings>(
  "SiteSettings",
  SiteSettingsSchema,
);
