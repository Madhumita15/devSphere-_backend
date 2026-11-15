const redis = require("../config/redis.config");
const logger = require('../utils/looger')
const setCache = async ({ key, data, expiry = 300 }) => {
  try {
    await redis.set(key, JSON.stringify(data), "EX", expiry);
    return true;
  } catch (error) {
    console.log("error", error);
    return null;
  }
};

const getCache = async (key) => {
  try {
    const data = await redis.get(key);
    logger.info("data", data)
    if (!data) {
      return null;
    }

    return JSON.parse(data);
  } catch (error) {
    console.log("error", error);
    return null;
  }
};

const delCache = async (key) => {
  try {
    await redis.del(key);
    return true;
  } catch (error) {
    console.log("error", error);
    return null;
  }
};

module.exports = { getCache, setCache, delCache };
