const { getCache, setCache, delCache } = require("../utils/redisCache");
const key = 'organization:all'

const getOrganizationCache = async () => {
  return await getCache(key);
};

const setOrganizationCache = async (organization) => {
  return await setCache({ key: key, data: organization });
};

const clearOrganizationCache = async()=>{
    return await delCache(key)


}

module.exports = { getOrganizationCache, setOrganizationCache, clearOrganizationCache };