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


const getOrganizationByIdCache = async (organizationId) => {
  const key = `organization-id-${organizationId}`
  return await getCache(key);
};

const setOrganizationByIdCache = async ({organizationId, data}) => {
  const key = `organization-id-${organizationId}`
  return await setCache({ key: key, data: data });
};

const clearOrganizationByIdCache = async(organizationId)=>{
  const key = `organization-id-${organizationId}`
    return await delCache(key)


}

module.exports = { getOrganizationCache, setOrganizationCache, clearOrganizationCache, getOrganizationByIdCache, setOrganizationByIdCache, clearOrganizationByIdCache };