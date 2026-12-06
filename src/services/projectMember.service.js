const Project = require("../models/project.model");
const ProjectMember = require("../models/projectMember.model");
const httpStatusCode = require("../utils/httpStatusCode");
const WorkspaceMember = require("../models/workspaceMember.model");
const mongoose = require("mongoose");
const {
  clearAllProjectsMemberCache,
  getAllProjectsMembersCache,
  setAllProjectsMembersCache,
} = require("./projectMemberCache.service");

const createProjectMemberService = async ({
  role,
  organizationId,
  workspaceId,
  projectId,
  userId,
  assignedBy,
}) => {
  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    createdBy: assignedBy,
  });
  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (project.isArchived) {
    const error = new Error("Project is archived");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (project.status === "completed") {
    const error = new Error("Project is completed");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (project.status === "on-hold") {
    const error = new Error("Project is on hold");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (project.status === "cancelled") {
    const error = new Error("Project is cancelled");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  // 4. Check whether selected user belongs to this workspace
  const workspaceMember = await WorkspaceMember.findOne({
    organizationId,
    workspaceId,
    userId,
    status: "active",
  });

  if (!workspaceMember) {
    const error = new Error(
      "This user is not an active member of this workspace",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  // 5. Validate selected user's workspace role
  if (workspaceMember.role !== role) {
    const error = new Error(
      "Selected member does not have the required workspace role",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const existingProjectMember = await ProjectMember.findOne({
    organizationId,
    workspaceId,
    projectId,
    userId,
  });
  if (existingProjectMember) {
    const error = new Error("This member already exist in this project");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const existingTeamLeadMember = await ProjectMember.findOne({
    organizationId,
    workspaceId,
    projectId,
    status: "active",
    role: "team-lead",
  });

  if (role === "team-lead" && existingTeamLeadMember) {
    const error = new Error("Team-lead already exist in this project");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  const newProjectMember = new ProjectMember({
    organizationId,
    workspaceId,
    userId,
    role,
    projectId,
    assignedBy,
  });

  const projectMember = await newProjectMember.save();
  await clearAllProjectsMemberCache({
    organizationId,
    workspaceId,
    projectId,
    userId: assignedBy,
  });
  return projectMember;
};

const getAllProjectMembersService = async ({
  organizationId,
  workspaceId,
  projectId,
  assignedBy,
}) => {
  const getAllMemgers = await getAllProjectsMembersCache({
    organizationId,
    workspaceId,
    projectId,
    userId: assignedBy,
  });
  if (getAllMemgers) {
    return { data: getAllMemgers, source: "redis" };
  }
  const getAlProjectMember = await ProjectMember.aggregate([
    {
      $match: {
        projectId: new mongoose.Types.ObjectId(projectId),
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        assignedBy: new mongoose.Types.ObjectId(assignedBy),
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
      $expr: {
        $ne: ["$role", "project-manager"],
      },
    },
  },
    {
      $lookup: {
        from: "workspaces",
        localField: "workspaceId",
        foreignField: "_id",
        as: "workspace",
      },
    },
    {
      $unwind: "$workspace",
    },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: "$user",
    },
  ]);
  await setAllProjectsMembersCache({
    organizationId,
    workspaceId,
    projectId,
    userId: assignedBy,
    data: getAlProjectMember,
  });

  return { data: getAlProjectMember, source: "mongoDB" };
};

const changeProjectMemberStatus = async ({
  organizationId,
  workspaceId,
  projectId,
  projectMemberId,
  assignedBy,
  status,
}) => {
  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    createdBy: assignedBy,
  });

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (project.isArchived) {
    const error = new Error("Project is archived");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (project.status === "completed") {
    const error = new Error(
      "Project is completed, member status cannot change",
    );
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (project.status === "cancelled") {
    const error = new Error(
      "Project is cancelled, member status cannot change",
    );
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  const projectMember = await ProjectMember.findOne({
    organizationId,
    workspaceId,
    projectId,
    _id: projectMemberId,
    assignedBy: assignedBy,
  });
  if (!projectMember) {
    const error = new Error("Project member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  projectMember.status = status;
  const updatedProjectMember = await projectMember.save();

  await clearAllProjectsMemberCache({
    organizationId,
    workspaceId,
    projectId,
    userId: assignedBy,
  });

  return updatedProjectMember;
};




const getMyTeamsService = async ({
  organizationId,
  workspaceId,
  userId
}) => {
  const teams = await ProjectMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        userId: new mongoose.Types.ObjectId(userId),
        role: "team-lead",
        status: "active",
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
        localField: "userId",
        foreignField: "_id",
        as: "teamLead",
      },
    },
    {
      $unwind: "$teamLead",
    },
    {
      $lookup: {
        from: "users",
        localField: "project.createdBy",
        foreignField: "_id",
        as: "projectManager",
      },
    },
    {
      $unwind: {
        path: "$projectManager",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "projectmembers",
        let: {
          projectId: "$projectId",
          organizationId: "$organizationId",
          workspaceId: "$workspaceId",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$projectId", "$$projectId"] },
                  { $eq: ["$organizationId", "$$organizationId"] },
                  { $eq: ["$workspaceId", "$$workspaceId"] },
                ],
              },
              status: "active",
              role: {
                $nin: ["project-manager", "team-lead"],
              },
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              as: "user",
            },
          },
          {
            $unwind: "$user",
          },
          {
            $project: {
              _id: 1,
              role: 1,
              user: {
                _id: "$user._id",
                name: "$user.name",
                email: "$user.email",
                profile_image: "$user.profile_image",
              },
            },
          },
        ],
        as: "members",
      },
    },

    {
      $project: {
        _id: "$project._id",
        name: "$project.name",
        description: "$project.description",
        status: "$project.status",
        priority: "$project.priority",
        startDate: "$project.startDate",
        dueDate: "$project.dueDate",

        projectManager: {
          _id: "$projectManager._id",
          name: "$projectManager.name",
          profile_image: "$projectManager.profile_image",
        },

        teamLead: {
          _id: "$teamLead._id",
          name: "$teamLead.name",
          email: "$teamLead.email",
          profile_image: "$teamLead.profile_image",
        },

        totalMembers: {
          $size: "$members",
        },

        members: 1,
      },
    },
  ]);

  return teams;
};

const teamsWithDeveloperService = async ({
  userId,
  organizationId,
  workspaceId
}) => {
  const teams = await ProjectMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        userId: new mongoose.Types.ObjectId(userId),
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
        from: "projectmembers",
        let: {
          projectId: "$projectId",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$projectId", "$$projectId"] },
                  {
                    $eq: [
                      "$organizationId",
                      new mongoose.Types.ObjectId(organizationId),
                    ],
                  },
                  {
                    $eq: [
                      "$workspaceId",
                      new mongoose.Types.ObjectId(workspaceId),
                    ],
                  },
                  { $eq: ["$role", "developer"] },
                ],
              },
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              pipeline: [
                {
                  $project: {
                    name: 1,
                    email: 1,
                    profile_image: 1,
                  },
                },
              ],
              as: "user",
            },
          },
          {
            $unwind: "$user",
          },
          {
            $project: {
              _id: 1,
              userId: 1,
              role: 1,
              user: 1,
              status: 1
            },
          },
        ],
        as: "developers",
      },
    },

    {
      $project: {
        projectId: 1,
        project: 1,
        developers: 1,
      },
    },
  ]);

  return teams;
};



const MemberAssignedRoleProjectService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const projects = await ProjectMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        userId: new mongoose.Types.ObjectId(userId),
        role: {
          $in: ["developer", "tester"]
        },
        status: "active"
      }
    },

    {
      $lookup: {
        from: "projects",
        localField: "projectId",
        foreignField: "_id",
        as: "project"
      }
    },

    {
      $unwind: "$project"
    },
    {
      $lookup: {
        from: "projectmembers",
        let: {
          projectId: "$projectId"
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$projectId", "$$projectId"] },
                  {
                    $eq: [
                      "$organizationId",
                      new mongoose.Types.ObjectId(organizationId)
                    ]
                  },
                  {
                    $eq: [
                      "$workspaceId",
                      new mongoose.Types.ObjectId(workspaceId)
                    ]
                  },
                  { $eq: ["$status", "active"] }
                ]
              }
            }
          },

          {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              as: "user"
            }
          },

          {
            $unwind: "$user"
          },

          {
            $project: {
              _id: 1,
              userId: 1,
              role: 1,
              user: {
                _id: "$user._id",
                name: "$user.name",
                email: "$user.email",
                profile_image: "$user.profile_image"
              }
            }
          }
        ],
        as: "members"
      }
    },

    {
      $project: {
        _id: 1,
        projectId: 1,
        role: 1,
        project: 1,
        members: 1
      }
    }
  ]);

  return projects;
};

module.exports = {
  createProjectMemberService,
  getAllProjectMembersService,
  changeProjectMemberStatus,
  getMyTeamsService,
  teamsWithDeveloperService,
  MemberAssignedRoleProjectService
  
};
