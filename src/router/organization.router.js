const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const organizationValidation = require("../validations/organization.validation");
const organizationController = require("../controller/organization.controller");
const upload = require("../utils/cloudinary");
const httpStatusCode = require("../utils/httpStatusCode");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const organizationMiddleware = require('../middleware/organization.middleware')

const uploadMiddleware = (req, res, next) => {
  upload.single("organization_logo")(req, res, (err) => {
    if (err) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });

  
};

/**
 * @swagger
 * /api/v1/organizations:
 *   post:
 *     summary: create organization
 *     tags:
 *       - organization
 *     security:
 *       - AccessTokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: Madhumita Das
 *               description:
 *                 type: string
 *               organization_logo:
 *                 type: string
 *                 format: binary
 *                 description: optinal organization_logo
 *     responses:
 *       201:
 *         description: Organization created successfully!
 *       400:
 *         description: Validation error / Bad request
 *       500:
 *         description: Internal Server Error
 */

router.get(
  "/organizations",
  authMiddleware.verifyToken,
  asyncHandelere(organizationController.getOrganizationsByUserId),
);


router.post(
  "/organizations",
  authMiddleware.verifyToken,
  uploadMiddleware,
  validation(organizationValidation.createValidation),
  asyncHandelere(organizationController.createOrganization),
);


router.get(
  "/organizations/:organizationId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(organizationController.getOrganization),
);


router.patch(
  "/organizations/:organizationId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner"),
   uploadMiddleware,
  validation(organizationValidation.updateValidation),
  asyncHandelere(organizationController.updateOrganization),
);

router.patch(
  "/organizations/:organizationId/status",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner"),
  validation(organizationValidation.updateStatusValidation),
  asyncHandelere(organizationController.updateStatusOrganization),
);


router.patch(
  "/organizations/:organizationId/owner-transfer",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner"),
  asyncHandelere(organizationController.transferOrganizationOwner),
);


module.exports = router;
