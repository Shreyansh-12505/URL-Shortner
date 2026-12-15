import urlModel from "../models/url.model.js";
import { createShortLink,getLongUrlByCode } from "../services/url.services.js";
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
        return res.status(500).json({message:"server error",error})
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
        return res.status(500).json({message:"server error",error})
    }
}

export  {createShortUrl,redirect};
