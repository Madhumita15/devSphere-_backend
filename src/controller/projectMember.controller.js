const {
  createProjectMemberService,
  getAllProjectMembersService,
  changeProjectMemberStatus,
  getMyTeamsService,
  teamsWithDeveloperService,
  MemberAssignedRoleProjectService,
} = require("../services/projectMember.service");
const httpStatusCode = require("../utils/httpStatusCode");

class ProjectMemberController {
  async createProjectMember(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const assignedBy = req.user._id;
    const { projectId } = req.params;
    const { role, userId } = req.body;
    const projectMember = await createProjectMemberService({
      role,
      organizationId,
      workspaceId,
      projectId,
      userId,
      assignedBy,
    });
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message: "Project Member created successfully!",
      data: projectMember,
    });
  }

  async getAllProjectMember(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const assignedBy = req.user._id;
    const { projectId } = req.params;
    const { data, source } = await getAllProjectMembersService({
      organizationId,
      workspaceId,
      projectId,
      assignedBy,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Project Members get successfully!",
      data: data,
      source: source,
    });
  }

  async changeProjectMemberStatus(req, res){
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const assignedBy = req.user._id;
    const { projectId, projectMemberId } = req.params;
    const {status} = req.body
    const projectMember = await changeProjectMemberStatus({organizationId, workspaceId, projectId, projectMemberId, assignedBy, status})
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Project Members status change successfully!",
      data: projectMember
    });

  }


  async getMyTeams(req, res){
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const teams = await getMyTeamsService({organizationId, workspaceId, userId})
     return res.status(httpStatusCode.OK).json({
      success: true,
      message: "My Teams fetched successfully!",
      data: teams
    });



  }

  async teamsWithDeveloper(req, res){
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const teams = await teamsWithDeveloperService({organizationId, workspaceId, userId})
     return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Developers with project fetched successfully!",
      data: teams
    });

  }

  async MemberAssignedRoleProject(req, res){
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const projects = await MemberAssignedRoleProjectService({organizationId, workspaceId, userId})
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Projects fetched successfully!",
      data: projects
    });
  }
}

module.exports = new ProjectMemberController();
