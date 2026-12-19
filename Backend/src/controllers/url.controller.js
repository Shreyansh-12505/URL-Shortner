import { createShortLink,getLongUrlByCode,isValid,getUrlStats,deleteShortLink } from "../services/url.services.js";
async function createShortUrl(req,res) {
    try {
    const {longUrl} = req.body;
    if(!longUrl){
        return res.status(400).json({message:"bad request"})
    }
    const created=await createShortLink(longUrl);
    const fullShortUrl=`${req.protocol}://${req.get("host")}/${created.shortCode}`;
    res.status(201).json({
        message:"short url created",
        shortcode:created.shortcode,
        shortUrl:fullShortUrl,
        longUrl:created.longUrl
    })
    } 
    catch (error) {
        return res.status(500).json({message:"server error",error:error.message})
    }
}

async function redirect(req,res) {
    try {
        const {shortCode} = req.params;
        const longUrl=await getLongUrlByCode(shortCode);
        if(!longUrl){
            return res.status(404).json({
                message:"url not found.."
            })
        }
        res.redirect(302,longUrl);
    } 
    catch (error) {
        return res.status(500).json({message:"server error",error:error.message})
    }
}

async function handleGetStats(req,res){
    try {
           const {shortCode} = req.params;
      const stats=await getUrlStats(shortCode);
      if(!stats){
        return res.status(404).json({message:"not found the stats"});
      }
      res.status(200).json({
        message:"stats are...",
        stats
      })
    } catch (error) {
       return res.status(500).json({message:"server error",error:error.message})
    }
   
}

async function handleDeleteUrl(req,res) {
    try {
     const {shortCode}=req.params;
    const deleted=await deleteShortLink(shortCode);
    if(!deleted){
        return res.status(404).json({
            message:"not link found"
        })
    }
    res.status(200).json({
        message:"link deleted",
        deleted
    })
     
    } catch (error) {
      return res.status(500).json({message:"server error",errerror:error.messageor})
    }
}

export  {createShortUrl,redirect,handleGetStats,handleDeleteUrl};
