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



module.exports = router