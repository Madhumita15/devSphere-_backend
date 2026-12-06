const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const taskValidation = require("../validations/task.validation");
const TaskController = require("../controller/task.controller");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const workspaceMiddleware = require("../middleware/workspace.middleware");
const OrganizationMiddleware = require("../middleware/organization.middleware");
const ProjectMiddleware = require("../middleware/project.middleware")

router.get("/:organizationId/workspaces/:workspaceId/tasks/manager", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("project-manager"),
    asyncHandelere(TaskController.getAllTaskByManager)
)




router.get("/:organizationId/workspaces/:workspaceId/tasks/developers", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("developer"),
    asyncHandelere(TaskController.getMyTask)
)


router.get("/:organizationId/workspaces/:workspaceId/tasks/tester", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("tester"),
    asyncHandelere(TaskController.getTesterTask)
)



router.get("/:organizationId/workspaces/:workspaceId/tasks/in-review", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    asyncHandelere(TaskController.getInReview)
)


router.get("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/my/assigned", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead"),
    asyncHandelere(TaskController.getAllAssignedTask)
)




router.get("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead", "project-manager", "tester", "developer"),
    asyncHandelere(TaskController.getTaskById)
)


router.get("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/developers/:developerId", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead"),
    asyncHandelere(TaskController.getAlDeveloperTask)
)




router.post("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/developers/:developerId", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead"),
    ProjectMiddleware.allowTaskCreation,
    validation(taskValidation.createTaskValidation),
    asyncHandelere(TaskController.createTask)
)




router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/developers/:developerId", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead"),
    ProjectMiddleware.allowTaskCreation,
    validation(taskValidation.updateTaskValidation),
    asyncHandelere(TaskController.updateTaskById)
)

router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/developers/:developerId/status", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead", "developer", "project-manager"),
    validation(taskValidation.updateStatusValidation),
    asyncHandelere(TaskController.updateTaskStatus)
)


router.patch("/:organizationId/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/developers/:developerId/archive", 
    authMiddleware.verifyToken,
    OrganizationMiddleware.verifyOrganizationMiddleware,
    workspaceMiddleware.verifyWorkspaceMiddleware,
    workspaceMiddleware.workspaceRoleCheck("team-lead"),
    ProjectMiddleware.verifyProjectMiddleware,
    ProjectMiddleware.projectRolecheck("team-lead"),
    ProjectMiddleware.allowTaskCreation,
    asyncHandelere(TaskController.archiveTask)
)





module.exports = router