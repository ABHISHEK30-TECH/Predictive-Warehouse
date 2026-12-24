import { Router } from "express";
import { CmsController } from "../controllers/cmsController.js";
import { ItemController } from "../controllers/itemController.js";
import { EnquiryController } from "../controllers/enquiryController.js";
import { BlogController } from "../controllers/blogController.js";
import { JobController } from "../controllers/jobController.js"; // NEW (careers)
import { ApplicationController } from "../controllers/applicationController.js"; // NEW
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
const hr = authorizeRoles("Super Admin", "HR Manager"); // NEW (careers)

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

// Blog posts
router.get("/blog", content, BlogController.list);
router.post("/blog", content, BlogController.create);
router.get("/blog/:id", content, BlogController.getOne);
router.put("/blog/:id", content, BlogController.update);
router.delete("/blog/:id", content, BlogController.remove);

// Job openings  // NEW (careers)
router.get("/jobs", hr, JobController.list); // NEW (careers)
router.post("/jobs", hr, JobController.create); // NEW (careers)
router.put("/jobs/:id", hr, JobController.update); // NEW (careers)
router.delete("/jobs/:id", hr, JobController.remove); // NEW (careers)

// Contact enquiries (the inbox)
router.get("/enquiries", content, EnquiryController.list);
router.put("/enquiries/:id", content, EnquiryController.setStatus);
router.delete("/enquiries/:id", content, EnquiryController.remove);

// Media
router.post("/media/sign", content, CmsController.signUpload);
router.get("/media", content, CmsController.listMedia);
router.post("/media", content, CmsController.registerMedia);
router.delete("/media/:id", content, CmsController.deleteMedia);

router.get("/applications", hr, ApplicationController.list); // NEW
router.get("/applications/:id/resume", hr, ApplicationController.resume); // NEW
router.put("/applications/:id", hr, ApplicationController.setStatus); // NEW
router.delete("/applications/:id", hr, ApplicationController.remove); // NEW

export default router;
