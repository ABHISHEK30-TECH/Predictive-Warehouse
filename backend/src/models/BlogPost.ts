import mongoose, { Schema, Document, Types } from "mongoose";

export const POST_STATUSES = ["draft", "published"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  coverUrl: string;
  excerpt: string;
  body: string; // Markdown, shown safely by the frontend
  category: string;
  authorName: string;
  status: PostStatus;
  publishedAt: Date | null;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, maxlength: 100 },
    coverUrl: { type: String, default: "" },
    excerpt: { type: String, default: "", trim: true, maxlength: 300 },
    body: { type: String, default: "", maxlength: 30000 },
    category: { type: String, default: "", trim: true, maxlength: 60 },
    authorName: { type: String, default: "", trim: true, maxlength: 80 },
    status: { type: String, enum: [...POST_STATUSES], default: "draft" },
    publishedAt: { type: Date, default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

BlogPostSchema.index({ status: 1, publishedAt: -1 });

export const BlogPost = mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);
