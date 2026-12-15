import mongoose, { Schema } from "mongoose";
const urlSchema=new Schema({
     longUrl:{
        type:String,
        required:true,
        trim:true

     },
     shortUrl:{
        type:String,
        required:true,
        trim:true,
        index:true,
        unique:true
        
     },
     clicks:{
        type:Number,
        default:0
     },


},
{timestamps:true}

)

const urlModel=mongoose.model("urls",urlSchema);
export default urlModel;