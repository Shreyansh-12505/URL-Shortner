import Redis from "ioredis"
const redis=new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: 2,
  commandTimeout: 1000,
});
const client = new Redis("redis://localhost:6379");
client.on("connect",()=>{
    console.log("redis is connected");
    
})

client.on("error",(err)=>{
    console.log("redis connection failed",err)
    
})

export default redis;
