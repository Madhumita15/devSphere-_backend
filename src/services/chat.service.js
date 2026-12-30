const OrganizationMessage = require("../models/OrganizationMessage.model");

const getOrganizationChatService = async (organizationId) => {
  const messages = await OrganizationMessage.find({
    organizationId: organizationId,
  }).populate("senderId", "name _id profile_image").sort({createdAt: -1});
  return messages;
};

module.exports = {getOrganizationChatService};
