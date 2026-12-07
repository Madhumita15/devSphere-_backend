const Task = require("../models/task.model");
const ProjectMember = require("../models/projectMember.model");
const httpStatusCode = require("../utils/httpStatusCode");
const mongoose = require("mongoose");
const Project = require('../models/project.model')
const {
  getTaskByIdServiceCache,
  setTaskByIdServiceCache,
  getAllMyAssignedTaskServiceCache,
  setAllMyAssignedTaskServiceCache,
  getAllTaskByManagerCache,
  setAllTaskByManagerCache,
  clearAllMyAssignedTaskServiceCache,
  clearTaskByIdServiceCache,
  clearAllTaskByManagerCache,
  setAllAssignedTaskToDeveloperServiceCache,
  clearAllAssignedTaskToDeveloperServiceCache,
  getAllAssignedTaskToDeveloperServiceCache,
} = require("./taskCache.service");

const createTaskService = async ({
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
}) => {
  const project = await Project.findOne({
    _id: projectId,
    organizationId: organizationId,
    workspaceId,
    
  })
  if(["planning", "cancelled", "on-hold", "completed"].includes(project.status)){
    const error = new Error("project status is not an active stage");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;

  }

  if(project.isArchived){
    const error = new Error("prject is archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;

  }
  const projectMember = await ProjectMember.findOne({
    projectId,
    organizationId,
    workspaceId,
    userId: developerId,
  });
  if (!projectMember) {
    const error = new Error("Member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (projectMember.status !== "active") {
    const error = new Error(
      "This member is not a active member in this project",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (projectMember.role !== "developer") {
    const error = new Error("Only project developers can be assigned task");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  

  if (
    startDate &&
    dueDate &&
    new Date(dueDate).getTime() < new Date(startDate).getTime()
  ) {
    const error = new Error(
      "Due date must be greater than or equal to start date",
    );

    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const newTask = new Task({
    organizationId,
    workspaceId,
    projectId,
    priority,
    title,
    description,
    startDate,
    dueDate,
    assignedTo: developerId,
    assignedBy: userId,
  });

  const task = await newTask.save();
  try {
    await Promise.all([
      clearAllMyAssignedTaskServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
      }),
      clearAllTaskByManagerCache({ organizationId, workspaceId }),
      clearAllAssignedTaskToDeveloperServiceCache({
        organizationId,
        workspaceId,
        userId,
        developerId: developerId,
        projectId,
      }),
    ]);
  } catch (error) {
    console.log("error from redis", error);
  }
  return task;
};

const taskByIdService = async ({
  projectId,
  organizationId,
  workspaceId,
  taskId,
  userId,
  membershipRole,
}) => {
  console.log(
    "evryting",
    projectId,
    organizationId,
    workspaceId,
    taskId,
    userId,
  );

  const taskByIdCache = await getTaskByIdServiceCache({
    projectId,
    organizationId,
    workspaceId,
    userId,
    taskId,
  });

  if (taskByIdCache) {
    return { data: taskByIdCache, source: "redis" };
  }
  const task = await Task.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        projectId: new mongoose.Types.ObjectId(projectId),
        _id: new mongoose.Types.ObjectId(taskId),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        as: "project",
      },
    },
    {
      $unwind: "$project",
    },
  ]);

  if (!task[0]) {
    const error = new Error("Task not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (
    task[0].assignedBy.toString() !== userId.toString() &&
    task[0].assignedTo.toString() !== userId.toString() &&
    membershipRole !== "project-manager"
  ) {
    const error = new Error("You are not authorized to get this task");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  await setTaskByIdServiceCache({
    projectId,
    organizationId,
    workspaceId,
    userId,
    taskId,
    data: task[0],
  });
  return { data: task[0], source: "mongoDB" };
};

const updateTaskService = async ({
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
  developerId,
}) => {
  const project = await Project.findOne({
    _id: projectId,
    organizationId: organizationId,
    workspaceId,
    
  })
  if(["planning", "cancelled", "on-hold", "completed"].includes(project.status)){
    const error = new Error("project status is not an active stage");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;

  }
   if(project.isArchived){
    const error = new Error("prject is archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;

  }
  const task = await Task.findOne({
    organizationId,
    workspaceId,
    projectId,
    _id: taskId,
    assignedBy: userId,
    assignedTo: developerId,
  });

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (task.isArchived) {
    const error = new Error("Task is archived");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  const finalStartDate = startDate ?? task.startDate;
  const finalDueDate = dueDate ?? task.dueDate;
  if (
    finalStartDate &&
    finalDueDate &&
    new Date(finalDueDate).getTime() < new Date(finalStartDate).getTime()
  ) {
    const error = new Error(
      "Due date must be greater than or equal to start date",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (title !== undefined) {
    task.title = title;
  }

  if (description !== undefined) {
    task.description = description;
  }

  if (priority !== undefined) {
    task.priority = priority;
  }
  if (startDate !== undefined) {
    task.startDate = startDate;
  }

  if (dueDate !== undefined) {
    task.dueDate = dueDate;
  }

  const updatedTask = await task.save();
  try {
    await Promise.all([
      clearAllMyAssignedTaskServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
      }),
      clearTaskByIdServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
        taskId,
      }),
      clearAllTaskByManagerCache({ organizationId, workspaceId }),
      clearAllAssignedTaskToDeveloperServiceCache({
        organizationId,
        workspaceId,
        userId,
        developerId: developerId,
        projectId,
      }),
    ]);
  } catch (error) {
    console.log("error from redis", error);
  }
  return updatedTask;
};

const getAllMyAssignedTaskService = async ({
  projectId,
  organizationId,
  workspaceId,
  userId,
}) => {
  const getTaskCache = await getAllMyAssignedTaskServiceCache({
    projectId,
    organizationId,
    workspaceId,
    userId,
  });
  if (getTaskCache) {
    return { data: getTaskCache, source: "redis" };
  }
  const tasks = await Task.aggregate([
    {
      $match: {
        projectId: new mongoose.Types.ObjectId(projectId),
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        assignedBy: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        as: "project",
      },
    },
    {
      $unwind: "$project",
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        as: "assignedTo",
      },
    },
    {
      $unwind: "$assignedTo",
    },
    {
      $project: {
        title: 1,
        description: 1,
        priority: 1,
        status: 1,
        progress: 1,
        startDate: 1,
        dueDate: 1,
        createdAt: 1,

        assignedBy: 1,

        "assignedTo._id": 1,
        "assignedTo.name": 1,
        "assignedTo.email": 1,
        "assignedTo.profile_image": 1,

        "project._id": 1,
        "project.name": 1,
      },
    },
  ]);
  await setAllMyAssignedTaskServiceCache({
    projectId,
    organizationId,
    workspaceId,
    userId,
    data: tasks,
  });

  return { data: tasks, source: "mongoDB" };
};

const getAllAssignedTaskToDeveloperService = async ({
  organizationId,
  workspaceId,
  projectId,
  developerId,
  userId,
}) => {
  const taskCache = await getAllAssignedTaskToDeveloperServiceCache({
    organizationId,
    workspaceId,
    projectId,
    developerId,
    userId,
  });
  console.log("taskcahce", taskCache);
  if (taskCache) {
    return { data: taskCache, source: "redis" };
  }

  const tasks = await Task.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        projectId: new mongoose.Types.ObjectId(projectId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        assignedTo: new mongoose.Types.ObjectId(developerId),
        assignedBy: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              name: 1,
              email: 1,
              profile_image: 1,
              email: 1,
            },
          },
        ],
        as: "developer",
      },
    },
    {
      $unwind: "$developer",
    },
  ]);

  console.log("data from service1", tasks);
  await setAllAssignedTaskToDeveloperServiceCache({
    organizationId,
    workspaceId,
    projectId,
    developerId,
    userId,
    data: tasks,
  });
  console.log("data from service", tasks);

  return { data: tasks, source: "mongoDB" };
};

const getMyTaskService = async ({ organizationId, workspaceId, userId }) => {
  
  const tasks = await Task.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        assignedTo: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        as: "project",
      },
    },
    {
      $unwind: "$project",
    },
    {
      $match: {
        "project.status": "active",
        "project.isArchived": false,
      },
    },
  ]);
  

  return { data: tasks, source: "mongoDB" };
};

const updateTaskStatusService = async ({
  organizationId,
  userId,
  workspaceId,
  projectId,
  taskId,
  status,
  memberRole,
  projectStatus,
  developerId,
}) => {
  const taskStatusPermissions = {
    developer: ["in-progress", "in-review"],
    "team-lead": [
      "todo",
      "changes-requested",
      "testing",
      "completed",
      "on-hold",
    ],
    "project-manager": [
      "todo",
      "changes-requested",
      "testing",
      "completed",
      "on-hold",
    ],
  };

  const task = await Task.findOne({
    organizationId,
    workspaceId,
    projectId,
    _id: taskId,
    assignedTo: developerId,
  });
  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (task.isArchived) {
    const error = new Error("Task is archived");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }
  if (
    task.assignedBy.toString() !== userId.toString() &&
    task.assignedTo.toString() !== userId.toString() &&
    memberRole !== "project-manager"
  ) {
    const error = new Error("You cannot update this task status");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }
  const project = await Project.findOne({
    _id: projectId,
    organizationId: organizationId,
    workspaceId,
    
  })
  if(["planning", "cancelled", "on-hold", "completed"].includes(project.status)){
    const error = new Error("project status is not an active stage");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;

  }

  if(project.isArchived){
    const error = new Error("prject is archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;

  }
  const allowedStatuses = taskStatusPermissions[memberRole];

  if (!allowedStatuses?.includes(status)) {
    const error = new Error("You are not allowed to update this task status");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }
  console.log("status", task.status)
   console.log("status1", status)

  task.status = status;
  const updatedTask = await task.save();
  try {
    await Promise.all([
      clearAllMyAssignedTaskServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
      }),
      clearTaskByIdServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
        taskId,
      }),
      clearAllTaskByManagerCache({ organizationId, workspaceId }),
      clearAllAssignedTaskToDeveloperServiceCache({
        organizationId,
        workspaceId,
        projectId,
        developerId,
        userId,
      }),
    ]);
  } catch (error) {
    console.log("error from redis", error);
  }
  return updatedTask;
};

const archiveTaskService = async ({
  organizationId,
  projectId,
  workspaceId,
  taskId,
  userId,
  developerId,
}) => {
  const task = await Task.findOne({
    organizationId,
    workspaceId,
    projectId,
    _id: taskId,
    assignedBy: userId,
    assignedTo: developerId,
  });
  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (task.isArchived) {
    const error = new Error("Task is already archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  task.isArchived = true;
  const updateTask = await task.save();
  try {
    await Promise.all([
      clearAllMyAssignedTaskServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
      }),
      clearTaskByIdServiceCache({
        organizationId,
        workspaceId,
        userId,
        projectId,
        taskId,
      }),
      clearAllTaskByManagerCache({ organizationId, workspaceId }),
      clearAllAssignedTaskToDeveloperServiceCache({
        organizationId,
        workspaceId,
        userId,
        developerId,
        projectId,
      }),
    ]);
  } catch (error) {
    console.log("error from redis", error);
  }
  return updateTask;
};

const getAllTaskByManagerService = async ({ organizationId, workspaceId }) => {
  const getTaskCache = await getAllTaskByManagerCache({
    organizationId,
    workspaceId,
  });
  if (getTaskCache) {
    return { data: getTaskCache, source: "redis" };
  }
  const tasks = await Task.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              name: 1,
              email: 1,
              profile_image: 1,
              _id: 1,
            },
          },
        ],
        as: "user",
      },
    },
    {
      $unwind: {
        path: "$user",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              name: 1,
              description: 1,
              status: 1,
              isArcived: 1,
              priority: 1,
              startDate: 1,
              endDate: 1,
            },
          },
        ],
        as: "project",
      },
    },
    {
      $unwind: {
        path: "$project",
        preserveNullAndEmptyArrays: true,
      },
    },
  ]);

  await setAllTaskByManagerCache({ data: tasks, organizationId, workspaceId });

  return { data: tasks, source: "mongoDB" };
};



const getInReviewTaskService = async({organizationId, workspaceId, userId})=>{
  const task = await Task.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
         workspaceId: new mongoose.Types.ObjectId(workspaceId),
          assignedBy: new mongoose.Types.ObjectId(userId),
          status: "in-review",
          isArchived: false

      }
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              profile_image: 1,
              name: 1,
              email: 1
            }
          }
        ],
        as: "assignedTo"
      }
    },
    {
      $unwind: {
        path: "$assignedTo",
        preserveNullAndEmptyArrays: true


      }
    },
    {
 
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        pipeline: [
          {
            $project:{
              name: 1,
              description: 1,
              _id: 1,
              status: 1,

            }

          }
        ],
        as: "project"
      }
    },
    {
      $unwind: {
        path: "$project",
        preserveNullAndEmptyArrays: true


      }
    },
  ])
  return task

}




const getTesterAssignedTaskService = async ({
  organizationId,
  workspaceId,
  userId
}) => {
  const testerProjects = await ProjectMember.find({
    organizationId: new mongoose.Types.ObjectId(organizationId),
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
    userId: new mongoose.Types.ObjectId(userId),
    role: "tester",
    status: "active",
  }).select("projectId");

  const projectIds = testerProjects.map(
    (member) => member.projectId
  );

  if (!projectIds.length) {
    return [];
  }

  const tasks = await Task.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        projectId: { $in: projectIds },
        status: "testing",
        isArchived: false,
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        as: "project",
      },
    },
    {
      $unwind: "$project",
    },
    {
      $sort: {
        updatedAt: -1,
      },
    },
  ]);

  return tasks;
};



module.exports = {
  getInReviewTaskService,
  createTaskService,
  updateTaskService,
  taskByIdService,
  getAllMyAssignedTaskService,
  getMyTaskService,
  updateTaskStatusService,
  archiveTaskService,
  getAllTaskByManagerService,
  getAllAssignedTaskToDeveloperService,
  getTesterAssignedTaskService
};
