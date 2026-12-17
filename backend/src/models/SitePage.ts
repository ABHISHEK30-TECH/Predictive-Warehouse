import mongoose, { Schema, Document, Types } from "mongoose";

export const PAGE_KEYS = ["home", "about", "privacy", "terms"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export const SECTION_TYPES = ["text", "imageText", "features", "cta"] as const;

export interface IItem {
  title: string;
  text: string;
}

export interface ISection {
  type: (typeof SECTION_TYPES)[number];
  heading: string;
  body: string; // Markdown, shown safely by the frontend
  imageUrl: string;
  imagePosition: "left" | "right";
  items: IItem[];
  buttonLabel: string;
  buttonUrl: string;
}

export interface IPageContent {
  title: string;
  subtitle: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  sections: ISection[];
  seo: { metaTitle: string; metaDescription: string };
}

export interface ISitePage extends Document {
  key: PageKey;
  draft: IPageContent;
  published: IPageContent | null;
  draftUpdatedAt: Date;
  publishedAt?: Date;
  publishedBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ItemSchema = new Schema<IItem>(
  {
    title: { type: String, default: "", trim: true, maxlength: 120 },
    text: { type: String, default: "", maxlength: 600 },
  },
  { _id: false },
);

const SectionSchema = new Schema<ISection>(
  {
    type: { type: String, enum: [...SECTION_TYPES], default: "text" },
    heading: { type: String, default: "", trim: true, maxlength: 160 },
    body: { type: String, default: "", maxlength: 5000 },
    imageUrl: { type: String, default: "" },
    imagePosition: { type: String, enum: ["left", "right"], default: "right" },
    items: { type: [ItemSchema], default: [] },
    buttonLabel: { type: String, default: "", trim: true, maxlength: 40 },
    buttonUrl: { type: String, default: "" },
  },
  { _id: false },
);

const PageContentSchema = new Schema<IPageContent>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    subtitle: { type: String, default: "", trim: true, maxlength: 300 },
    heroImageUrl: { type: String, default: "" },
    heroVideoUrl: { type: String, default: "" },
    sections: { type: [SectionSchema], default: [] },
    seo: {
      metaTitle: { type: String, default: "", trim: true, maxlength: 70 },
      metaDescription: {
        type: String,
        default: "",
        trim: true,
        maxlength: 160,
      },
    },
  },
  { _id: false },
);

// Editors work on "draft". Visitors only ever see "published", which is a copy made by the Publish button.
const SitePageSchema = new Schema<ISitePage>(
  {
    key: { type: String, enum: [...PAGE_KEYS], required: true, unique: true },
    draft: { type: PageContentSchema, required: true },
    published: { type: PageContentSchema, default: null },
    draftUpdatedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date },
    publishedBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const SitePage = mongoose.model<ISitePage>("SitePage", SitePageSchema);
