const Project = require("../models/project.model");
const ProjectMember = require("../models/projectMember.model");
const Task = require("../models/task.model");
const mongoose = require("mongoose");
const Bug = require('../models/bug.model')

const developerDashboardService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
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
        pipeline: [
          {
            $match: {
              status: "active",
              isArchived: false,
            },
          },
        ],
        as: "project",
      },
    },

    {
      $match: {
        "project.0": { $exists: true },
      },
    },
    {
      $facet: {
        statistics: [
          {
            $group: {
              _id: null,
              totalTasks: { $sum: 1 },
              totalTodoTasks: {
                $sum: {
                  $cond: [{ $eq: ["$status", "todo"] }, 1, 0],
                },
              },
              totalCompletedTask: {
                $sum: {
                  $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
                },
              },
              totalInProgressTask: {
                $sum: {
                  $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0],
                },
              },
              totalChangedRequestTask: {
                $sum: {
                  $cond: [{ $eq: ["$status", "changes-requested"] }, 1, 0],
                },
              },
            },
          },
        ],

        recentTasks: [
          {
            $sort: { createdAt: -1 },
          },
          {
            $limit: 5,
          },
        ],
      },
    },
  ]);

  const projects = await ProjectMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        userId: new mongoose.Types.ObjectId(userId),
        status: "active",
        isArchived:false
      },
    },
    {
      $group: {
        _id: null,
        totalProjects: { $sum: 1 },
      },
    },
  ]);

  return {
    statistics: tasks[0]?.statistics[0] || {
      totalTasks: 0,
      totalTodoTasks: 0,
      totalCompletedTasks: 0,
      totalInProgressTasks: 0,
      totalChangesRequestedTasks: 0,
    },
    recentTasks: tasks[0]?.recentTasks || [],
    totalProjects: projects[0]?.totalProjects || 0,
  };
};




const testingDashboardService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const orgId = new mongoose.Types.ObjectId(organizationId);
  const workId = new mongoose.Types.ObjectId(workspaceId);
  const testerId = new mongoose.Types.ObjectId(userId);
  const testerProjects = await ProjectMember.find({
    organizationId: orgId,
    workspaceId: workId,
    userId: testerId,
    role: "tester",
    status: "active",
  }).select("projectId");

  const projectIds = testerProjects.map(
    (member) => member.projectId
  );

  if (!projectIds.length) {
    return {
      stats: {
        totalTestingTasks: 0,
        pendingTestingTasks: 0,
        totalBugs: 0,
        pendingBugs: 0,
      },
      recentTasks: [],
      recentBugs: [],
    };
  }


  const taskData = await Task.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        projectId: { $in: projectIds },
        status: { $in: ["testing", "completed"] },
      },
    },
    {
      $facet: {
        stats: [
          {
            $group: {
              _id: null,
              totalTestingTasks: { $sum: 1 },
              pendingTestingTasks: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "testing"] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],

        recentTasks: [
          {
            $match: {
              status: "testing",
            },
          },
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: "projects",
              localField: "projectId",
              foreignField: "_id",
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
            $project: {
              title: 1,
              description: 1,
              status: 1,
              priority: 1,
              dueDate: 1,
              project: {
                _id: "$project._id",
                name: "$project.name",
              },
            },
          },
        ],
      },
    },
  ]);


  const bugData = await Bug.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        projectId: { $in: projectIds },
        reportedBy: testerId,
      },
    },
    {
      $facet: {
        stats: [
          {
            $group: {
              _id: null,
              totalBugs: { $sum: 1 },
              pendingBugs: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "pending"] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],

        recentBugs: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: "tasks",
              localField: "taskId",
              foreignField: "_id",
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
            $project: {
              title: 1,
              description: 1,
              severity: 1,
              status: 1,
              createdAt: 1,
              task: {
                _id: "$task._id",
                title: "$task.title",
                status: "$task.status",
              },
              project: {
                _id: "$project._id",
                name: "$project.name",
              },
            },
          },
        ],
      },
    },
  ]);

  return {
    stats: {
      totalTestingTasks:
        taskData[0]?.stats[0]?.totalTestingTasks || 0,

      pendingTestingTasks:
        taskData[0]?.stats[0]?.pendingTestingTasks || 0,

      totalBugs:
        bugData[0]?.stats[0]?.totalBugs || 0,

      pendingBugs:
        bugData[0]?.stats[0]?.pendingBugs || 0,
    },

    recentTasks: taskData[0]?.recentTasks || [],
    recentBugs: bugData[0]?.recentBugs || [],
  };
};


module.exports = { developerDashboardService, testingDashboardService };
