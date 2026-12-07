const authMiddleware = require("../middleware/auth.middleware");
const workspaceMiddleware = require("../middleware/workspace.middleware");
const OrganizationMiddleware = require("../middleware/organization.middleware");
const express = require("express");
const router = express.Router();
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const dashboardController = require('../controller/dashboard.controller')


router.get("/:organizationId/workspaces/:workspaceId/developers/dashboard", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("developer"),
    asyncHandelere(dashboardController.getDeveloperDashboard)

)

router.get("/:organizationId/workspaces/:workspaceId/testers/dashboard", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("tester"),
    asyncHandelere(dashboardController.getTesterDashboard)

)


router.get("/:organizationId/workspaces/:workspaceId/team-lead/dashboard", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    asyncHandelere(dashboardController.getTeamLeadDashboard)

)


router.get("/:organizationId/workspaces/:workspaceId/project-manager/dashboard", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(dashboardController.getProjectManagerDashboard)

)



router.get("/:organizationId/organization-owner/dashboard", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    OrganizationMiddleware.rolecheck("organization-owner"),
    asyncHandelere(dashboardController.getOwnerDashboard)

)

router.get("/:organizationId/organization-admin/dashboard", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    OrganizationMiddleware.rolecheck("organization-admin"),
    asyncHandelere(dashboardController.getAdminDashboard)

)

module.exports = router