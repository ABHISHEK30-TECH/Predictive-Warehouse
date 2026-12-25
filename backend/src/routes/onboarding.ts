import { Router, Request, Response } from "express";
import crypto from "crypto"; // NEW
import OnboardingRequest from "../models/OnboardingRequest.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 60 * 60 * 1000; // NEW

const clean = (value: unknown, max = 120): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

// NEW
function visitorHash(req: Request): string {
  const forwarded = String(req.headers["x-forwarded-for"] ?? "")
    .split(",")[0]
    .trim();
  return crypto
    .createHmac("sha256", process.env.JWT_SECRET || "onboarding")
    .update(forwarded || req.socket.remoteAddress || "unknown")
    .digest("hex");
}

// Public route: new customers do not have an account yet, so do NOT put JWT auth on it.
router.post("/", async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};

    // Honeypot: real people never fill this hidden field, bots usually do.
    if (clean(body.website)) {
      return res.status(201).json({ ok: true });
    }

    const data = {
      companyName: clean(body.companyName),
      industry: clean(body.industry, 80),
      warehouses: Number.parseInt(String(body.warehouses), 10),
      country: clean(body.country, 80),
      fullName: clean(body.fullName),
      email: clean(body.email, 160).toLowerCase(),
      phone: clean(body.phone, 30),
      role: clean(body.role, 80),
      skuCount: clean(body.skuCount, 40),
      reorderPolicy: clean(body.reorderPolicy, 40),
    };

    const errors: string[] = [];
    if (!data.companyName) errors.push("companyName");
    if (!data.industry) errors.push("industry");
    if (!Number.isInteger(data.warehouses) || data.warehouses < 1)
      errors.push("warehouses");
    if (!data.country) errors.push("country");
    if (!data.fullName) errors.push("fullName");
    if (!EMAIL_RE.test(data.email)) errors.push("email");
    if (data.phone && data.phone.replace(/\D/g, "").length < 7)
      errors.push("phone");
    if (!data.role) errors.push("role");
    if (!data.skuCount) errors.push("skuCount");
    if (!data.reorderPolicy) errors.push("reorderPolicy");

    if (errors.length > 0) {
      return res
        .status(400)
        .json({ message: "Some fields are missing or invalid.", errors });
    }

    // NEW: rate limit, counted in the database so it works on Vercel
    const ipHash = visitorHash(req);
    const createdAt = { $gte: new Date(Date.now() - HOUR) };
    const [byVisitor, byEmail, sitewide] = await Promise.all([
      OnboardingRequest.countDocuments({ ipHash, createdAt }),
      OnboardingRequest.countDocuments({ email: data.email, createdAt }),
      OnboardingRequest.countDocuments({ createdAt }),
    ]);
    if (byVisitor >= 5 || byEmail >= 3 || sitewide >= 50) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please try again in an hour.",
      });
    }

    const saved = await OnboardingRequest.create({ ...data, ipHash }); // CHANGED
    return res.status(201).json({ ok: true, id: saved._id });
  } catch (err) {
    console.error("Onboarding request failed:", err);
    return res
      .status(500)
      .json({ message: "Could not save your request. Please try again." });
  }
});

export default router;
