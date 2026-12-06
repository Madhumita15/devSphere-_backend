const Project = require("../models/project.model");
const httpStatusCode = require("../utils/httpStatusCode");
const ProjectMember = require("../models/projectMember.model");

class ProjectMiddleware {
  static async verifyProjectMiddleware(req, res, next) {
    try {
      const { projectId, organizationId, workspaceId } = req.params;

      const project = await Project.findOne({
        _id: projectId,
        workspaceId,
        organizationId
    });
      if (!project) {
        return res.status(httpStatusCode.NOT_FOUND).json({
          success: false,
          message: "Project is not found",
        });
      }
      const membership = await ProjectMember.findOne({
        projectId,
        userId: req.user._id,
        status: "active",
      });

      if (!membership) {
        return res.status(httpStatusCode.FORBIDDEN).json({
          success: false,
          message: "You are not an active member of this project",
        });
      }


      req.project = project;
      req.projectMember = membership;

      next();
    } catch (error) {
      throw error;
    }
  }

  static projectRolecheck(...roles) {
    return (req, res, next) => {
      if (!req.projectMember || !roles.includes(req.projectMember.role)) {
        return res.status(httpStatusCode.FORBIDDEN).json({
          success: false,
          message: "You don't have permission to perform this action",
        });
      }
      next();
    };
  }

  static allowTaskCreation(req, res, next) {
  const allowedStatuses = ["planning", "active"];

  if (!allowedStatuses.includes(req.project.status)) {
    return res.status(httpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Cannot create tasks in the current project status",
    });
  }

  next();
}
}

module.exports = ProjectMiddleware;
