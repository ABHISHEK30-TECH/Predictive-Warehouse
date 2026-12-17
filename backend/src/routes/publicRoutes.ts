import { Router } from "express";
import { PublicController } from "../controllers/publicController.js";

const router = Router();

// No login: these are the website's own data
router.get("/site", PublicController.getSite);
router.get("/pages/:key", PublicController.getPage);

export default router;
