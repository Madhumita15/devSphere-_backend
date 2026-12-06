const { getCache, setCache, delCache } = require("../utils/redisCache");

const getUserCache = async (userId) => {
  const key = `user-profile-${userId}`;
  return await getCache(key);
};

const setUserCache = async (user) => {
  console.log("userdetails", user)
  const key = `user-profile-${user._id}`;
  return await setCache({ key: key, data: user });
};

const clearUserCache = async({userId})=>{
    const key = `user-profile-${userId}`;
    return await delCache(key)


}

module.exports = { getUserCache, setUserCache, clearUserCache };
