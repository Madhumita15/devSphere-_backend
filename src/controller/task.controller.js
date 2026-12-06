const {
  createTaskService,
  updateTaskService,
  getAllMyAssignedTaskService,
  getMyTaskService,
  updateTaskStatusService,
  archiveTaskService,
  taskByIdService,
  getAllAssignedTaskToDeveloperService,
  getAllTaskByManagerService,
  getInReviewTaskService,
  getTesterAssignedTaskService,
} = require("../services/task.service");
const httpStatusCode = require("../utils/httpStatusCode");

class TaskController {
  async createTask(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const projectId = req.project._id;
    const {developerId} = req.params
    const { description,  priority, startDate, dueDate, title } =
      req.body;
    const task = await createTaskService({
      description,
      projectId,
      organizationId,
      workspaceId,
      developerId,
      userId,
      priority,
      startDate,
      dueDate,
      title,
    });
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message: "Task created successfully!",
      data: task,
    });
  }

  async getTaskById(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const projectId = req.project._id;
    const { taskId } = req.params;
    const membershipRole = req.projectMember.role;
    const { data, source } = await taskByIdService({
      projectId: projectId,
      organizationId: organizationId,
      workspaceId:workspaceId,
      taskId:taskId,
      userId:userId,
      membershipRole:membershipRole,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Task get successfully!",
      data: data,
      source: source,
    });
  }

  async updateTaskById(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const projectId = req.project._id;
    const { taskId, developerId } = req.params;
    const { title, description, startDate, dueDate, priority } = req.body;
    const task = await updateTaskService({
      description,
      projectId,
      organizationId,
      workspaceId,
      userId,
      taskId,
      priority,
      startDate,
      dueDate,
      title,
      developerId
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Task updated successfully!",
      data: task,
    });
  }

  async getAllAssignedTask(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const projectId = req.project._id;
    const userId = req.user._id;
    const { data, source } = await getAllMyAssignedTaskService({
      projectId,
      organizationId,
      workspaceId,
      userId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "task get successfully!",
      data: data,
      source: source,
    });
  }

  async getMyTask(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const { data, source } = await getMyTaskService({
      organizationId,
      workspaceId,
      userId
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "My Task get successfully!",
      data: data,
      source: source
    });
  }

  async updateTaskStatus(req, res) {
    const { status } = req.body;
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const projectId = req.project._id;
    const { taskId, developerId } = req.params;
    const userId = req.user._id
    const memberRole = req.projectMember.role;
    const projectStatus = req.project.status
    const task = await updateTaskStatusService({
      organizationId,
      userId,
      workspaceId,
      projectId,
      taskId,
      status,
      memberRole,
      developerId,
      projectStatus
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Task updated status successfully!",
      data: task
    });
  }

  async  archiveTask(req, res){
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const projectId = req.project._id;
    const userId = req.user._id
    const { taskId, developerId } = req.params;
    const task = await archiveTaskService({organizationId,
    projectId,
    workspaceId,
    taskId,
    developerId,
    userId})
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Task archived successfully!",
      data: task,
    });

  }

  async getAllTaskByManager(req, res) {
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const { data, source } = await getAllTaskByManagerService({
      organizationId,
      workspaceId
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Task gets successfully!",
      data: data,
      source: source,
    });
  }

  async getAlDeveloperTask(req, res){
    const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const projectId = req.project._id;
    const { developerId } = req.params;
    const userId = req.user._id
    const {data, source} = await getAllAssignedTaskToDeveloperService({organizationId, workspaceId, projectId, developerId, userId})
    console.log("tasksdfsgdfg", data)
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "All developer tasks gets successfully!",
      data: data,
      source: source,
    });
  }


  
async getInReview(req, res){
  const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const tasks = await getInReviewTaskService({organizationId,workspaceId, userId})
     return res.status(httpStatusCode.OK).json({
      success: true,
      message: "All in review tasks gets successfully!",
      data: tasks
    });


  
}


async getTesterTask(req, res){
  const organizationId = req.organization._id;
    const workspaceId = req.workspace._id;
    const userId = req.user._id;
    const tasks = await getTesterAssignedTaskService({organizationId,workspaceId, userId})
     return res.status(httpStatusCode.OK).json({
      success: true,
      message: "All tasks gets successfully!",
      data: tasks
    });

}
}



module.exports = new TaskController();
