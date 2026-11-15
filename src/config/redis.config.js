const Redis = require("ioredis");
const logger = require('../utils/looger')
const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
});


redis.on("connect", ()=>{
    logger.info("Redis connected")
})

redis.on("error", (error)=>{
    logger.info("Redis error", error)
})

redis.on("ready", ()=>{
    logger.info("Redis ready")
})


redis.on("close", ()=>{
    logger.info("Redis closed")
})

module.exports = redis