const Bug = require("../models/bug.model");
const Task = require("../models/task.model");
const Project = require("../models/project.model");
const httpStatusCode = require("../utils/httpStatusCode");
const mongoose = require("mongoose");
const ProjectMember = require("../models/projectMember.model");

const createBugService = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  taskId,
  title,
  description,
  severity,
}) => {
  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    status: "active",
  });

  if (!project) {
    const error = new Error("Project is not found or inActive");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  const newBug = new Bug({
    organizationId,
    workspaceId,
    projectId,
    title,
    description,
    reportedBy: userId,
    taskId,
    severity,
  });
  const bug = await newBug.save();
  return bug;
};

const updateBugService = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  taskId,
  title,
  description,
  severity,
  bugId,
}) => {
  const bug = await Bug.findOne({
    organizationId,
    workspaceId,
    taskId,
    _id: bugId,
    projectId,
    reportedBy: userId,
  });

  if (!bug) {
    const error = new Error("Bug not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (title !== undefined) {
    bug.title = title;
  }

  if (description !== undefined) {
    bug.description = description;
  }

  if (severity !== undefined) {
    bug.severity = severity;
  }

  const updatedBug = await bug.save();
  return updatedBug;
};

const updateBugStatusService = async ({
  organizationId,
  workspaceId,
  userId,
  projectId,
  taskId,
  bugId,
  status,
}) => {
  const session = await mongoose.startSession();
  try {
    await session.startTransaction();
    const bug = await Bug.findOne({
      organizationId,
      workspaceId,
      taskId,
      _id: bugId,
      projectId,
    }).session(session);

    if (!bug) {
      const error = new Error("Bug not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    const task = await Task.findOne({
      organizationId,
      workspaceId,
      _id: taskId,
    }).session(session);

    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    if (status === "accepted") {
      const alreadyAcceptedBug = await Bug.findOne({
        organizationId,
        workspaceId,
        projectId,
        taskId,
        _id: { $ne: bugId },
        status: "accepted",
      }).session(session);

      if (alreadyAcceptedBug) {
        const error = new Error(
          "Another bug for this task has already been accepted. Resolve it first.",
        );

        error.statusCode = httpStatusCode.BAD_REQUEST;
        throw error;
      }
    }

    if (status && status === "accepted") {
      task.status = "changes-requested";
      await task.save({ session });
    }

    bug.status = status;
    bug.reviewedBy = userId;
    bug.reviewedAt = new Date();
    const updatedBug = await bug.save({ session });
    await session.commitTransaction();
    return updatedBug;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

const getAllBugsByTesterService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const testerProjects = await ProjectMember.find({
    organizationId: new mongoose.Types.ObjectId(organizationId),
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
    userId: new mongoose.Types.ObjectId(userId),
    role: "tester",
    status: "active",
  }).select("projectId");

  const projectIds = testerProjects.map((member) => member.projectId);

  if (!projectIds.length) {
    return [];
  }

  const bugs = await Bug.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        reportedBy: new mongoose.Types.ObjectId(userId),
        projectId: { $in: projectIds },
      },
    },
    {
      $lookup: {
        from: "tasks",
        localField: "taskId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              status: 1,
              priority: 1,
            },
          },
        ],
        as: "task",
      },
    },
    {
      $unwind: {
        path: "$task",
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
    {
      $sort: {
        createdAt: -1,
      },
    },
  ]);

  return bugs;
};

const getBugsByManagerAndTeamService = async ({
  organizationId,
  workspaceId,
}) => {
  const bugs = await Bug.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
      },
    },
    {
      $lookup: {
        from: "tasks",
        localField: "taskId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              status: 1,
              priority: 1,
            },
          },
        ],
        as: "task",
      },
    },
    {
      $unwind: {
        path: "$task",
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
    {
      $sort: {
        createdAt: -1,
      },
    },
  ]);

  return bugs;
};

module.exports = {
  createBugService,
  updateBugStatusService,
  updateBugService,
  getAllBugsByTesterService,
  getBugsByManagerAndTeamService,
};
