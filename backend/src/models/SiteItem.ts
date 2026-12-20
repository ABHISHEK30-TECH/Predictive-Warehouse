import mongoose, { Schema, Document, Types } from "mongoose";

export const ITEM_KINDS = [
  "services",
  "clients",
  "testimonials",
  "faqs",
] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

// One shape for all four kinds:
// services: title = name, body = description
// clients: title = company name, imageUrl = logo
// testimonials: title = person, subtitle = role and company, body = quote
// faqs: title = question, body = answer
export interface ISiteItem extends Document {
  kind: ItemKind;
  title: string;
  subtitle: string;
  body: string; // Markdown, shown safely by the frontend
  imageUrl: string;
  linkUrl: string;
  order: number;
  visible: boolean;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SiteItemSchema = new Schema<ISiteItem>(
  {
    kind: { type: String, enum: [...ITEM_KINDS], required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    subtitle: { type: String, default: "", trim: true, maxlength: 160 },
    body: { type: String, default: "", maxlength: 5000 },
    imageUrl: { type: String, default: "" },
    linkUrl: { type: String, default: "" },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

SiteItemSchema.index({ kind: 1, order: 1 });

export const SiteItem = mongoose.model<ISiteItem>("SiteItem", SiteItemSchema);
