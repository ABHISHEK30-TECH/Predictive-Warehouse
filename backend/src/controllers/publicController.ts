import { Request, Response } from "express";
import { SiteSettings } from "../models/SiteSettings.js";
import { SitePage, PAGE_KEYS } from "../models/SitePage.js";

export class PublicController {
  // Brand, contact details, and footer: safe to show to everyone
  public static async getSite(_req: Request, res: Response): Promise<void> {
    try {
      const saved: any = await SiteSettings.findOne({ key: "main" }).lean();
      const s: any = saved ?? new SiteSettings({ key: "main" }).toObject();

      res.status(200).json({
        success: true,
        data: {
          siteName: s.siteName,
          tagline: s.tagline,
          logoUrl: s.logoUrl,
          contactEmail: s.contactEmail,
          contactPhone: s.contactPhone,
          address: s.address,
          supportHours: s.supportHours,
          social: s.social,
          footerText: s.footerText,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Only the published version. Drafts and editor names never leave the server.
  public static async getPage(req: Request, res: Response): Promise<void> {
    try {
      const key = req.params.key;
      if (!(PAGE_KEYS as readonly string[]).includes(key)) {
        res.status(404).json({ success: false, message: "Page not found" });
        return;
      }

      const doc: any = await SitePage.findOne({ key })
        .select("key published publishedAt")
        .lean();
      if (!doc || !doc.published) {
        res
          .status(404)
          .json({ success: false, message: "This page is not published yet" });
        return;
      }

      res.status(200).json({
        success: true,
        data: { key: doc.key, ...doc.published, publishedAt: doc.publishedAt },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
