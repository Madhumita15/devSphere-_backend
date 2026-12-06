const { getCache, setCache, delCache } = require("../utils/redisCache");

const getAllWorkspaceMembers = async ({ organizationId, workspaceId, membershipRole }) => {
  const key = `workspace:all:members-${organizationId}-${workspaceId}-${membershipRole}`;
  return await getCache(key);
};

const setAllWorkspaceMembers = async ({
  organizationId,
  workspaceId,
  data,
  membershipRole
}) => {
  const key = `workspace:all:members-${organizationId}-${workspaceId}-${membershipRole}`;
  return await setCache({ key: key, data: data });
};

const clearAllWorkspaceMembers = async ({ organizationId, workspaceId, membershipRole }) => {
  const key = `workspace:all:members-${organizationId}-${workspaceId}-${membershipRole}`;
  return await delCache(key);
};

const getWorkspaceMemberById = async ({
  organizationId,
  workspaceId,
  workspaceMemberId,
  membershipRole
}) => {
  const key = `workspace:byid:memberid-${organizationId}-${workspaceId}-${workspaceMemberId}-${membershipRole}`;
  return await getCache(key);
};

const setWorkspaceMemberById = async ({
  organizationId,
  workspaceId,
  workspaceMemberId,
  data,
  membershipRole
}) => {
  const key = `workspace:byid:memberid-${organizationId}-${workspaceId}-${workspaceMemberId}-${membershipRole}`;
  return await setCache({ key: key, data: data });
};

const clearWorkspaceMemberById = async ({
  organizationId,
  workspaceId,
  workspaceMemberId,
  membershipRole
}) => {
  const key = `workspace:byid:memberid-${organizationId}-${workspaceId}-${workspaceMemberId}-${membershipRole}`;
  return await delCache(key);
};

module.exports = {
  getAllWorkspaceMembers,
  setAllWorkspaceMembers,
  clearAllWorkspaceMembers,
  getWorkspaceMemberById,
  setWorkspaceMemberById,
  clearWorkspaceMemberById,
};
