const express = require("express");
const router = express.Router();
const organizationMemberController = require("../controller/organizationMember.controller");
const httpStatusCode = require("../utils/httpStatusCode");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");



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
  "/organizations/:organizationId/membership",
  authMiddleware.verifyToken,
  asyncHandelere(organizationMemberController.getOrganizationMember),
);

module.exports = router;
