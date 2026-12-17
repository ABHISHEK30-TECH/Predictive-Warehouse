import { Router } from "express";
import { CmsController } from "../controllers/cmsController.js";
import {
  authenticate,
  authorizeRoles,
  requireCurrentAccount,
  CMS_ROLES,
  CONTENT_ROLES,
} from "../middleware/auth.js";

const router = Router();

// Everyone in the admin department may enter; each route then narrows it down
router.use(authenticate, authorizeRoles(...CMS_ROLES), requireCurrentAccount);

const content = authorizeRoles(...CONTENT_ROLES); // Super Admin, Admin, Content Manager

// Site settings
router.get("/settings", content, CmsController.getSettings);
router.put("/settings", content, CmsController.updateSettings);

// Pages: save a draft, then publish
router.get("/pages", content, CmsController.listPages);
router.get("/pages/:key", content, CmsController.getPage);
router.put("/pages/:key", content, CmsController.savePageDraft);
router.post("/pages/:key/publish", content, CmsController.publishPage);
router.post("/pages/:key/discard", content, CmsController.discardDraft);

// Media
router.post("/media/sign", content, CmsController.signUpload);
router.get("/media", content, CmsController.listMedia);
router.post("/media", content, CmsController.registerMedia);
router.delete("/media/:id", content, CmsController.deleteMedia);

export default router;
