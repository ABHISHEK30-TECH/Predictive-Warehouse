import { Request, Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { JobOpening } from "../models/JobOpening.js";
import { jobSchema } from "../validators/jobs.js";
import { firstError } from "../validators/cms.js";

const IST = 5.5 * 60 * 60 * 1000;

// Applications stay open until the end of the closing day in India
const endOfDay = (d: string) =>
  d ? new Date(`${d}T23:59:59.999+05:30`) : null;

function view(d: any) {
  return {
    id: String(d._id),
    title: d.title,
    department: d.department,
    location: d.location,
    type: d.type,
    description: d.description,
    closingDate: d.closingDate
      ? new Date(d.closingDate.getTime() + IST).toISOString().slice(0, 10)
      : "",
    isOpen: d.isOpen,
  };
}

const live = () => ({
  isOpen: true,
  $or: [{ closingDate: null }, { closingDate: { $gte: new Date() } }],
});

function notFound(res: Response): void {
  res.status(404).json({ success: false, message: "Job not found" });
}

function fail(res: Response, err: any): void {
  res.status(500).json({ success: false, message: err.message });
}

// Checks the form; sends the 400 itself and returns null if it is wrong
function read(req: Request, res: Response) {
  const parsed = jobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: firstError(parsed.error) });
    return null;
  }
  return { ...parsed.data, closingDate: endOfDay(parsed.data.closingDate) };
}

export class JobController {
  public static async list(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const docs = await JobOpening.find().sort({ createdAt: -1 }).lean();
      res.status(200).json({ success: true, data: docs.map(view) });
    } catch (err: any) {
      fail(res, err);
    }
  }

  public static async create(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const data = read(req, res);
      if (!data) return;
      const doc = await JobOpening.create({
        ...data,
        updatedBy: new mongoose.Types.ObjectId(req.user!.id),
      });
      res.status(201).json({ success: true, data: view(doc.toObject()) });
    } catch (err: any) {
      fail(res, err);
    }
  }

  public static async update(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      const data = read(req, res);
      if (!data) return;
      const doc = await JobOpening.findByIdAndUpdate(
        req.params.id,
        { ...data, updatedBy: req.user!.id },
        { new: true },
      ).lean();
      if (!doc) return notFound(res);
      res.status(200).json({ success: true, data: view(doc) });
    } catch (err: any) {
      fail(res, err);
    }
  }

  public static async remove(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      const doc = await JobOpening.findByIdAndDelete(req.params.id).lean();
      if (!doc) return notFound(res);
      res.status(200).json({ success: true, message: "Job deleted" });
    } catch (err: any) {
      fail(res, err);
    }
  }

  public static async publicList(_req: Request, res: Response): Promise<void> {
    try {
      const docs = await JobOpening.find(live()).sort({ createdAt: -1 }).lean();
      res.status(200).json({ success: true, data: docs.map(view) });
    } catch (err: any) {
      fail(res, err);
    }
  }

  public static async publicGet(req: Request, res: Response): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      const doc = await JobOpening.findOne({
        _id: req.params.id,
        ...live(),
      }).lean();
      if (!doc) return notFound(res);
      res.status(200).json({ success: true, data: view(doc) });
    } catch (err: any) {
      fail(res, err);
    }
  }
}
