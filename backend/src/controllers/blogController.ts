import { Request, Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { BlogPost } from "../models/BlogPost.js";
import { postSchema } from "../validators/blog.js";
import { firstError } from "../validators/cms.js";

function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  return slug || "post";
}

// Adds -2, -3 ... if the address is already used
async function freeSlug(base: string): Promise<string> {
  let slug = base;
  for (let n = 2; await BlogPost.exists({ slug }); n++) {
    slug = `${base}-${n}`;
  }
  return slug;
}

function view(d: any) {
  return {
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    coverUrl: d.coverUrl,
    excerpt: d.excerpt,
    body: d.body,
    category: d.category,
    authorName: d.authorName,
    status: d.status,
    publishedAt: d.publishedAt,
    updatedAt: d.updatedAt,
  };
}

// What visitors are allowed to see
function publicView(d: any) {
  return {
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    coverUrl: d.coverUrl,
    excerpt: d.excerpt,
    category: d.category,
    authorName: d.authorName,
    publishedAt: d.publishedAt,
    updatedAt: d.updatedAt,
  };
}

// Published, and the publish date has arrived
const live = () => ({ status: "published", publishedAt: { $lte: new Date() } });

function sendError(res: Response, err: any): void {
  if (err?.code === 11000) {
    res
      .status(409)
      .json({ success: false, message: "This address is already used" });
    return;
  }
  res.status(500).json({ success: false, message: err.message });
}

function notFound(res: Response): void {
  res.status(404).json({ success: false, message: "Post not found" });
}

export class BlogController {
  public static async list(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const docs = await BlogPost.find()
        .select("-body")
        .sort({ updatedAt: -1 })
        .lean();
      res.status(200).json({ success: true, data: docs.map(view) });
    } catch (err: any) {
      sendError(res, err);
    }
  }

  public static async getOne(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      const doc = await BlogPost.findById(req.params.id).lean();
      if (!doc) return notFound(res);
      res.status(200).json({ success: true, data: view(doc) });
    } catch (err: any) {
      sendError(res, err);
    }
  }

  public static async create(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const parsed = postSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }
      const { slug, publishedAt, ...fields } = parsed.data;
      const date = publishedAt
        ? new Date(publishedAt)
        : fields.status === "published"
          ? new Date()
          : null;
      const doc = await BlogPost.create({
        ...fields,
        slug: slug || (await freeSlug(slugify(fields.title))),
        publishedAt: date,
        updatedBy: new mongoose.Types.ObjectId(req.user!.id),
      });
      res.status(201).json({ success: true, data: view(doc.toObject()) });
    } catch (err: any) {
      sendError(res, err);
    }
  }

  public static async update(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      const parsed = postSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }
      const doc = await BlogPost.findById(req.params.id);
      if (!doc) return notFound(res);

      const { slug, publishedAt, ...fields } = parsed.data;
      doc.set(fields);
      // An empty address or date keeps the old one, so links don't break
      if (slug) doc.slug = slug;
      if (publishedAt) doc.publishedAt = new Date(publishedAt);
      else if (fields.status === "published" && !doc.publishedAt) {
        doc.publishedAt = new Date();
      }
      doc.updatedBy = new mongoose.Types.ObjectId(req.user!.id);
      await doc.save();
      res.status(200).json({ success: true, data: view(doc.toObject()) });
    } catch (err: any) {
      sendError(res, err);
    }
  }

  public static async remove(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      const doc = await BlogPost.findByIdAndDelete(req.params.id).lean();
      if (!doc) return notFound(res);
      res.status(200).json({ success: true, message: "Post deleted" });
    } catch (err: any) {
      sendError(res, err);
    }
  }

  // No login: /blog?page=1&limit=9&category=News
  public static async publicList(req: Request, res: Response): Promise<void> {
    try {
      const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
      const limit = Math.min(
        50,
        Math.max(1, Math.floor(Number(req.query.limit)) || 9),
      );
      const filter: Record<string, unknown> = live();
      if (typeof req.query.category === "string" && req.query.category) {
        filter.category = req.query.category;
      }
      const [docs, total] = await Promise.all([
        BlogPost.find(filter)
          .select("-body")
          .sort({ publishedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        BlogPost.countDocuments(filter),
      ]);
      res.status(200).json({
        success: true,
        data: docs.map(publicView),
        total,
        page,
        pages: Math.ceil(total / limit),
      });
    } catch (err: any) {
      sendError(res, err);
    }
  }

  public static async publicGet(req: Request, res: Response): Promise<void> {
    try {
      const doc: any = await BlogPost.findOne({
        ...live(),
        slug: req.params.slug,
      }).lean();
      if (!doc) return notFound(res);
      res
        .status(200)
        .json({ success: true, data: { ...publicView(doc), body: doc.body } });
    } catch (err: any) {
      sendError(res, err);
    }
  }
}
