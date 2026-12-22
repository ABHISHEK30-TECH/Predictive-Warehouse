import { Router } from "express";
import { PublicController } from "../controllers/publicController.js";
import { ItemController } from "../controllers/itemController.js";
import { EnquiryController } from "../controllers/enquiryController.js"; // NEW

const router = Router();

// No login: these are the website's own data
router.get("/site", PublicController.getSite);
router.get("/pages/:key", PublicController.getPage);
router.get("/items/:kind", ItemController.publicList);
router.post("/contact", EnquiryController.submit); // NEW

export default router;