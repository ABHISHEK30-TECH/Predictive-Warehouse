import { Router } from "express";
import { PublicController } from "../controllers/publicController.js";
import { ItemController } from "../controllers/itemController.js";
import { EnquiryController } from "../controllers/enquiryController.js";
import { BlogController } from "../controllers/blogController.js";
import { JobController } from "../controllers/jobController.js"; // NEW (careers)
import { ApplicationController, resumeUpload } from "../controllers/applicationController.js"; // NEW

const router = Router();

// No login: these are the website's own data
router.get("/site", PublicController.getSite);
router.get("/pages/:key", PublicController.getPage);
router.get("/items/:kind", ItemController.publicList);
router.get("/blog", BlogController.publicList);
router.get("/blog/:slug", BlogController.publicGet);
router.get("/jobs", JobController.publicList); // NEW (careers)
router.get("/jobs/:id", JobController.publicGet); // NEW (careers)
router.post("/careers/apply", resumeUpload, ApplicationController.submit); // NEW
router.get("/cron/cleanup", ApplicationController.cleanup); // NEW
router.post("/contact", EnquiryController.submit);

export default router;
