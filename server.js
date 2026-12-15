import app from "./src/app.js";
import redis from "./src/db/redis.js";
import db from "./src/db/db.js";
import dotenv from "dotenv"
dotenv.config();


db(); 


app.listen(8000,(req,res)=>{
    console.log("server is running on port no 8000");
    
})