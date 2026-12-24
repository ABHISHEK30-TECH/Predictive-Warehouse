import { z } from "zod";
import { POST_STATUSES } from "../models/BlogPost.js";

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export const postSchema = z
  .object({
    title: z.string().trim().min(1, "A title is required").max(160),
    // Leave empty to create it from the title
    slug: z
      .string()
      .trim()
      .max(100)
      .refine(
        (v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v),
        "Use only small letters, numbers and single hyphens in the address",
      )
      .default(""),
    coverUrl: z
      .string()
      .trim()
      .max(500)
      .refine(
        (v) => v === "" || isHttpUrl(v),
        "The cover image must start with http:// or https://",
      )
      .default(""),
    excerpt: z.string().trim().max(300).default(""),
    body: z.string().max(30000).default(""),
    category: z.string().trim().max(60).default(""),
    authorName: z.string().trim().max(80).default(""),
    status: z.enum(POST_STATUSES).default("draft"),
    publishedAt: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || !Number.isNaN(Date.parse(v)),
        "Not a valid publish date",
      )
      .default(""),
  })
  .refine((v) => v.status === "draft" || v.body.trim().length > 0, {
    message: "Write the post text before publishing",
    path: ["body"],
  });
