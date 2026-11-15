const express = require("express");
const router = express.Router();
const organizationInvitationController = require("../controller/organizationInvitation.controller");
const httpStatusCode = require("../utils/httpStatusCode");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");



/**
 * @swagger
 * /api/v1/invitations/my/pending:
 *   get:
 *     summary: Get my pending invitation 
 *     tags:
 *       - Organization Invitation
 *     security:
 *       - AccessTokenAuth: []
 *     responses:
 *       200:
 *         description:  all pending invitation fetch successfully!
 *       404:
 *         description: no pending invitation found
 *       500:
 *         description: Internal Server Error 
 */
router.get(
  "/invitations/my/pending",
  authMiddleware.verifyToken,
  asyncHandelere(organizationInvitationController.getPendingInitation),
);

module.exports = router;
