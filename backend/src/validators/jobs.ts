import { z } from "zod";
import { JOB_TYPES } from "../models/JobOpening.js";

export const jobSchema = z.object({
  title: z.string().trim().min(3, "A job title is required").max(120),
  department: z.string().trim().max(80).default(""),
  location: z.string().trim().max(100).default(""),
  type: z.enum(JOB_TYPES).default("Full-time"),
  description: z.string().trim().min(20, "Describe the job").max(10000),
  // "YYYY-MM-DD", or empty for no closing date
  closingDate: z
    .string()
    .trim()
    .refine(
      (v) =>
        v === "" ||
        (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))),
      "Not a valid closing date",
    )
    .default(""),
  isOpen: z.boolean().default(false),
});
