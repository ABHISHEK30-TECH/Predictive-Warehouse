import { NextFunction, Request, Response } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import multer from "multer";
import { z } from "zod";
import { Application } from "../models/Application.js";
import { JobOpening } from "../models/JobOpening.js";
import {
  deleteResume,
  resumeLink,
  saveResume,
} from "../utils/resumeStorage.js";
import { firstError } from "../validators/cms.js";

const MAX_BYTES = 4 * 1024 * 1024;
const HOUR = 60 * 60 * 1000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 10 },
}).single("resume");

export function resumeUpload(req: Request, res: Response, next: NextFunction) {
  upload(req, res, (err: unknown) => {
    if (!err) return next();
    res.status(400).json({
      success: false,
      message: "Upload one PDF file of up to 4 MB",
    });
  });
}

const applySchema = z.object({
  jobId: z.string().regex(/^[a-f0-9]{24}$/i, "Choose a job"),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a valid phone"),
  message: z.string().trim().max(2000).default(""),
  consent: z.literal("yes", {
    errorMap: () => ({ message: "Please give your consent" }),
  }),
});

function bad(res: Response, status: number, message: string): void {
  res.status(status).json({ success: false, message });
}

// Delete applications older than 6 months, together with their files
async function removeExpired(): Promise<void> {
  const limit = new Date();
  limit.setMonth(limit.getMonth() - 6);
  const old = await Application.find({ createdAt: { $lt: limit } }).limit(20);
  for (const a of old) {
    try {
      await deleteResume(a.resumeId);
      await a.deleteOne();
    } catch (e) {
      console.error("Could not remove an old application:", e);
    }
  }
}

export class ApplicationController {
  // Public: no login
  public static async submit(req: Request, res: Response): Promise<void> {
    try {
      // Honeypot
      if (req.body?.website) {
        res.status(201).json({ success: true });
        return;
      }
      const parsed = applySchema.safeParse(req.body ?? {});
      if (!parsed.success) return bad(res, 400, firstError(parsed.error));

      const file = req.file;
      if (!file || file.buffer.subarray(0, 5).toString() !== "%PDF-") {
        return bad(res, 400, "Attach your resume as a PDF file");
      }

      const job = await JobOpening.findOne({
        _id: parsed.data.jobId,
        isOpen: true,
        $or: [{ closingDate: null }, { closingDate: { $gte: new Date() } }],
      });
      if (!job) return bad(res, 404, "This job is no longer open");

      const forwarded = String(req.headers["x-forwarded-for"] ?? "")
        .split(",")[0]
        .trim();
      const ipHash = crypto
        .createHmac("sha256", process.env.JWT_SECRET || "careers")
        .update(forwarded || req.socket.remoteAddress || "unknown")
        .digest("hex");
      const since = new Date(Date.now() - HOUR);
      const [byVisitor, byEmail, sitewide] = await Promise.all([
        Application.countDocuments({ ipHash, createdAt: { $gte: since } }),
        Application.countDocuments({
          email: parsed.data.email,
          createdAt: { $gte: since },
        }),
        Application.countDocuments({ createdAt: { $gte: since } }),
      ]);
      if (byVisitor >= 5 || byEmail >= 3 || sitewide >= 50) {
        return bad(res, 429, "Too many applications. Please try again later.");
      }

      const { consent, jobId, ...fields } = parsed.data;
      const resumeId = await saveResume(file.buffer);
      try {
        await Application.create({
          ...fields,
          jobId,
          jobTitle: job.title,
          resumeId,
          consentAt: new Date(),
          ipHash,
        });
      } catch (e) {
        await deleteResume(resumeId); // don't leave a file without a record
        throw e;
      }
      res.status(201).json({ success: true, message: "Application received." });
    } catch (err) {
      console.error("Application failed:", err);
      bad(res, 500, "Could not send your application. Please try again.");
    }
  }

  // NEW: called once a day by Vercel Cron
  public static async cleanup(req: Request, res: Response): Promise<void> {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
      return bad(res, 401, "Not allowed");
    }
    try {
      await removeExpired();
      res.status(200).json({ success: true });
    } catch (err) {
      console.error("Cleanup failed:", err);
      bad(res, 500, "Cleanup failed");
    }
  }

  // HR only
  public static async list(_req: Request, res: Response): Promise<void> {
    try {
      await removeExpired();
      const docs = await Application.find()
        .select("-ipHash -resumeId")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
      res.status(200).json({ success: true, data: docs });
    } catch (err: any) {
      bad(res, 500, err.message);
    }
  }

  public static async resume(req: Request, res: Response): Promise<void> {
    try {
      const doc = mongoose.isValidObjectId(req.params.id)
        ? await Application.findById(req.params.id)
        : null;
      if (!doc) return bad(res, 404, "Application not found");
      res
        .status(200)
        .json({ success: true, data: { url: resumeLink(doc.resumeId) } });
    } catch (err: any) {
      bad(res, 500, err.message);
    }
  }

  public static async setStatus(req: Request, res: Response): Promise<void> {
    try {
      const status = req.body?.status;
      if (status !== "new" && status !== "reviewed") {
        return bad(res, 400, "Status must be new or reviewed");
      }
      const doc = mongoose.isValidObjectId(req.params.id)
        ? await Application.findByIdAndUpdate(req.params.id, { status })
        : null;
      if (!doc) return bad(res, 404, "Application not found");
      res.status(200).json({ success: true });
    } catch (err: any) {
      bad(res, 500, err.message);
    }
  }

  public static async remove(req: Request, res: Response): Promise<void> {
    try {
      const doc = mongoose.isValidObjectId(req.params.id)
        ? await Application.findById(req.params.id)
        : null;
      if (!doc) return bad(res, 404, "Application not found");
      await deleteResume(doc.resumeId);
      await doc.deleteOne();
      res.status(200).json({ success: true, message: "Application deleted" });
    } catch (err: any) {
      bad(res, 500, err.message);
    }
  }
}
