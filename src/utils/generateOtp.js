const { setCache } = require("./redisCache")
const logger = require('../utils/looger')

const generateOTP = async({userId})=>{
    // value between 1000 to 9999
    const otp = Math.floor(100000 +  Math.random() * 900000)
    const key = `verify-otp${userId}`
    const isSaved = await setCache({key: key, data: otp})
    logger.info("isSaved", isSaved)
    if(!isSaved){
        throw new Error("Failed to store otp in cache")
    }
    return otp



}

module.exports = generateOTP