const Workspace = require("../models/workspace.model");
const httpStatusCode = require("../utils/httpStatusCode");
const WorkspaceMember = require("../models/workspaceMember.model");

class WorkspaceMiddleware {
  static async verifyWorkspaceMiddleware(req, res, next) {
    const { workspaceId } = req.params;
    const organizationId = req.organization._id;
    const workspace = await Workspace.findOne({
      _id: workspaceId,
      organizationId: organizationId,
    });
    if (!workspace) {
      return res.status(httpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Workspace not avalialble",
      });
    }

    if (workspace.status === "inActive") {
      return res.status(httpStatusCode.FORBIDDEN).json({
        success: false,
        message: "Workspace is not active",
      });
    }

    const workspaceMember = await WorkspaceMember.findOne({
      organizationId,
      workspaceId,
      userId: req.user._id,
      status: "active",
    });

    if (!workspaceMember) {
      return res.status(httpStatusCode.FORBIDDEN).json({
        success: false,
        message: "You are not an active member of this workspace",
      });
    }

    req.workspace = workspace;
    req.workspaceMember = workspaceMember;
    next();
  }

  static workspaceRoleCheck(...roles){
    return async (req, res, next)=>{
        if(!req.workspaceMember || !roles.includes(req.workspaceMember.role)){
            return res.status(httpStatusCode.FORBIDDEN).json({
                success: false,
                message: "You don't have permission to perform this action"
            })

        }
        next()

    }

  }
}

module.exports = WorkspaceMiddleware;
