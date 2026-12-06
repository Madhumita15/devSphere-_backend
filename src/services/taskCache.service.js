const { getCache, setCache, delCache } = require("../utils/redisCache");

const getAllTaskByManagerCache = async ({ organizationId, workspaceId }) => {
  const key = `tasks:all-${organizationId}-${workspaceId}`;
  return await getCache(key);
};

const setAllTaskByManagerCache = async ({
  organizationId,
  data,
  workspaceId,
}) => {
  const key = `tasks:all-${organizationId}-${workspaceId}`;
  return await setCache({ key: key, data: data });
};

const clearAllTaskByManagerCache = async ({ organizationId, workspaceId }) => {
  const key = `tasks:all-${organizationId}-${workspaceId}`;
  return await delCache(key);
};

const getMyTaskServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const key = `tasks:all:my-${organizationId}-${workspaceId}-${userId}`;
  return await getCache(key);
};

const setMyTaskServiceCache = async ({
  organizationId,
  data,
  workspaceId,
  userId,
}) => {
  const key = `tasks:all:my-${organizationId}-${workspaceId}-${userId}`;
  return await setCache({ key: key, data: data });
};

const clearMyTaskServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const key = `tasks:all:my-${organizationId}-${workspaceId}-${userId}`;
  return await delCache(key);
};

const getAllMyAssignedTaskServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
}) => {
  const key = `tasks:all:my:assigned-${organizationId}-${workspaceId}-${userId}-${projectId}`;
  return await getCache(key);
};

const setAllMyAssignedTaskServiceCache = async ({
  organizationId,
  data,
  workspaceId,
  userId,
  projectId,
}) => {
  const key = `tasks:all:my:assigned-${organizationId}-${workspaceId}-${userId}-${projectId}`;
  return await setCache({ key: key, data: data });
};

const clearAllMyAssignedTaskServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
}) => {
  const key = `tasks:all:my:assigned-${organizationId}-${workspaceId}-${userId}-${projectId}`;
  return await delCache(key);
};

const getTaskByIdServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  taskId,
}) => {
  const key = `tasks:id-${organizationId}-${workspaceId}-${userId}-${projectId}-${taskId}`;
  return await getCache(key);
};

const setTaskByIdServiceCache = async ({
  organizationId,
  data,
  workspaceId,
  userId,
  projectId,
  taskId,
}) => {
  const key = `tasks:id-${organizationId}-${workspaceId}-${userId}-${projectId}-${taskId}`;
  return await setCache({ key: key, data: data });
};

const clearTaskByIdServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  taskId,
}) => {
  const key = `tasks:id-${organizationId}-${workspaceId}-${userId}-${projectId}-${taskId}`;
  return await delCache(key);
};

const getAllAssignedTaskToDeveloperServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  developerId,
}) => {
  const key = `tasks:developer-${organizationId}-${workspaceId}-${userId}-${projectId}-${developerId}`;
  return await getCache(key);
};

const setAllAssignedTaskToDeveloperServiceCache = async ({
  organizationId,
  data,
  workspaceId,
  userId,
  projectId,
  developerId,
}) => {
  const key = `tasks:developer-${organizationId}-${workspaceId}-${userId}-${projectId}-${developerId}`;
  return await setCache({ key: key, data: data });
};

const clearAllAssignedTaskToDeveloperServiceCache = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  developerId,
}) => {
  const key = `tasks:developer-${organizationId}-${workspaceId}-${userId}-${projectId}-${developerId}`;
  return await delCache(key);
};

module.exports = {
  getAllAssignedTaskToDeveloperServiceCache,
  setAllAssignedTaskToDeveloperServiceCache,
  clearAllAssignedTaskToDeveloperServiceCache,
  getTaskByIdServiceCache,
  setTaskByIdServiceCache,
  clearTaskByIdServiceCache,
  getAllMyAssignedTaskServiceCache,
  setAllMyAssignedTaskServiceCache,
  clearAllMyAssignedTaskServiceCache,
  getAllTaskByManagerCache,
  setAllTaskByManagerCache,
  clearAllTaskByManagerCache,
  getMyTaskServiceCache,
  setMyTaskServiceCache,
  clearMyTaskServiceCache,
};
