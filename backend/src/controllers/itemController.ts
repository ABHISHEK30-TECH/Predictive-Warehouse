import { Request, Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { SiteItem, ITEM_KINDS, ItemKind } from "../models/SiteItem.js";
import { itemSchemas, reorderSchema } from "../validators/items.js";
import { firstError } from "../validators/cms.js";

const MAX_PER_KIND = 200;

function isKind(value: string): value is ItemKind {
  return (ITEM_KINDS as readonly string[]).includes(value);
}

function readKind(req: Request, res: Response): ItemKind | null {
  const kind = req.params.kind;
  if (!isKind(kind)) {
    res.status(404).json({ success: false, message: "Unknown content type" });
    return null;
  }
  return kind;
}

function view(d: any) {
  return {
    id: String(d._id),
    kind: d.kind,
    title: d.title,
    subtitle: d.subtitle,
    body: d.body,
    imageUrl: d.imageUrl,
    linkUrl: d.linkUrl,
    order: d.order,
    visible: d.visible,
    updatedAt: d.updatedAt,
  };
}

export class ItemController {
  // Editors see everything, including hidden items
  public static async list(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const kind = readKind(req, res);
      if (!kind) return;
      const docs = await SiteItem.find({ kind })
        .sort({ order: 1, createdAt: 1 })
        .lean();
      res.status(200).json({ success: true, data: docs.map(view) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async create(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const kind = readKind(req, res);
      if (!kind) return;
      const parsed = itemSchemas[kind].safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }
      if ((await SiteItem.countDocuments({ kind })) >= MAX_PER_KIND) {
        res
          .status(400)
          .json({
            success: false,
            message: `You can keep up to ${MAX_PER_KIND} items here`,
          });
        return;
      }
      const last: any = await SiteItem.findOne({ kind })
        .sort({ order: -1 })
        .lean();
      const doc = await SiteItem.create({
        ...parsed.data,
        kind,
        order: last ? last.order + 1 : 0,
        updatedBy: new mongoose.Types.ObjectId(req.user!.id),
      });
      res.status(201).json({ success: true, data: view(doc.toObject()) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async update(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const kind = readKind(req, res);
      if (!kind) return;
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ success: false, message: "Item not found" });
        return;
      }
      const parsed = itemSchemas[kind].safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }
      const doc = await SiteItem.findOneAndUpdate(
        { _id: req.params.id, kind },
        {
          $set: {
            ...parsed.data,
            updatedBy: new mongoose.Types.ObjectId(req.user!.id),
          },
        },
        { new: true, runValidators: true },
      ).lean();
      if (!doc) {
        res.status(404).json({ success: false, message: "Item not found" });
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
      const kind = readKind(req, res);
      if (!kind) return;
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ success: false, message: "Item not found" });
        return;
      }
      const doc = await SiteItem.findOneAndDelete({
        _id: req.params.id,
        kind,
      }).lean();
      if (!doc) {
        res.status(404).json({ success: false, message: "Item not found" });
        return;
      }
      res.status(200).json({ success: true, message: "Item deleted" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // The list of ids, in the new order
  public static async reorder(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const kind = readKind(req, res);
      if (!kind) return;
      const parsed = reorderSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }
      await SiteItem.bulkWrite(
        parsed.data.ids.map((id, index) => ({
          updateOne: {
            filter: { _id: id, kind },
            update: { $set: { order: index } },
          },
        })),
      );
      res.status(200).json({ success: true, message: "Order saved" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // No login: only visible items, and only the fields visitors need
  public static async publicList(req: Request, res: Response): Promise<void> {
    try {
      const kind = readKind(req, res);
      if (!kind) return;
      const docs = await SiteItem.find({ kind, visible: true })
        .sort({ order: 1, createdAt: 1 })
        .select("title subtitle body imageUrl linkUrl")
        .lean();
      res.status(200).json({
        success: true,
        data: docs.map((d: any) => ({
          id: String(d._id),
          title: d.title,
          subtitle: d.subtitle,
          body: d.body,
          imageUrl: d.imageUrl,
          linkUrl: d.linkUrl,
        })),
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
