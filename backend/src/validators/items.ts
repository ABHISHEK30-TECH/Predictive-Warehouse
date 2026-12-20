import { z } from "zod";
import { ITEM_KINDS, ItemKind } from "../models/SiteItem.js";

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

// Only http(s) addresses: this blocks "javascript:" and similar tricks
const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || isHttpUrl(v),
    "Must be a web address that starts with http:// or https://",
  );

const linkUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === "" || (v.startsWith("/") && !v.startsWith("//")) || isHttpUrl(v),
    "Must be an internal path like /about or a web address",
  );

const base = z.object({
  title: z.string().trim().min(1, "A title is required").max(160),
  subtitle: z.string().trim().max(160).default(""),
  body: z.string().max(5000).default(""),
  imageUrl: httpUrl.default(""),
  linkUrl: linkUrl.default(""),
  visible: z.boolean().default(true),
});

export const itemSchemas: Record<ItemKind, z.ZodTypeAny> = {
  services: base,
  clients: base,
  testimonials: base
    .refine((v) => v.body.trim().length > 0, {
      message: "The quote is required",
      path: ["body"],
    })
    .refine((v) => v.body.length <= 1000, {
      message: "The quote is too long (1000 characters)",
      path: ["body"],
    }),
  faqs: base.refine((v) => v.body.trim().length > 0, {
    message: "The answer is required",
    path: ["body"],
  }),
};

export const reorderSchema = z.object({
  ids: z
    .array(z.string().regex(/^[a-f0-9]{24}$/i, "Not a valid id"))
    .min(1)
    .max(200),
});

export { ITEM_KINDS };
