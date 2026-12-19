import express from "express" 
import cors from "cors";
import router from "./routes/url.routes.js";
const app=express();
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json());
app.get("/", (req, res) => {
    const frontendUrl = process.env.CLIENT_URL;
    if (!frontendUrl) {
        return res.status(200).json({ status: "ok", message: "URL Shortener API is live" });
    }
    return res.redirect(302, frontendUrl);
});
app.use("/",router);

export default app;
