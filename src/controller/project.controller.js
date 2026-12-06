const {
  createProjectService,
  getMyProjectsService,
  getAllProjectsService,
  getProjectByIdService,
  updateProjectService,
  archiveProjectService,
  changeProjectStatusService,
  eligibleProjectsMembersService,
  getMyProjectTeamService,
} = require("../services/project.service");
const httpStatusCode = require("../utils/httpStatusCode");

class ProjectController {
  async createProject(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const createdBy = req.user._id;
    const { name, description, priority, startDate, endDate } = req.body;
    console.log("organization", organizationId, workspaceId, createdBy, name, description, priority, startDate, endDate )
    const project = await createProjectService({
      name,
      description,
      organizationId,
      workspaceId,
      createdBy,
      startDate,
      endDate,
      priority,
    });
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message: "Project created successfully!",
      data: project,
    });
  }

  async getMyProject(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const { data, source } = await getMyProjectsService({
      organizationId,
      workspaceId,
      userId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Projects gets successfully!",
      data: data,
      source: source,
    });
  }

  async getAllProjects(req, res) {
    const organizationId = req.organization._id;
    const { data, source } = await getAllProjectsService({ organizationId });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Projects gets successfully!",
      data: data,
      source: source,
    });
  }

  async getProjectById(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const { projectId } = req.params;
    const { data, source } = await getProjectByIdService({
      organizationId,
      workspaceId,
      projectId,
      userId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Prject gets successfully!",
      data: data,
      source: source,
    });
  }

  async updateProject(req, res) {
    const { projectId } = req.params;
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const { name, description, startDate, endDate, priority } = req.body;
    const project = await updateProjectService({
      name,
      description,
      startDate,
      endDate,
      priority,
      projectId,
      organizationId,
      workspaceId,
      userId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Prject updated successfully!",
      data: project,
    });
  }

  async archiveProject(req, res) {
    const { projectId } = req.params;
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const project = await archiveProjectService({
      organizationId,
      workspaceId,
      projectId,
      userId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Project archive successfully!",
      data: project,
    });
  }

  async changeProjectStatus(req, res) {
    const { projectId } = req.params;
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const { status } = req.body;
    const project = await changeProjectStatusService({
      organizationId,
      workspaceId,
      projectId,
      status,
      userId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Project status updated successfully!",
      data: project,
    });
  }


  async eligibleProjectMembers(req, res){
    const currentUserId = req.user._id
    const organizationId = req.organization._id
    const {projectId} = req.params
    const workspaceId = req.workspace._id
    console.log("hello")
    const members = await eligibleProjectsMembersService({workspaceId, organizationId, currentUserId, projectId})
     console.log("hello1")
    return res.status(httpStatusCode.OK).json({
        success: true,
        message: "Members gets successfully!",
        data: members
    })
  }

  async getMyProjectTeam(req, res){
    const organizationId =  req.organization._id
    const workspaceId = req.workspace._id
    const createdBy = req.user._id
    const projects = await getMyProjectTeamService({organizationId, workspaceId, createdBy})
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "My projects team get successfully!",
      data: projects
    })
  }
}

module.exports = new ProjectController();
