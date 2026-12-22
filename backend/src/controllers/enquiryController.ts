import { Request, Response } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { Enquiry } from "../models/Enquiry.js";
import { contactSchema, statusSchema } from "../validators/enquiries.js";

const HOUR = 60 * 60 * 1000;
const LIMITS = { perVisitor: 5, perEmail: 3, sitewide: 100 }; // messages per hour

function visitorHash(req: Request): string {
  const forwarded = String(req.headers["x-forwarded-for"] ?? "")
    .split(",")[0]
    .trim();
  const ip = forwarded || req.socket.remoteAddress || "unknown";
  return crypto
    .createHmac("sha256", process.env.JWT_SECRET || "contact")
    .update(ip)
    .digest("hex");
}

function view(d: any) {
  return {
    id: String(d._id),
    name: d.name,
    email: d.email,
    phone: d.phone,
    subject: d.subject,
    message: d.message,
    status: d.status,
    createdAt: d.createdAt,
  };
}

export class EnquiryController {
  // Public: no login
  public static async submit(req: Request, res: Response): Promise<void> {
    try {
      const body = req.body ?? {};

      // Honeypot: real people never fill this hidden field, bots usually do.
      if (typeof body.website === "string" && body.website.trim()) {
        res.status(201).json({ success: true });
        return;
      }

      const parsed = contactSchema.safeParse(body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: "Please check the highlighted fields.",
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      // Rate limit, counted in the database so it also works on Vercel
      const since = new Date(Date.now() - HOUR);
      const ipHash = visitorHash(req);
      const [byVisitor, byEmail, sitewide] = await Promise.all([
        Enquiry.countDocuments({ ipHash, createdAt: { $gte: since } }),
        Enquiry.countDocuments({
          email: parsed.data.email,
          createdAt: { $gte: since },
        }),
        Enquiry.countDocuments({ createdAt: { $gte: since } }),
      ]);
      if (
        byVisitor >= LIMITS.perVisitor ||
        byEmail >= LIMITS.perEmail ||
        sitewide >= LIMITS.sitewide
      ) {
        res
          .status(429)
          .json({
            success: false,
            message:
              "Too many messages right now. Please try again in an hour.",
          });
        return;
      }

      await Enquiry.create({ ...parsed.data, ipHash });
      res
        .status(201)
        .json({
          success: true,
          message: "Thank you. We have received your message.",
        });
    } catch (err) {
      console.error("Contact form failed:", err);
      res
        .status(500)
        .json({
          success: false,
          message: "Could not send your message. Please try again.",
        });
    }
  }

  // Admin: the inbox (the visitor hash is never sent out)
  public static async list(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const [docs, newCount] = await Promise.all([
        Enquiry.find().sort({ createdAt: -1 }).limit(200).lean(),
        Enquiry.countDocuments({ status: "new" }),
      ]);
      res.status(200).json({ success: true, data: docs.map(view), newCount });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async setStatus(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ success: false, message: "Message not found" });
        return;
      }
      const parsed = statusSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: "Status must be new or handled" });
        return;
      }
      const handled = parsed.data.status === "handled";
      const doc = await Enquiry.findByIdAndUpdate(
        req.params.id,
        handled
          ? {
              $set: {
                status: "handled",
                handledBy: req.user!.id,
                handledAt: new Date(),
              },
            }
          : {
              $set: { status: "new" },
              $unset: { handledBy: "", handledAt: "" },
            },
        { new: true },
      ).lean();
      if (!doc) {
        res.status(404).json({ success: false, message: "Message not found" });
        return;
      }
      res.status(200).json({ success: true, data: view(doc) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async remove(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ success: false, message: "Message not found" });
        return;
      }
      const doc = await Enquiry.findByIdAndDelete(req.params.id).lean();
      if (!doc) {
        res.status(404).json({ success: false, message: "Message not found" });
        return;
      }
      res.status(200).json({ success: true, message: "Message deleted" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
