const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const bugValidation = require("../validations/bug.validation");
const bugController = require("../controller/bug.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const organizationMiddleware = require('../middleware/organization.middleware')
const projectMiddleware = require('../middleware/project.middleware');
const WorkspaceMiddleware = require("../middleware/workspace.middleware");




router.get("/:organizationId/workspaces/:workspaceId/bugs/tester",
    authMiddleware.verifyToken,
    organizationMiddleware.verifyOrganizationMiddleware,
    WorkspaceMiddleware.verifyWorkspaceMiddleware,
    WorkspaceMiddleware.workspaceRoleCheck("tester"),
    asyncHandelere(bugController.getAllBugsByTester)
)


router.get("/:organizationId/workspaces/:workspaceId/bugs/manager",
    authMiddleware.verifyToken,
    organizationMiddleware.verifyOrganizationMiddleware,
    WorkspaceMiddleware.verifyWorkspaceMiddleware,
    WorkspaceMiddleware.workspaceRoleCheck("team-lead", "project-manager"),
    asyncHandelere(bugController.getAllBugsByTeamLeadAndManager)
)


router.post("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/bugs",
    authMiddleware.verifyToken,
    organizationMiddleware.verifyOrganizationMiddleware,
    WorkspaceMiddleware.verifyWorkspaceMiddleware,
    projectMiddleware.verifyProjectMiddleware,
    projectMiddleware.projectRolecheck("tester"),
    validation(bugValidation.createValidation),
    asyncHandelere(bugController.createBug)
)


router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/bugs/:bugId",
    authMiddleware.verifyToken,
    organizationMiddleware.verifyOrganizationMiddleware,
    WorkspaceMiddleware.verifyWorkspaceMiddleware,
    projectMiddleware.verifyProjectMiddleware,
    projectMiddleware.projectRolecheck("tester"),
    validation(bugValidation.updateBugValidation),
    asyncHandelere(bugController.updateBug)
)



router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/bugs/:bugId/status",
    authMiddleware.verifyToken,
    organizationMiddleware.verifyOrganizationMiddleware,
    WorkspaceMiddleware.verifyWorkspaceMiddleware,
    projectMiddleware.verifyProjectMiddleware,
    projectMiddleware.projectRolecheck("team-lead", "tester"),
    validation(bugValidation.updateStatus),
    asyncHandelere(bugController.updateBugStatus)
)




module.exports = router