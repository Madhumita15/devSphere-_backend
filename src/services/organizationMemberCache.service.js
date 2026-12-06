const { getCache, setCache, delCache } = require("../utils/redisCache");

const getOrganizationMemberCache = async (organizationId) => {
  const key = `organization-member:all-${organizationId}`;
  return await getCache(key);
};

const setOrganizationMemberCache = async ({
  organizationMember,
  organizationId,
}) => {
  const key = `organization-member:all-${organizationId}`;
  return await setCache({ key: key, data: organizationMember });
};

const clearOrganizationMemberCache = async (organizationId) => {
  const key = `organization-member:all-${organizationId}`;
  return await delCache(key);
};

const getOrganizationMemberByIdCache = async ({ organizationId, userId }) => {
  const key = `organization-member:${organizationId}-${userId}`;
  return await getCache(key);
};

const setOrganizationMemberByIdCache = async ({
  organizationMember,
  organizationId,
  userId,
}) => {
  const key = `organization-member:${organizationId}-${userId}`;
  return await setCache({ key: key, data: organizationMember });
};

const clearOrganizationMemberByIdCache = async ({ organizationId, userId }) => {
  const key = `organization-member:${organizationId}-${userId}`;
  return await delCache(key);
};

const getOrganizationMemberIdCache = async ({ organizationId, memberId }) => {
  const key = `organization-member:${organizationId}-${memberId}`;
  return await getCache(key);
};

const setOrganizationMemberIdCache = async ({
  organizationMember,
  organizationId,
  memberId,
}) => {
  const key = `organization-member:${organizationId}-${memberId}`;
  return await setCache({ key: key, data: organizationMember });
};

const clearOrganizationMemberIdCache = async ({ organizationId, memberId }) => {
  const key = `organization-member:${organizationId}-${memberId}`;
  return await delCache(key);
};

module.exports = {
  getOrganizationMemberIdCache,
  setOrganizationMemberIdCache,
  clearOrganizationMemberIdCache,
  getOrganizationMemberCache,
  setOrganizationMemberCache,
  clearOrganizationMemberCache,
  getOrganizationMemberByIdCache,
  setOrganizationMemberByIdCache,
  clearOrganizationMemberByIdCache,
};
