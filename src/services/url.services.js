import crypto from "crypto"
import urlModel from "../models/url.model.js";
import redis from "../db/redis.js";
const isValid=async (rawUrl)=>{
try {
    const parsed=new URL(rawUrl);
    if(parsed.protocol==='https:' || parsed.protocol==='http:'){
        return true
    }
} catch (error) {
   return false; 
}}
const createShortLink=async (longUrl)=>{
         if(!isValid(longUrl)){
        const error=new Error("please provide a valid url starting http or https") ;
        error.statusCode=400;
        throw error;  
    }
    const shortCode=crypto.randomBytes(3).toString("hex"); // generating a random 6 character hex-code 
    const newUrl=await urlModel.create({
        shortCode,
        longUrl
    })
    try {
        await redis.set(`url:${shortCode}`,longUrl,'EX',3600);
    } catch (error) {
        console.log(error);  
    }
    
    return newUrl;
    
}

const getLongUrlByCode=async (shortCode)=>{
    try {
    const catchedUrl=await redis.get(`url:${shortCode}`);
    if(catchedUrl){ //this is cache hit 
        await redis.incr(`clicks:${shortCode}`);
        return catchedUrl;
    }  
    } catch (error) {   // cache miss
       console.log(error); 
    }
  
    const urlDoc=await urlModel.findOne({shortCode});   // if redis doesnt find the url it jumps to the db
    if(!urlDoc){
        return null;
    }
    try {
    await redis.set(`url:${shortCode}`, urlDoc.longUrl, "EX", 3600);
    await redis.incr(`clicks:${shortCode}`);
  } catch (error) {
    console.error("Redis write error:", error.message);
  }
    return urlDoc.longUrl;  
}

export {getLongUrlByCode,createShortLink,isValid}