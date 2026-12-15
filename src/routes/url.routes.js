import { createShortUrl,redirect } from "../controllers/url.controller.js";
import Router from "express"
const router=Router();

router.post("/createShortUrl",createShortUrl);
router.get("/:shortcode",redirect);




export default router;



