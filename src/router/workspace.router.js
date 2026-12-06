const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const workspaceValidation = require("../validations/workspace.validation");
const workspaceController = require("../controller/workspace.controller");
const httpStatusCode = require("../utils/httpStatusCode");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../utils/cloudinary");
const organizationMiddleware = require("../middleware/organization.middleware");

const uploadMiddleware = (req, res, next) => {
  upload.single("workspace_logo")(req, res, (err) => {
    if (err) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
};



router.post(
  "/:organizationId/workspaces",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  uploadMiddleware,
  validation(workspaceValidation.createWorkspaceValidation),
  asyncHandelere(workspaceController.createWorkspace),
);


router.get(
  "/:organizationId/workspaces",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(workspaceController.getAllWorkspace),
);

router.get(
  "/:organizationId/workspaces/:workspaceId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(workspaceController.getWorkspaceById),
);


router.patch(
  "/:organizationId/workspaces/:workspaceId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  uploadMiddleware,
  validation(workspaceValidation.updateWorkspaceValidation),
  asyncHandelere(workspaceController.updateWorkspace),
);


router.patch(
  "/:organizationId/workspaces/:workspaceId/status",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  validation(workspaceValidation.updateStatusValidation),
  asyncHandelere(workspaceController.updateWorkspaceStatusById),
);


router.patch(
  "/:organizationId/workspaces/:workspaceId/archive",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-owner", "organization-admin"),
  asyncHandelere(workspaceController.archiveWorkspace),
);
module.exports = router;
