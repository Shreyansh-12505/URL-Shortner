import { createShortUrl,redirect,handleDeleteUrl,handleGetStats } from "../controllers/url.controller.js";
import Router from "express"
const router=Router();

router.post("/createShortUrl",createShortUrl);
router.get("/:shortCode",redirect);
router.get("/:shortCode/stats",handleGetStats);
router.delete("/:shortCode",handleDeleteUrl);




export default router;



