// const Redis = require("ioredis");
// const logger = require('../utils/looger')
// const redis = new Redis({
//   host: process.env.REDIS_HOST,
//   port: process.env.REDIS_PORT,
// });


// redis.on("connect", ()=>{
//     logger.info("Redis connected")
// })

// redis.on("error", (error)=>{
//     logger.info("Redis error", error)
// })

// redis.on("ready", ()=>{
//     logger.info("Redis ready")
// })


// redis.on("close", ()=>{
//     logger.info("Redis closed")
// })

// module.exports = redis



const Redis = require("ioredis");

const redis = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL)
  : new Redis({
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT) || 6379,
    });
// const redis = new Redis(process.env.REDIS_URL, {
//   maxRetriesPerRequest: 3,
//   enableReadyCheck: true,
//   connectTimeout: 10000,
//   keepAlive: 10000,
// });

redis.on("connect", () => {
  console.log("Redis connected");
});

redis.on("ready", () => {
  console.log("Redis ready");
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});

redis.on("close", () => {
  console.log("Redis connection closed");
});

module.exports = redis;



// const Redis = require("ioredis");

// const redis = new Redis(process.env.REDIS_URL, {
//   maxRetriesPerRequest: 3,
//   retryStrategy(times) {
//     if (times > 5) {
//       return null;
//     }

//     return Math.min(times * 1000, 5000);
//   },
//   connectTimeout: 10000,
// });

// redis.on("connect", () => {
//   console.log("Redis connected successfully");
// });

// redis.on("ready", () => {
//   console.log("Redis is ready");
// });

// redis.on("error", (error) => {
//   console.error("Redis connection error:", error.message);
// });

// redis.on("close", () => {
//   console.log("Redis connection closed");
// });

// module.exports= redis;