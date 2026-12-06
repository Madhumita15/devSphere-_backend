const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const projectValidation = require("../validations/project.validation");
const projectController = require("../controller/project.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const workspaceMiddleware = require("../middleware/workspace.middleware");
const OrganizationMiddleware = require("../middleware/organization.middleware");


router.get("/:organizationId/projects", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    OrganizationMiddleware.rolecheck("organization-owner", "organization-admin"),
    asyncHandelere(projectController.getAllProjects)
)


router.post("/:organizationId/workspaces/:workspaceId/projects", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    validation(projectValidation.createProjectValidation),
    asyncHandelere(projectController.createProject)
)

router.get("/:organizationId/workspaces/:workspaceId/projects", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(projectController.getMyProject)
)


router.get("/:organizationId/workspaces/:workspaceId/projects/teams", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(projectController.getMyProjectTeam)
)



router.get("/:organizationId/workspaces/:workspaceId/projects/:projectId", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    asyncHandelere(projectController.getProjectById)
)


router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    validation(projectValidation.updateProjectValidation),
    asyncHandelere(projectController.updateProject)
)


router.get("/:organizationId/workspaces/:workspaceId/projects/:projectId/eligible-members", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(projectController.eligibleProjectMembers)
)





router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/archive", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(projectController.archiveProject)
)


router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/status", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    validation(projectValidation.updateStatusValidation),
    asyncHandelere(projectController.changeProjectStatus)
)

module.exports = router