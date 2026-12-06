const mongoose = require("mongoose");
const Project = require("../models/project.model");
const ProjectMember = require("../models/projectMember.model");
const WorkspaceMember = require("../models/workspaceMember.model");
const {
  clearMyProjectsCache,
  clearAllProjectsCache,
  getMyProjectsCache,
  setMyProjectsCache,
  getAllProjectsCache,
  setAllProjectsCache,
  getMyProjectByIdCache,
  setMyProjectByIdCache,
  clearMyProjectByIdCache,
} = require("./projectCache.service");
const httpStatusCode = require("../utils/httpStatusCode");

const createProjectService = async ({
  name,
  description,
  organizationId,
  workspaceId,
  createdBy,
  startDate,
  endDate,
  priority,
}) => {
  const session = await mongoose.startSession();
  let newProject;
  try {
    await session.startTransaction();
    newProject = await Project.create(
      [
        {
          name: name,
          description: description,
          organizationId: organizationId,
          workspaceId: workspaceId,
          createdBy: createdBy,
          startDate: startDate,
          endDate: endDate,
          priority: priority,
        },
      ],
      { session },
    );
    console.log("new project", newProject);
    await ProjectMember.create(
      [
        {
          organizationId: organizationId,
          workspaceId: workspaceId,
          projectId: newProject[0]._id,
          role: "project-manager",
          assignedBy: createdBy,
          userId: createdBy,
        },
      ],
      { session },
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }

  try {
  await Promise.all([
     clearAllProjectsCache(organizationId),
     clearMyProjectsCache({ organizationId, workspaceId, userId:createdBy })
  ])
    
  } catch (error) {
    console.log("redis cahche invalidation failed", error);
  }
  return newProject;
};

const getMyProjectsService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const getProjects = await getMyProjectsCache({
    organizationId,
    workspaceId,
    userId,
  });
  if (getProjects) {
    return { data: getProjects, source: "redis" };
  }

  let filter = {
    organizationId: new mongoose.Types.ObjectId(organizationId),
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
    createdBy: new mongoose.Types.ObjectId(userId),
  };

  const projects = await Project.aggregate([
    {
      $match: filter,
    },
    {
      $lookup: {
        from: "organizations",
        localField: "organizationId",
        foreignField: "_id",
        as: "organization",
      },
    },
    {
      $unwind: "$organization",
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
  ]);

  await setMyProjectsCache({
    organizationId,
    workspaceId,
    userId,
    data: projects,
  });

  return { data: projects, source: "mongoDB" };
};

const getAllProjectsService = async ({ organizationId }) => {
  const getAllProject = await getAllProjectsCache(organizationId);
  if (getAllProject) {
    return { data: getAllProject, source: "redis" };
  }
  const projects = await Project.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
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
        localField: "createdBy",
        foreignField: "_id",
        as: "createdBy",
      },
    },
    {
      $unwind: "$createdBy",
    },
  ]);
  await setAllProjectsCache(organizationId);
  return { data: projects, source: "mongoDB" };
};

const getProjectByIdService = async ({
  organizationId,
  workspaceId,
  projectId,
  userId,
}) => {
  const getProjectById = await getMyProjectByIdCache({
    organizationId,
    workspaceId,
    projectId,
    userId,
  });
  if (getProjectById) {
    return { data: getProjectById, source: "redis" };
  }

  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    createdBy: userId,
  });
  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  await setMyProjectByIdCache({
    data: project,
    organizationId,
    workspaceId,
    projectId,
    userId,
  });
  return { data: project, source: "mongodb" };
};

const updateProjectService = async ({
  name,
  description,
  startDate,
  endDate,
  priority,
  projectId,
  organizationId,
  workspaceId,
  userId,
}) => {
  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    createdBy: userId,
  });

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (project.isArchived) {
    const error = new Error("Project is archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (project.status === "cancelled") {
    const error = new Error("Project is cancelled");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (project.status === "completed") {
    const error = new Error("Project is completed");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const finalStartDate = startDate ?? project.startDate;
  const finalEndDate = endDate ?? project.endDate;

  if (
    finalStartDate &&
    finalEndDate &&
    new Date(finalEndDate) <= new Date(finalStartDate)
  ) {
    const error = new Error("End date must be greater than start date");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (name !== undefined) {
    project.name = name;
  }

  if (description !== undefined) {
    project.description = description;
  }

  if (startDate !== undefined) {
    project.startDate = startDate;
  }

  if (endDate !== undefined) {
    project.endDate = endDate;
  }

  if (priority !== undefined) {
    project.priority = priority;
  }

  const updatedProject = await project.save();
  try {
    await Promise.all([
      await clearAllProjectsCache(organizationId),
      await clearMyProjectsCache({ organizationId, workspaceId, userId }),
      await clearMyProjectByIdCache({
        organizationId,
        workspaceId,
        userId,
        projectId: updatedProject._id,
      }),
    ]);
  } catch (error) {
    console.log("error from redis cache", error);
  }
  return updatedProject;
};

const archiveProjectService = async ({
  organizationId,
  workspaceId,
  projectId,
  userId,
}) => {
  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    createdBy: userId,
  });

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (project.isArchived) {
    const error = new Error("Project already archived");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  project.isArchived = true;
  const updatedProject = await project.save();
  try {
    await Promise.all([
      await clearAllProjectsCache(organizationId),
      await clearMyProjectsCache({ organizationId, workspaceId, userId }),
      await clearMyProjectByIdCache({
        organizationId,
        workspaceId,
        userId,
        projectId: updatedProject._id,
      }),
    ]);
  } catch (error) {
    console.log("error from redis cache", error);
  }
  return updatedProject;
};

const changeProjectStatusService = async ({
  organizationId,
  workspaceId,
  projectId,
  status,
  userId,
}) => {
  const project = await Project.findOne({
    organizationId,
    workspaceId,
    _id: projectId,
    createdBy: userId,
  });

  if (!project) {
    const error = new Error("Project not found or project is archived");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (project.isArchived) {
    const error = new Error("Project is archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (project.status === "cancelled") {
    const error = new Error("Project is cancelled");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (project.status === "completed") {
    const error = new Error("Project is completed");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  project.status = status;
  const updatedProject = await project.save();
  try {
    await Promise.all([
      await clearAllProjectsCache(organizationId),
      await clearMyProjectsCache({ organizationId, workspaceId, userId }),
      await clearMyProjectByIdCache({
        organizationId,
        workspaceId,
        userId,
        projectId: updatedProject._id,
      }),
    ]);
  } catch (error) {
    console.log("error from redis cache", error);
  }
  return updatedProject;
};

const eligibleProjectsMembersService = async ({
  workspaceId,
  projectId,
  organizationId,
  currentUserId,
}) => {
  const project = await Project.aggregate([
    {
      $match: {
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        _id: new mongoose.Types.ObjectId(projectId),
        organizationId: new mongoose.Types.ObjectId(organizationId),
      },
    },
    {
      $lookup: {
        from: WorkspaceMember.collection.name,
        let: {
          workspaceId: "$workspaceId",
          organizationId: "$organizationId",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$workspaceId", "$$workspaceId"] },
                  { $eq: ["$organizationId", "$$organizationId"] },
                ],
              },
              status: "active",
              role: {
                $ne: "project-manager",
              },
              userId: {
                $ne: new mongoose.Types.ObjectId(currentUserId),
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
              userId: 1,
              role: 1,
              status: 1,
              user: {
                _id: "$user._id",
                name: "$user.name",
                email: "$user.email",
                profile_image: "$user.profile_image",
              },
            },
          },
        ],
        as: "workspaceMembers",
      },
    },
    {
      $project: {
        workspaceMembers: 1,
      },
    },
  ]);

  if (!project[0]) {
    const error = new Error("Project not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  return project[0].workspaceMembers;
};

const getMyProjectTeamService = async ({
  organizationId,
  workspaceId,
  createdBy,
}) => {
  const teams = await Project.aggregate([
    // 1. Get projects created by this Project Manager
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
        createdBy: new mongoose.Types.ObjectId(createdBy),
      },
    },

    // 2. Get Project Manager details
    {
      $lookup: {
        from: "users",
        localField: "createdBy",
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

    // 3. Get only active project members
    {
      $lookup: {
        from: "projectmembers",
        let: { projectId: "$_id" },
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
                ],
              },
              status: "active",
              role: { $ne: "project-manager" },
            },
          },
        ],
        as: "members",
      },
    },

    // 4. Get user information for active members
    {
      $lookup: {
        from: "users",
        localField: "members.userId",
        foreignField: "_id",
        as: "users",
      },
    },

    // 5. Attach user information to each member
    {
      $addFields: {
        members: {
          $map: {
            input: "$members",
            as: "member",
            in: {
              $mergeObjects: [
                "$$member",
                {
                  user: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$users",
                          as: "user",
                          cond: {
                            $eq: ["$$user._id", "$$member.userId"],
                          },
                        },
                      },
                      0,
                    ],
                  },
                },
              ],
            },
          },
        },
      },
    },

    // 6. Find active Team Lead
    {
      $addFields: {
        teamLead: {
          $arrayElemAt: [
            {
              $filter: {
                input: "$members",
                as: "member",
                cond: {
                  $eq: ["$$member.role", "team-lead"],
                },
              },
            },
            0,
          ],
        },
      },
    },

    // 7. Prepare final response
    {
      $project: {
        _id: 1,
        name: 1,
        status: 1,
        priority: 1,
        startDate: 1,
        dueDate: 1,

        projectManager: {
          _id: "$projectManager._id",
          name: "$projectManager.name",
          profile_image: "$projectManager.profile_image",
        },

        teamLead: {
          $cond: [
            { $ifNull: ["$teamLead.user._id", false] },
            {
              _id: "$teamLead.user._id",
              name: "$teamLead.user.name",
              profile_image: "$teamLead.user.profile_image",
            },
            null,
          ],
        },

        totalMembers: {
          $size: "$members",
        },

        members: {
          $map: {
            input: "$members",
            as: "member",
            in: {
              _id: "$$member._id",
              role: "$$member.role",
              user: {
                _id: "$$member.user._id",
                name: "$$member.user.name",
                email: "$$member.user.email",
                profile_image: "$$member.user.profile_image",
              },
            },
          },
        },
      },
    },
  ]);

  return teams;
};





module.exports = {
  changeProjectStatusService,
  archiveProjectService,
  createProjectService,
  getAllProjectsService,
  getProjectByIdService,
  updateProjectService,
  archiveProjectService,
  eligibleProjectsMembersService,
  getMyProjectsService,
  getMyProjectTeamService,
};
