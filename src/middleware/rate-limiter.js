import redis from "../db/redis.js";

const TOKEN_BUCKET_SCRIPT = `
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])   -- tokens per second
local now = tonumber(ARGV[3])

local data = redis.call("HMGET", key, "tokens", "last_refill")
local tokens = tonumber(data[1])
local last_refill = tonumber(data[2])

if not tokens then
  tokens = capacity
  last_refill = now
else
  local elapsed = math.max(0, now - last_refill)
  tokens = math.min(capacity, tokens + elapsed * refill_rate)
  last_refill = now
end

if tokens >= 1 then
  tokens = tokens - 1
  redis.call("HMSET", key, "tokens", tokens, "last_refill", last_refill)
  redis.call("EXPIRE", key, math.ceil(capacity / refill_rate) * 2)
  return 1 -- allowed
else
  redis.call("HMSET", key, "tokens", tokens, "last_refill", last_refill)
  return 0 -- rate limited
end
`;

// middleware
export const tokenbucketlimiter = async (req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const key = `bucket:${ip}`;
  const capacity = 10;          // max capacity of 10 tokens
  const refill_rate = 10 / 60;  // refills 1 token every 6 seconds
  const now = Math.floor(Date.now() / 1000);
  //eval function will execute the whole script uninterrupted
  try {
    const allowed = await redis.eval(
      TOKEN_BUCKET_SCRIPT,
      1,
      key,
      capacity,
      refill_rate,
      now
    );

    if (allowed === 0) {
      return res.status(429).json({
        message: "Rate limit exceeded..too many requests",
      });
    }

    return next();
  } catch (error) {
    console.error("Rate limiter skipped:", error.message);
    return next();
  }
};  

export default tokenbucketlimiter;