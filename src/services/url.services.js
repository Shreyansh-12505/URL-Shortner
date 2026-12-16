import crypto from "crypto"
import urlModel from "../models/url.model.js";
import redis from "../db/redis.js";
import { waitForRedisReady } from "ioredis/built/cluster/util.js";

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
    } catch (error) {   
       console.log(error); 
    }
  // cache miss .. then shortcode redirects to database 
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

const getUrlStats=async (shortCode)=>{
        const urlDoc=await urlModel.findOne({shortCode});
        if(!urlDoc){
            return null;
        }
        let clicksCount=0;
       try {
        const catchedClicks=await redis.get(`clicks:${shortCode}`)
        clicksCount=Number(catchedClicks) || 0;
    
        } catch (error) {
              return console.error("Redis get error", error.message);

       }

  return{
    shortCode:urlDoc.shortCode,
    longUrl:urlDoc.longUrl,
    clicks:clicksCount
  }   

}

const deleteShortLink=async(shortCode)=>{
    const del=await urlModel.findOneAndDelete({shortCode}); // deleted from mongodb 
    if(!del){
       return null;
    }
    try { 
    await redis.del(`url:${shortCode}`); 
    await redis.del(`clicks:${shortCode}`);   // deleted from redis also 
    } catch (error) {
       console.error("redis delete error",error.message)  
    }
    
    return del;
 }

export {getLongUrlByCode,createShortLink,isValid,getUrlStats,deleteShortLink}