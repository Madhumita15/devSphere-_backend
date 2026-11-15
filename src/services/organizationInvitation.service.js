const OrganizationInvitation = require("../models/organizationInvitation.model");
const httpStatusCode = require("../utils/httpStatusCode");
const {
  getInvitationPendingCache,
  setInvitationPendingCache,
} = require("./organizationInvitationCache.service");

const getPendingInvitationService = async (email) => {
  const findPendingInvitationCache = await getInvitationPendingCache(email);
  if (findPendingInvitationCache) {
    return { data: findPendingInvitationCache, source: "redis" };
  }
  const findPendingInvitation = await OrganizationInvitation.aggregate([
    {
      $match: {
        email: email,
        expiresAt: { $gt: new Date() },
        status: "pending",
      },
    },
    {
      $lookup: {
        from: "organizations",
        localField: "organizationId",
        foreignField: "_id",
        as: "organizations",
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "invitedBy",
        foreignField: "_id",
        as: "users",
      },
    },
  ]);

  if (findPendingInvitation.length === 0) {
    const error = new Error("No pending invitation from any organization");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  await setInvitationPendingCache({
    email: email,
    data: findPendingInvitation,
  });
  return { data: findPendingInvitation, source: "mongoDB" };
};

module.exports = { getPendingInvitationService };
