import { Router } from "express";
import { CmsController } from "../controllers/cmsController.js";
import { ItemController } from "../controllers/itemController.js";
import { EnquiryController } from "../controllers/enquiryController.js"; // NEW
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

// Services, clients, testimonials, FAQs
router.get("/items/:kind", content, ItemController.list);
router.post("/items/:kind", content, ItemController.create);
router.post("/items/:kind/reorder", content, ItemController.reorder);
router.put("/items/:kind/:id", content, ItemController.update);
router.delete("/items/:kind/:id", content, ItemController.remove);

// Contact enquiries (the inbox)
router.get("/enquiries", content, EnquiryController.list); // NEW
router.put("/enquiries/:id", content, EnquiryController.setStatus); // NEW
router.delete("/enquiries/:id", content, EnquiryController.remove); // NEW

// Media
router.post("/media/sign", content, CmsController.signUpload);
router.get("/media", content, CmsController.listMedia);
router.post("/media", content, CmsController.registerMedia);
router.delete("/media/:id", content, CmsController.deleteMedia);

export default router;
