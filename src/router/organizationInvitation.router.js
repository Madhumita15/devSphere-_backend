const express = require("express");
const router = express.Router();
const organizationInvitationController = require("../controller/organizationInvitation.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const validation = require("../validations/index");
const invitationValidation = require("../validations/invitation.validation");
const organizationMiddleware = require("../middleware/organization.middleware");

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
  asyncHandelere(organizationInvitationController.getPendingInvitation),
);

router.get(
  "/invitations/verify/:token",
  asyncHandelere(
    organizationInvitationController.getOrganizationInvitationByToken,
  ),
);

router.post(
  "/invitations/:organizationId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  validation(invitationValidation.createInvitation),
  asyncHandelere(organizationInvitationController.sendInivationMail),
);

router.get(
  "/invitations/:organizationId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  asyncHandelere(organizationInvitationController.getAllInvitation),
);

router.patch(
  "/invitations/:organizationId/:invitationId/status",
  authMiddleware.verifyToken,
  validation(invitationValidation.updateStatus),
  asyncHandelere(organizationInvitationController.updateInvitationStatus),
);

router.patch(
  "/invitations/:organizationId/:invitationId/revoke",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  asyncHandelere(organizationInvitationController.revokInvitation),
);

router.patch(
  "/invitations/:organizationId/:invitationId/resend",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  asyncHandelere(
    organizationInvitationController.resendOrgainzationPendingInvitation,
  ),
);

module.exports = router;
