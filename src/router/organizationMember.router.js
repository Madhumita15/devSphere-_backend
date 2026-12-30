const express = require("express");
const router = express.Router();
const organizationMemberController = require("../controller/organizationMember.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const validation = require("../validations/index");
const organizationMemberValidation = require("../validations/organizationMember.validation");
const organizationMiddleware = require("../middleware/organization.middleware");

/**
 * @swagger
 * /api/v1/organizations/{organizationId}/membership:
 *   get:
 *     summary: Get logged-in user's organization membership
 *     tags:
 *       - Organization Membership
 *     security:
 *       - AccessTokenAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization member gets successfully!
 *       403:
 *         description: you are not a member of this organization
 *       500:
 *         description: Internal Server Error
 */
router.get(
  "/:organizationId/membership",
  authMiddleware.verifyToken,
  asyncHandelere(organizationMemberController.getOrganizationMember),
);

router.get(
  "/:organizationId/members",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  asyncHandelere(organizationMemberController.getOrganizationAllMembers),
);

router.get(
  "/:organizationId/all-members",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(organizationMemberController.organizationAllMembers),
);

router.get(
  "/:organizationId/:memberId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  asyncHandelere(organizationMemberController.getOrganizationMemberById),
);

router.patch(
  "/:organizationId/:memberId/change-role",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  validation(organizationMemberValidation.changeRole),
  asyncHandelere(organizationMemberController.changeOrganizationMemberRole),
);

router.patch(
  "/:organizationId/:memberId/status",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  validation(organizationMemberValidation.changeStatus),
  asyncHandelere(organizationMemberController.changeOrganizationMemberStatus),
);
module.exports = router;
