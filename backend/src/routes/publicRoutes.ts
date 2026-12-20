import { Router } from "express";
import { PublicController } from "../controllers/publicController.js";
import { ItemController } from "../controllers/itemController.js"; // NEW

const router = Router();

// No login: these are the website's own data
router.get("/site", PublicController.getSite);
router.get("/pages/:key", PublicController.getPage);
router.get("/items/:kind", ItemController.publicList); // NEW

export default router;
