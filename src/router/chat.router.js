const express = require("express");
const router = express.Router();
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const organizationMiddleware = require("../middleware/organization.middleware");
const chatController = require("../controller/chat.controller");

router.get(
  "/organizations/:organizationId/chats",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(chatController.getOrganizationChatController),
);

module.exports = router;
