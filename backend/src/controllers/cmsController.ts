import { Response } from "express";
import mongoose from "mongoose";
import { AuthenticatedRequest, ADMIN_ROLES } from "../middleware/auth.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { SitePage, PAGE_KEYS, PageKey } from "../models/SitePage.js";
import { Media } from "../models/Media.js";
import { BlogPost } from "../models/BlogPost.js"; // NEW
import { SiteItem } from "../models/SiteItem.js"; // NEW
import {
  pageContentSchema,
  settingsSchema,
  mediaRegisterSchema,
  firstError,
} from "../validators/cms.js";
import {
  getCloudinaryConfig,
  signParams,
  destroyAsset,
} from "../utils/cloudinary.js";

const PAGE_TITLES: Record<PageKey, string> = {
  home: "Home",
  about: "About Us",
  privacy: "Privacy Policy",
  terms: "Terms of Service",
};

// Only a Super Admin (or the legacy Admin) may publish these
const LEGAL_PAGES: PageKey[] = ["privacy", "terms"];

function isPageKey(value: string): value is PageKey {
  return (PAGE_KEYS as readonly string[]).includes(value);
}

function emptyContent(key: PageKey) {
  return {
    title: PAGE_TITLES[key],
    subtitle: "",
    heroImageUrl: "",
    heroVideoUrl: "",
    sections: [],
    seo: { metaTitle: "", metaDescription: "" },
  };
}

function readKey(req: AuthenticatedRequest, res: Response): PageKey | null {
  const key = req.params.key;
  if (!isPageKey(key)) {
    res.status(404).json({ success: false, message: "Unknown page" });
    return null;
  }
  return key;
}

function pageView(doc: any) {
  const draftTime = doc.draftUpdatedAt
    ? new Date(doc.draftUpdatedAt).getTime()
    : 0;
  const publishedTime = doc.publishedAt
    ? new Date(doc.publishedAt).getTime()
    : 0;
  return {
    key: doc.key,
    draft: doc.draft,
    published: doc.published ?? null,
    publishedAt: doc.publishedAt ?? null,
    updatedAt: doc.draftUpdatedAt ?? doc.updatedAt,
    hasUnpublishedChanges: !doc.published || draftTime > publishedTime,
  };
}

export class CmsController {
  // ---------- Site settings (live immediately) ----------
  public static async getSettings(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      let settings: any = await SiteSettings.findOne({ key: "main" }).lean();
      if (!settings)
        settings = (await SiteSettings.create({ key: "main" })).toObject();
      res.status(200).json({ success: true, data: settings });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async updateSettings(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const parsed = settingsSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }

      const settings = await SiteSettings.findOneAndUpdate(
        { key: "main" },
        {
          $set: {
            ...parsed.data,
            updatedBy: new mongoose.Types.ObjectId(req.user!.id),
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      ).lean();

      res.status(200).json({ success: true, data: settings });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // ---------- Pages (draft, then publish) ----------
  public static async listPages(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const docs: any[] = await SitePage.find({
        key: { $in: [...PAGE_KEYS] },
      }).lean();
      const data = PAGE_KEYS.map((key) => {
        const doc = docs.find((d) => d.key === key);
        if (!doc) {
          return {
            key,
            title: PAGE_TITLES[key],
            status: "not-started",
            publishedAt: null,
            updatedAt: null,
          };
        }
        const view = pageView(doc);
        return {
          key,
          title: doc.draft?.title ?? PAGE_TITLES[key],
          status: !doc.published
            ? "draft"
            : view.hasUnpublishedChanges
              ? "published-with-changes"
              : "published",
          publishedAt: view.publishedAt,
          updatedAt: view.updatedAt,
        };
      });
      res.status(200).json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async getPage(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const key = readKey(req, res);
      if (!key) return;

      let doc: any = await SitePage.findOne({ key }).lean();
      if (!doc) {
        doc = (
          await SitePage.create({
            key,
            draft: emptyContent(key),
            draftUpdatedAt: new Date(),
          })
        ).toObject();
      }
      res.status(200).json({ success: true, data: pageView(doc) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async savePageDraft(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const key = readKey(req, res);
      if (!key) return;

      const parsed = pageContentSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }

      const doc = await SitePage.findOneAndUpdate(
        { key },
        {
          $set: {
            draft: parsed.data,
            draftUpdatedAt: new Date(),
            updatedBy: new mongoose.Types.ObjectId(req.user!.id),
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      ).lean();

      res.status(200).json({ success: true, data: pageView(doc) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async publishPage(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const key = readKey(req, res);
      if (!key) return;

      if (LEGAL_PAGES.includes(key) && !ADMIN_ROLES.includes(req.user!.role)) {
        res.status(403).json({
          success: false,
          message: "Only a Super Admin can publish the legal pages",
        });
        return;
      }

      const doc = await SitePage.findOne({ key });
      if (!doc) {
        res.status(404).json({
          success: false,
          message: "There is no draft to publish yet. Save a draft first.",
        });
        return;
      }

      // Check the draft again before it goes live
      const parsed = pageContentSchema.safeParse(doc.toObject().draft);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }

      doc.set("published", parsed.data);
      doc.publishedAt = new Date();
      doc.publishedBy = new mongoose.Types.ObjectId(req.user!.id);
      await doc.save();

      res.status(200).json({ success: true, data: pageView(doc.toObject()) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Throw away the draft and go back to the published version
  public static async discardDraft(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const key = readKey(req, res);
      if (!key) return;

      const doc = await SitePage.findOne({ key });
      if (!doc || !doc.published) {
        res.status(404).json({
          success: false,
          message: "There is no published version to go back to",
        });
        return;
      }

      doc.set("draft", doc.toObject().published);
      doc.draftUpdatedAt = doc.publishedAt ?? new Date();
      await doc.save();

      res.status(200).json({ success: true, data: pageView(doc.toObject()) });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // ---------- Media (Cloudinary) ----------
  // The browser uploads straight to Cloudinary with this signature. The server never touches the file.
  public static async signUpload(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const cfg = getCloudinaryConfig();
      if (!cfg) {
        res.status(503).json({
          success: false,
          message: "Media uploads are not configured on the server",
        });
        return;
      }

      const timestamp = Math.floor(Date.now() / 1000);
      const folder = "site";
      const allowedFormats = "jpg,jpeg,png,webp,gif";
      const signature = signParams(
        { allowed_formats: allowedFormats, folder, timestamp },
        cfg.apiSecret,
      );

      res.status(200).json({
        success: true,
        data: {
          cloudName: cfg.cloudName,
          apiKey: cfg.apiKey,
          timestamp,
          folder,
          allowedFormats,
          signature,
          uploadUrl: `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`,
          maxBytes: 5 * 1024 * 1024,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // After a successful upload, the browser tells us what Cloudinary stored
  public static async registerMedia(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const cfg = getCloudinaryConfig();
      if (!cfg) {
        res.status(503).json({
          success: false,
          message: "Media uploads are not configured on the server",
        });
        return;
      }

      const parsed = mediaRegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ success: false, message: firstError(parsed.error) });
        return;
      }

      // Only files that really live in our own Cloudinary account may be registered
      if (
        !parsed.data.url.startsWith(
          `https://res.cloudinary.com/${cfg.cloudName}/`,
        )
      ) {
        res.status(400).json({
          success: false,
          message: "This address does not belong to our media account",
        });
        return;
      }

      const existing = await Media.findOne({ publicId: parsed.data.publicId });
      if (existing) {
        res.status(200).json({ success: true, data: existing });
        return;
      }

      const media = await Media.create({
        ...parsed.data,
        uploadedBy: new mongoose.Types.ObjectId(req.user!.id),
      });
      res.status(201).json({ success: true, data: media });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async listMedia(
    _req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      const items = await Media.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();
      res.status(200).json({ success: true, data: items });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  public static async deleteMedia(
    req: AuthenticatedRequest,
    res: Response,
  ): Promise<void> {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(400).json({ success: false, message: "Invalid ID" });
        return;
      }

      const media = await Media.findById(req.params.id);
      if (!media) {
        res.status(404).json({ success: false, message: "Image not found" });
        return;
      }

      // Do not delete an image that a page or the settings still use
      // (later phases add services, blog posts, and so on to this check)
      const [pages, settings, posts, items] = await Promise.all([
        // CHANGED
        SitePage.find().lean(),
        SiteSettings.findOne().lean(),
        BlogPost.find().lean(), // NEW
        SiteItem.find().lean(), // NEW
      ]);
      if (JSON.stringify([pages, settings, posts, items]).includes(media.url)) {
        // CHANGED
        res.status(409).json({
          success: false,
          message:
            "This image is still used on the website. Remove it there first.",
        });
        return;
      }

      const cfg = getCloudinaryConfig();
      if (cfg) {
        try {
          await destroyAsset(cfg, media.publicId);
        } catch (e) {
          console.error("Could not delete the file at Cloudinary:", e);
        }
      }

      await media.deleteOne();
      res.status(200).json({ success: true, message: "Image deleted" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
