import { createShortUrl,redirect,handleDeleteUrl,handleGetStats } from "../controllers/url.controller.js";
import tokenbucketlimiter from "../middleware/rate-limiter.js";
import {Router} from "express"
const router=Router();

router.post("/createShortUrl",tokenbucketlimiter,createShortUrl);
router.get("/:shortCode",redirect);
router.get("/:shortCode/stats",handleGetStats);
router.delete("/:shortCode",handleDeleteUrl);


export default router;  



