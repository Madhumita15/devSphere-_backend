const { getCache, setCache, delCache } = require("../utils/redisCache");

const getAllProjectsCache = async (organizationId) => {
  const key = `project:all-${organizationId}`;
  return await getCache(key);
};

const setAllProjectsCache = async ({ organizationId, data }) => {
  const key = `project:all-${organizationId}`;
  return await setCache({ key: key, data: data });
};

const clearAllProjectsCache = async (organizationId) => {
  const key = `project:all-${organizationId}`;
  return await delCache(key);
};

const getMyProjectsCache = async ({ organizationId, workspaceId, userId }) => {
  const key = `project:my-${organizationId}-${workspaceId}-${userId}`;
  return await getCache(key);
};

const setMyProjectsCache = async ({
  organizationId,
  workspaceId,
  userId,
  data,
}) => {
  const key = `project:my-${organizationId}-${workspaceId}-${userId}`;
  return await setCache({ key: key, data: data });
};

const clearMyProjectsCache = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const key = `project:my-${organizationId}-${workspaceId}-${userId}`;
  return await delCache(key);
};

const getMyProjectByIdCache = async ({
  organizationId,
  workspaceId,
  projectId,
  userId,
}) => {
  const key = `project:my:id-${organizationId}-${workspaceId}-${projectId}-${userId}`;
  return await getCache(key);
};

const setMyProjectByIdCache = async ({
  organizationId,
  workspaceId,
  projectId,
  userId,
  data,
}) => {
  const key = `project:my:id-${organizationId}-${workspaceId}-${projectId}-${userId}`;
  return await setCache({ key: key, data: data });
};

const clearMyProjectByIdCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
}) => {
  const key = `project:my:id-${organizationId}-${workspaceId}-${projectId}-${userId}`;
  return await delCache(key);
};

module.exports = {
  getAllProjectsCache,
  setAllProjectsCache,
  clearAllProjectsCache,
  getMyProjectByIdCache,
  setMyProjectByIdCache,
  clearMyProjectByIdCache,
  getMyProjectsCache,
  setMyProjectsCache,
  clearMyProjectsCache,
};
