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
  projectRole,
  rejectionReason,
}) => {
  const session = await mongoose.startSession();
  console.log("rejectionReason from service", status)
  console.log("rejectionReason from service", rejectionReason)

  try {
    session.startTransaction();

    const bug = await Bug.findOne({
      organizationId,
      workspaceId,
      taskId,
      projectId,
      _id: bugId,
    }).session(session);

    if (!bug) {
      const error = new Error("Bug not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    const task = await Task.findOne({
      organizationId,
      workspaceId,
      projectId,
      _id: taskId,
    }).session(session);

    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    if (bug.status === status) {
      const error = new Error("Bug status already updated");
      error.statusCode = httpStatusCode.BAD_REQUEST;
      throw error;
    }

    if (projectRole === "team-lead") {
      if (bug.status !== "pending") {
        const error = new Error(
          "Only pending bugs can be reviewed by team lead",
        );
        error.statusCode = httpStatusCode.BAD_REQUEST;
        throw error;
      }

      if (!["accepted", "rejected"].includes(status)) {
        const error = new Error("Team lead can only accept or reject bugs");
        error.statusCode = httpStatusCode.FORBIDDEN;
        throw error;
      }
    } else if (projectRole === "tester") {
      if (bug.status !== "accepted") {
        const error = new Error("Only accepted bugs can be resolved");
        error.statusCode = httpStatusCode.BAD_REQUEST;
        throw error;
      }

      if (status !== "resolved") {
        const error = new Error("Tester can only resolve accepted bugs");
        error.statusCode = httpStatusCode.FORBIDDEN;
        throw error;
      }

      if (task.status !== "testing") {
        const error = new Error(
          "Task must be in testing status to resolve a bug",
        );
        error.statusCode = httpStatusCode.BAD_REQUEST;
        throw error;
      }
    } else {
      const error = new Error("You are not authorized to update bug status");
      error.statusCode = httpStatusCode.FORBIDDEN;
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

      task.status = "changes-requested";
      await task.save({ session });
    }

    if (status === "rejected" && !rejectionReason?.trim()) {
      const error = new Error("Rejection reason is required");
      error.statusCode = httpStatusCode.BAD_REQUEST;
      throw error;
    }

    bug.status = status;

    if (status === "rejected") {
      bug.rejectionReason = rejectionReason.trim();
    }

    if (projectRole === "team-lead") {
      bug.reviewedBy = userId;
      bug.reviewedAt = new Date();
    }

    const updatedBug = await bug.save({ session });

    await session.commitTransaction();

    return updatedBug;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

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
