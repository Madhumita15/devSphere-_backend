const { getCache, setCache, delCache } = require("../utils/redisCache");


const getInvitationPendingCache = async (email) => {
    const key = `invitations:pending:${email}`
  return await getCache(key);
};

const setInvitationPendingCache = async ({email, data}) => {
  const key = `invitations:pending:${email}`
  return await setCache({ key: key, data: data });
};

const clearInvitationPendingCache = async(email)=>{
    const key = `invitations:pending:${email}`
    return await delCache(key)


}


const getAllInvitationCache = async (organizationId) => {
  const key = `invitations:all-${organizationId}`
  return await getCache(key);
};

const setAllInvitationCache = async ({data, organizationId}) => {
  const key = `invitations:all-${organizationId}`
  return await setCache({ key: key, data: data });
};

const clearAllInvitationCache = async(organizationId)=>{
  const key = `invitations:all-${organizationId}`
    return await delCache(key)


}



module.exports = { getInvitationPendingCache, setInvitationPendingCache, clearInvitationPendingCache, getAllInvitationCache, setAllInvitationCache, clearAllInvitationCache};