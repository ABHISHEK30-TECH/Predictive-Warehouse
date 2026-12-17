import { z } from "zod";
import { SECTION_TYPES } from "../models/SitePage.js";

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

// Button links may also be internal paths such as /onboarding
const linkUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === "" || (v.startsWith("/") && !v.startsWith("//")) || isHttpUrl(v),
    "Must be an internal path like /onboarding or a web address",
  );

const VIDEO_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
  "vimeo.com",
  "player.vimeo.com",
];

const videoUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    if (v === "") return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" && VIDEO_HOSTS.includes(u.hostname);
    } catch {
      return false;
    }
  }, "Use an https link from YouTube or Vimeo");

const sectionSchema = z.object({
  type: z.enum(SECTION_TYPES).default("text"),
  heading: z.string().trim().max(160).default(""),
  body: z.string().max(5000).default(""),
  imageUrl: httpUrl.default(""),
  imagePosition: z.enum(["left", "right"]).default("right"),
  items: z
    .array(
      z.object({
        title: z.string().trim().max(120).default(""),
        text: z.string().max(600).default(""),
      }),
    )
    .max(12)
    .default([]),
  buttonLabel: z.string().trim().max(40).default(""),
  buttonUrl: linkUrl.default(""),
});

export const pageContentSchema = z.object({
  title: z.string().trim().min(1, "The page title is required").max(160),
  subtitle: z.string().trim().max(300).default(""),
  heroImageUrl: httpUrl.default(""),
  heroVideoUrl: videoUrl.default(""),
  sections: z.array(sectionSchema).max(15).default([]),
  seo: z
    .object({
      metaTitle: z.string().trim().max(70).default(""),
      metaDescription: z.string().trim().max(160).default(""),
    })
    .default({ metaTitle: "", metaDescription: "" }),
});

const emailOrEmpty = z
  .string()
  .trim()
  .max(160)
  .refine(
    (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    "Not a valid email address",
  );

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1, "The site name is required").max(80),
  tagline: z.string().trim().max(160).default(""),
  logoUrl: httpUrl.default(""),
  contactEmail: emailOrEmpty.default(""),
  contactPhone: z.string().trim().max(30).default(""),
  address: z.string().trim().max(300).default(""),
  supportHours: z.string().trim().max(120).default(""),
  social: z
    .object({
      linkedin: httpUrl.default(""),
      twitter: httpUrl.default(""),
      facebook: httpUrl.default(""),
      instagram: httpUrl.default(""),
      youtube: httpUrl.default(""),
    })
    .default({
      linkedin: "",
      twitter: "",
      facebook: "",
      instagram: "",
      youtube: "",
    }),
  footerText: z.string().trim().max(300).default(""),
});

export const mediaRegisterSchema = z.object({
  url: z.string().trim().max(500),
  publicId: z.string().trim().min(1).max(200),
  width: z.number().int().positive().max(20000).optional(),
  height: z.number().int().positive().max(20000).optional(),
  format: z.string().trim().max(10).optional(),
  bytes: z.number().int().positive().max(50000000).optional(),
  alt: z.string().trim().max(160).default(""),
});

// The first problem, as one readable sentence
export function firstError(error: z.ZodError): string {
  const issue = error.issues[0];
  const path = issue.path.join(".");
  return path ? `${path}: ${issue.message}` : issue.message;
}
