import express from "express" 
import cors from "cors";
import router from "./routes/url.routes.js";
const app=express();
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json());
app.use("/",router);


export default app;
