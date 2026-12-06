const { getCache, setCache, delCache } = require("../utils/redisCache");

const getAllProjectsMembersCache = async ({organizationId, workspaceId, userId, projectId}) => {
  const key = `project:all:members-${organizationId}-${workspaceId}-${userId}-${projectId}`;
  return await getCache(key);
};

const setAllProjectsMembersCache = async ({organizationId, workspaceId, userId, projectId, data}) => {
  const key = `project:all:members-${organizationId}-${workspaceId}-${userId}-${projectId}`;
  return await setCache({ key: key, data: data });
};

const clearAllProjectsMemberCache = async ({organizationId, workspaceId, userId, projectId}) => {
  const key = `project:all:members-${organizationId}-${workspaceId}-${userId}-${projectId}`;
  return await delCache(key);
};

module.exports = {getAllProjectsMembersCache, setAllProjectsMembersCache, clearAllProjectsMemberCache}