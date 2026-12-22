import { z } from "zod";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .regex(EMAIL_RE, "Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .max(30)
    .default("")
    .refine(
      (v) => v === "" || v.replace(/\D/g, "").length >= 7,
      "Please enter a valid phone number",
    ),
  subject: z.string().trim().min(3, "Please enter a subject").max(150),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(3000, "The message is too long"),
});

export const statusSchema = z.object({ status: z.enum(["new", "handled"]) });
