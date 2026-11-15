const { getCache, setCache, delCache } = require("../utils/redisCache");
const key = 'organization-member:all'

const getOrganizationMemberCache = async () => {
  return await getCache(key);
};

const setOrganizationMemberCache = async (organizationMember) => {
  return await setCache({ key: key, data: organizationMember });
};

const clearOrganizationMemberCache = async()=>{
    return await delCache(key)


}

module.exports = { getOrganizationMemberCache, setOrganizationMemberCache, clearOrganizationMemberCache };