const Project = require("../models/project.model");
const ProjectMember = require("../models/projectMember.model");
const Task = require("../models/task.model");
const mongoose = require("mongoose");
const Bug = require("../models/bug.model");
const OrganizationMember = require("../models/organizationMember.model");
const Organization = require("../models/organization.model");
const OrganizationInvitation = require("../models/organizationInvitation.model");
const Workspace = require("../models/workspace.model");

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
        isArchived: false,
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

  const projectIds = testerProjects.map((member) => member.projectId);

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
                  $cond: [{ $eq: ["$status", "testing"] }, 1, 0],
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
                  $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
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
      totalTestingTasks: taskData[0]?.stats[0]?.totalTestingTasks || 0,

      pendingTestingTasks: taskData[0]?.stats[0]?.pendingTestingTasks || 0,

      totalBugs: bugData[0]?.stats[0]?.totalBugs || 0,

      pendingBugs: bugData[0]?.stats[0]?.pendingBugs || 0,
    },

    recentTasks: taskData[0]?.recentTasks || [],
    recentBugs: bugData[0]?.recentBugs || [],
  };
};

const teamLeadDashboardService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const orgId = new mongoose.Types.ObjectId(organizationId);
  const workId = new mongoose.Types.ObjectId(workspaceId);
  const teamLeadId = new mongoose.Types.ObjectId(userId);

  const projects = await ProjectMember.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        userId: teamLeadId,
        role: "team-lead",
        status: "active",
      },
    },
    {
      $facet: {
        statistics: [
          {
            $count: "totalProjects",
          },
        ],

        projectIds: [
          {
            $project: {
              _id: 0,
              projectId: 1,
            },
          },
        ],

        recentProjects: [
          {
            $sort: {
              createdAt: -1,
            },
          },
          {
            $limit: 5,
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
            $replaceRoot: {
              newRoot: "$project",
            },
          },
        ],
      },
    },
  ]);

  const projectData = projects[0];

  const projectIds =
    projectData?.projectIds.map((item) => item.projectId) ?? [];

  const totalProjects = projectData?.statistics[0]?.totalProjects ?? 0;

  const recentProjects = projectData?.recentProjects ?? [];

  const tasks = await Task.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        projectId: {
          $in: projectIds,
        },
      },
    },
    {
      $facet: {
        statistics: [
          {
            $group: {
              _id: null,

              totalTasks: {
                $sum: 1,
              },

              totalCompletedTasks: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "completed"],
                    },
                    1,
                    0,
                  ],
                },
              },

              totalInReviewTasks: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "in-review"],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],

        recentInReviewTasks: [
          {
            $match: {
              status: "in-review",
            },
          },
          {
            $sort: {
              updatedAt: -1,
            },
          },
          {
            $limit: 5,
          },
          {
            $lookup: {
              from: "users",
              localField: "assignedTo",
              foreignField: "_id",
              as: "developer",
            },
          },
          {
            $unwind: {
              path: "$developer",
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
              updatedAt: 1,
              assignedTo: 1,
              developer: {
                _id: "$developer._id",
                name: "$developer.name",
                email: "$developer.email",
              },
            },
          },
        ],

        recentTasks: [
          {
            $sort: {
              updatedAt: -1,
            },
          },
          {
            $limit: 5,
          },
          {
            $lookup: {
              from: "users",
              localField: "assignedTo",
              foreignField: "_id",
              as: "developer",
            },
          },
          {
            $unwind: {
              path: "$developer",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              title: 1,
              status: 1,
              priority: 1,
              dueDate: 1,
              updatedAt: 1,
              assignedTo: 1,
              developer: {
                _id: "$developer._id",
                name: "$developer.name",
                email: "$developer.email",
              },
            },
          },
        ],
      },
    },
  ]);

  const taskData = tasks[0];

  const taskStatistics = taskData?.statistics[0] ?? {
    totalTasks: 0,
    totalCompletedTasks: 0,
    totalInReviewTasks: 0,
  };

  const bugs = await Bug.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        projectId: {
          $in: projectIds,
        },
      },
    },
    {
      $facet: {
        statistics: [
          {
            $group: {
              _id: null,

              totalBugs: {
                $sum: 1,
              },

              totalPendingBugs: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "pending"],
                    },
                    1,
                    0,
                  ],
                },
              },

              totalAcceptedBugs: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "accepted"],
                    },
                    1,
                    0,
                  ],
                },
              },

              totalResolvedBugs: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "resolved"],
                    },
                    1,
                    0,
                  ],
                },
              },

              totalRejectedBugs: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "rejected"],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],

        pendingRecentBugs: [
          {
            $match: {
              status: "pending",
            },
          },
          {
            $sort: {
              createdAt: -1,
            },
          },
          {
            $limit: 5,
          },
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
            $project: {
              title: 1,
              description: 1,
              severity: 1,
              status: 1,
              createdAt: 1,
              reviewComment: 1,
              task: {
                _id: "$task._id",
                title: "$task.title",
                status: "$task.status",
                priority: "$task.priority",
              },
            },
          },
        ],

        recentBugs: [
          {
            $sort: {
              createdAt: -1,
            },
          },
          {
            $limit: 5,
          },
          {
            $project: {
              title: 1,
              severity: 1,
              status: 1,
              createdAt: 1,
            },
          },
        ],
      },
    },
  ]);

  const bugData = bugs[0];

  const bugStatistics = bugData?.statistics[0] ?? {
    totalBugs: 0,
    totalPendingBugs: 0,
    totalAcceptedBugs: 0,
    totalResolvedBugs: 0,
    totalRejectedBugs: 0,
  };

  return {
    stats: {
      totalProjects,

      totalTasks: taskStatistics.totalTasks,
      totalCompletedTasks: taskStatistics.totalCompletedTasks,
      totalInReviewTasks: taskStatistics.totalInReviewTasks,

      totalBugs: bugStatistics.totalBugs,
      totalPendingBugs: bugStatistics.totalPendingBugs,
      totalAcceptedBugs: bugStatistics.totalAcceptedBugs,
      totalResolvedBugs: bugStatistics.totalResolvedBugs,
      totalRejectedBugs: bugStatistics.totalRejectedBugs,
    },

    recentProjects,

    recentTasks: taskData?.recentTasks ?? [],

    recentInReviewTasks: taskData?.recentInReviewTasks ?? [],

    pendingRecentBugs: bugData?.pendingRecentBugs ?? [],

    recentBugs: bugData?.recentBugs ?? [],
  };
};

const getProjectManagerDashboard = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const orgId = new mongoose.Types.ObjectId(organizationId);
  const workId = new mongoose.Types.ObjectId(workspaceId);
  const managerId = new mongoose.Types.ObjectId(userId);

  const projects = await Project.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        createdBy: managerId,
      },
    },
    {
      $facet: {
        statistics: [
          {
            $group: {
              _id: null,
              totalProjects: { $sum: 1 },
              totalActiveProject: {
                $sum: {
                  $cond: [{ $eq: ["$status", "active"] }, 1, 0],
                },
              },
            },
          },
        ],
        projectIds: [
          {
            $project: {
              _id: 1,
            },
          },
        ],
        recentProjects: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 1,
              name: 1,
              description: 1,
              status: 1,
              startDate: 1,
              endDate: 1,
              priority: 1,
            },
          },
        ],
      },
    },
  ]);

  const projectData = projects[0];

  const projectIds = projectData.projectIds.map((project) => project._id);

  const tasks = await Task.aggregate([
    {
      $match: {
        organizationId: orgId,
        workspaceId: workId,
        projectId: { $in: projectIds },
      },
    },
    {
      $facet: {
        statistics: [
          {
            $group: {
              _id: null,
              totalTasks: { $sum: 1 },
              completedTasks: {
                $sum: {
                  $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
                },
              },
              inProgressTasks: {
                $sum: {
                  $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0],
                },
              },
              pendingReviewTasks: {
                $sum: {
                  $cond: [{ $eq: ["$status", "in-review"] }, 1, 0],
                },
              },
            },
          },
        ],
        recentTasks: [
          {
            $sort: {
              updatedAt: -1,
            },
          },
          {
            $limit: 5,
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
                    name: 1,
                    email: 1,
                    profilePicture: 1,
                  },
                },
              ],
              as: "assignedTo",
            },
          },
          {
            $unwind: {
              path: "$assignedTo",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "assignedBy",
              foreignField: "_id",
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    name: 1,
                    email: 1,
                    profilePicture: 1,
                  },
                },
              ],
              as: "assignedBy",
            },
          },
          {
            $unwind: {
              path: "$assignedBy",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              _id: 1,
              title: 1,
              status: 1,
              priority: 1,
              dueDate: 1,
              updatedAt: 1,
              assignedTo: 1,
              assignedBy: 1,
              projectId: 1,
            },
          },
        ],
      },
    },
  ]);

  const taskData = tasks[0];

  return {
    statistics: {
      ...(projectData.statistics[0] || {
        totalProjects: 0,
        totalActiveProject: 0,
      }),
      ...(taskData.statistics[0] || {
        totalTasks: 0,
        completedTasks: 0,
        inProgressTasks: 0,
        pendingReviewTasks: 0,
      }),
    },
    recentProjects: projectData.recentProjects,
    recentTasks: taskData.recentTasks,
  };
};

const getOrganizationOwnerDashboard = async ({ organizationId, userId }) => {
  const orgId = new mongoose.Types.ObjectId(organizationId);
  const ownerId = new mongoose.Types.ObjectId(userId);

  const [workspaces, projects, members, invitations] = await Promise.all([
    Workspace.aggregate([
      {
        $match: {
          organizationId: orgId,
        },
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalWorkspace: { $sum: 1 },
              },
            },
          ],
          recentWorkspaces: [
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 5,
            },
            {
              $lookup: {
                from: "users",
                localField: "createdBy",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1,
                    },
                  },
                ],
                as: "creator",
              },
            },
            {
              $unwind: {
                path: "$creator",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 1,
                name: 1,
                description: 1,
                status: 1,
                workspace_log: 1,
                createdAt: 1,
                creator: 1,
              },
            },
          ],
        },
      },
    ]),

    Project.aggregate([
      {
        $match: {
          organizationId: orgId,
        },
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalProjects: { $sum: 1 },
              },
            },
          ],
          recentProjects: [
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 5,
            },
            {
              $lookup: {
                from: "users",
                localField: "createdBy",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1,
                    },
                  },
                ],
                as: "manager",
              },
            },
            {
              $unwind: {
                path: "$manager",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 1,
                name: 1,
                description: 1,
                status: 1,
                priority: 1,
                createdBy: 1,
                startDate: 1,
                endDate: 1,
                createdAt: 1,
                manager: 1,
              },
            },
          ],
        },
      },
    ]),

    OrganizationMember.aggregate([
      {
        $match: {
          organizationId: orgId,
          userId: { $ne: ownerId },
        },
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalMembers: { $sum: 1 },
                activeMembers: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "active"] }, 1, 0],
                  },
                },
                inactiveMembers: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "inactive"] }, 1, 0],
                  },
                },
              },
            },
          ],
          recentMembers: [
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 5,
            },
            {
              $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1,
                      profile_image: 1,
                    },
                  },
                ],
                as: "member",
              },
            },
            {
              $unwind: {
                path: "$member",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 1,
                userId: 1,
                role: 1,
                status: 1,
                createdAt: 1,
                member: 1,
              },
            },
          ],
        },
      },
    ]),

    OrganizationInvitation.aggregate([
      {
        $match: {
          organizationId: orgId,
        },
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalInvitations: { $sum: 1 },
                totalPendingInvitation: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
                  },
                },
                totalAcceptedInvitation: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "accepted"] }, 1, 0],
                  },
                },
                totalExpiredInvitation: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "expired"] }, 1, 0],
                  },
                },
              },
            },
          ],
          recentInvitations: [
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 5,
            },
            {
              $lookup: {
                from: "users",
                localField: "invitedBy",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1,
                    },
                  },
                ],
                as: "inviter",
              },
            },
            {
              $unwind: {
                path: "$inviter",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 1,
                email: 1,
                role: 1,
                status: 1,
                expiresAt: 1,
                createdAt: 1,
                inviter: 1,
              },
            },
          ],
        },
      },
    ]),
  ]);

  const workspaceData = workspaces[0] || {};
  const projectData = projects[0] || {};
  const memberData = members[0] || {};
  const invitationData = invitations[0] || {};

  return {
    statistics: {
      ...(workspaceData.statistics?.[0] || {
        totalWorkspace: 0,
      }),
      ...(projectData.statistics?.[0] || {
        totalProjects: 0,
      }),
      ...(memberData.statistics?.[0] || {
        totalMembers: 0,
        activeMembers: 0,
        inactiveMembers: 0,
      }),
      ...(invitationData.statistics?.[0] || {
        totalInvitations: 0,
        totalPendingInvitation: 0,
        totalAcceptedInvitation: 0,
        totalExpiredInvitation: 0,
      }),
    },

    recentWorkspaces: workspaceData.recentWorkspaces || [],
    recentProjects: projectData.recentProjects || [],
    recentMembers: memberData.recentMembers || [],
    recentInvitations: invitationData.recentInvitations || [],
  };
};





const getOrganizationAdminDashboard = async ({ organizationId, userId }) => {
  const orgId = new mongoose.Types.ObjectId(organizationId);
  const currentUserId = new mongoose.Types.ObjectId(userId);

  const [workspaces, projects, members, invitations] = await Promise.all([
    Workspace.aggregate([
      {
        $match: { organizationId: orgId }
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalWorkspace: { $sum: 1 }
              }
            }
          ],
          recentWorkspaces: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "users",
                localField: "createdBy",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1
                    }
                  }
                ],
                as: "creator"
              }
            },
            {
              $unwind: {
                path: "$creator",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $project: {
                _id: 1,
                name: 1,
                description: 1,
                status: 1,
                workspace_log: 1,
                createdAt: 1,
                creator: 1
              }
            }
          ]
        }
      }
    ]),

    Project.aggregate([
      {
        $match: { organizationId: orgId }
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalProjects: { $sum: 1 }
              }
            }
          ],
          recentProjects: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "users",
                localField: "createdBy",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1
                    }
                  }
                ],
                as: "manager"
              }
            },
            {
              $unwind: {
                path: "$manager",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $project: {
                _id: 1,
                name: 1,
                description: 1,
                status: 1,
                priority: 1,
                createdBy: 1,
                startDate: 1,
                endDate: 1,
                createdAt: 1,
                manager: 1
              }
            }
          ]
        }
      }
    ]),

    OrganizationMember.aggregate([
      {
        $match: {
          organizationId: orgId,
          userId: { $ne: currentUserId }
        }
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalMembers: { $sum: 1 },
                activeMembers: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "active"] }, 1, 0]
                  }
                },
                inactiveMembers: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "inactive"] }, 1, 0]
                  }
                }
              }
            }
          ],
          recentMembers: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1,
                      profile_image: 1
                    }
                  }
                ],
                as: "member"
              }
            },
            {
              $unwind: {
                path: "$member",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $project: {
                _id: 1,
                userId: 1,
                role: 1,
                status: 1,
                createdAt: 1,
                member: 1
              }
            }
          ]
        }
      }
    ]),

    OrganizationInvitation.aggregate([
      {
        $match: { organizationId: orgId }
      },
      {
        $facet: {
          statistics: [
            {
              $group: {
                _id: null,
                totalInvitations: { $sum: 1 },
                totalPendingInvitation: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, 1, 0]
                  }
                },
                totalAcceptedInvitation: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "accepted"] }, 1, 0]
                  }
                },
                totalExpiredInvitation: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "expired"] }, 1, 0]
                  }
                }
              }
            }
          ],
          recentInvitations: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "users",
                localField: "invitedBy",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      _id: 1,
                      name: 1,
                      email: 1
                    }
                  }
                ],
                as: "inviter"
              }
            },
            {
              $unwind: {
                path: "$inviter",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $project: {
                _id: 1,
                email: 1,
                role: 1,
                status: 1,
                expiresAt: 1,
                createdAt: 1,
                inviter: 1
              }
            }
          ]
        }
      }
    ])
  ]);

  const workspaceData = workspaces[0] || {};
  const projectData = projects[0] || {};
  const memberData = members[0] || {};
  const invitationData = invitations[0] || {};

  return {
    statistics: {
      ...(workspaceData.statistics?.[0] || {
        totalWorkspace: 0
      }),
      ...(projectData.statistics?.[0] || {
        totalProjects: 0
      }),
      ...(memberData.statistics?.[0] || {
        totalMembers: 0,
        activeMembers: 0,
        inactiveMembers: 0
      }),
      ...(invitationData.statistics?.[0] || {
        totalInvitations: 0,
        totalPendingInvitation: 0,
        totalAcceptedInvitation: 0,
        totalExpiredInvitation: 0
      })
    },

    recentWorkspaces: workspaceData.recentWorkspaces || [],
    recentProjects: projectData.recentProjects || [],
    recentMembers: memberData.recentMembers || [],
    recentInvitations: invitationData.recentInvitations || []
  };
};


module.exports = {
  developerDashboardService,
  testingDashboardService,
  teamLeadDashboardService,
  getProjectManagerDashboard,
  getOrganizationAdminDashboard,
  getOrganizationOwnerDashboard
};
