import Redis from "ioredis"
const redis=new Redis(process.env.REDIS_URL,{
  maxRetriesPerRequest: 2,
  commandTimeout: 1000,
});
redis.on("conneted",()=>{
    console.log("redis is connected");
    
})

redis.on("error",(err)=>{
    console.log("redis connection failed",err)
    
})

export default redis;
