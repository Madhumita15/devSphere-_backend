const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const projecMemberValidation = require("../validations/projectMember.validation");
const projectMemberController = require("../controller/projectMember.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const workspaceMiddleware = require("../middleware/workspace.middleware");
const OrganizationMiddleware = require("../middleware/organization.middleware");



router.get("/:organizationId/workspaces/:workspaceId/my-teams", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    asyncHandelere(projectMemberController.getMyTeams)

)


router.get("/:organizationId/workspaces/:workspaceId/teams-developer", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    asyncHandelere(projectMemberController.teamsWithDeveloper)

)

router.get("/:organizationId/workspaces/:workspaceId/my-projects", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("developer", "tester"),
    asyncHandelere(projectMemberController.MemberAssignedRoleProject)

)


router.post("/:organizationId/workspaces/:workspaceId/projects/:projectId/members", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    validation(projecMemberValidation.createProjectMember),
    asyncHandelere(projectMemberController.createProjectMember)

)


router.get("/:organizationId/workspaces/:workspaceId/projects/:projectId/members", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(projectMemberController.getAllProjectMember)

)





router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/members/:projectMemberId/status", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    validation(projecMemberValidation.changeMemberStatus),
    asyncHandelere(projectMemberController.changeProjectMemberStatus)
)



module.exports = router