const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const workspaceMemberValidation = require("../validations/workspaceMember.validation");
const workspaceMemberController = require("../controller/workspaceMember.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const organizationMiddleware = require("../middleware/organization.middleware");



router.get(
  "/:organizationId/my-workspaces",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("developer", "tester", "team-lead", "project-manager"),
  asyncHandelere(workspaceMemberController.getMyWorkspaces),
);



router.get(
  "/:organizationId/workspaces/:workspaceId/my-membership",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("developer", "tester", "team-lead", "project-manager"),
  asyncHandelere(workspaceMemberController.getMyWorkspaceMembership),
);



router.post(
  "/:organizationId/workspaces/:workspaceId/members",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-admin", "organization-owner"),
  validation(workspaceMemberValidation.createMember),
  asyncHandelere(workspaceMemberController.createWorkspaceMember),
);


router.get(
  "/:organizationId/workspaces/:workspaceId/members",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(workspaceMemberController.getAllWorkspaceMembers),
);

router.get(
  "/:organizationId/workspaces/:workspaceId/members/:workspaceMemberId",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  asyncHandelere(workspaceMemberController.getWorkspaceMembersById),
);


router.patch(
  "/:organizationId/workspaces/:workspaceId/members/:workspaceMemberId/status",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-admin", "organization-owner"),
  validation(workspaceMemberValidation.changeStatus),
  asyncHandelere(workspaceMemberController.updateWorkspaceMemberStatus),
);


router.patch(
  "/:organizationId/workspaces/:workspaceId/members/:workspaceMemberId/role",
  authMiddleware.verifyToken,
  organizationMiddleware.verifyOrganizationMiddleware,
  organizationMiddleware.rolecheck("organization-admin", "organization-owner"),
  validation(workspaceMemberValidation.changeRole),
  asyncHandelere(workspaceMemberController.changeWorkspaceMemberRole),
);
module.exports = router;
