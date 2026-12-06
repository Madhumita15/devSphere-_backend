const mongoose = require("mongoose");
const httpStatusCode = require("../utils/httpStatusCode");
const {
  clearAllWorkspaceMembers,
  clearWorkspaceMemberById,
  getAllWorkspaceMembers,
  setAllWorkspaceMembers,
  getWorkspaceMemberById,
  setWorkspaceMemberById,
} = require("./workspaceMemberCache.service");
const Workspace = require("../models/workspace.model");
const WorkspaceMember = require("../models/workspaceMember.model");
const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");

const createWorkspaceMemberService = async ({
  workspaceId,
  userId,
  assignedBy,
  role,
  organizationId,
  membershipRole,
}) => {
  const organization = await Organization.findOne({
    _id: organizationId,
    status: "active",
  });

  if (!organization) {
    const error = new Error("organization is inactive");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const workspace = await Workspace.findOne({
    _id: workspaceId,
    organizationId: organizationId,
    status: "active",
  });

  if (!workspace) {
    const error = new Error(
      "Workspace is not this organization or workspace is inactive",
    );
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  const organizationMember = await OrganizationMember.findOne({
    status: "active",
    userId: userId,
    organizationId: organizationId,
  });

  if (!organizationMember) {
    const error = new Error(
      "This member is not an active member of this organization",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const existingWorkspaceMember = await WorkspaceMember.findOne({
    userId: userId,
    workspaceId: workspaceId,
  });

  if (existingWorkspaceMember) {
    const error = new Error("Member already exist inside workspace");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const newWorkspaceMember = await WorkspaceMember.create({
    organizationId,
    workspaceId,
    assignedBy,
    userId,
    role,
  });

  try {
    await Promise.all([
      clearAllWorkspaceMembers({ organizationId, workspaceId, membershipRole }),
      clearWorkspaceMemberById({
        organizationId,
        workspaceId,
        workspaceMemberId: newWorkspaceMember._id,
        membershipRole,
      }),
    ]);
  } catch (error) {
    console.log(error);
  }

  return newWorkspaceMember;
};

const getWorkspaceAllMembersService = async ({
  organizationId,
  workspaceId,
  membershipRole,
}) => {
  const getAllWorkspaceCache = await getAllWorkspaceMembers({
    organizationId,
    workspaceId,
    membershipRole,
  });
  if (getAllWorkspaceCache) {
    return { data: getAllWorkspaceCache, source: "redis" };
  }

  let filter = {
    organizationId: new mongoose.Types.ObjectId(organizationId),
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
  };
  if (
    membershipRole !== "organization-owner" &&
    membershipRole !== "organization-admin"
  ) {
    filter.status = "active";
  }

  const workspaceAllMembers = await WorkspaceMember.aggregate([
    {
      $match: filter,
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
        "user.password": 0,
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
        from: "organizations",
        localField: "organizationId",
        foreignField: "_id",
        as: "organization",
      },
    },
    {
      $unwind: "$organization",
    },
  ]);

  await setAllWorkspaceMembers({
    organizationId,
    workspaceId,
    data: workspaceAllMembers,
    membershipRole,
  });

  return { data: workspaceAllMembers, source: "mongoDB" };
};

const getWorkspaceMemberByIdService = async ({
  organizationId,
  workspaceId,
  workspaceMemberId,
  membershipRole,
}) => {
  console.log("workspaceMemberId", workspaceMemberId);
  const getWorkspaceMemberByIdCache = await getWorkspaceMemberById({
    organizationId,
    workspaceId,
    workspaceMemberId,
    membershipRole,
  });
  if (getWorkspaceMemberByIdCache) {
    return { data: getWorkspaceMemberByIdCache, source: "redis" };
  }
  let filter = {
    organizationId: new mongoose.Types.ObjectId(organizationId),
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
    _id: new mongoose.Types.ObjectId(workspaceMemberId),
  };
  if (
    membershipRole !== "organization-owner" &&
    membershipRole !== "organization-admin"
  ) {
    filter.status = "active";
  }

  const workspaceMember = await WorkspaceMember.aggregate([
    {
      $match: filter,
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
        "user.password": 0,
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
        from: "organizations",
        localField: "organizationId",
        foreignField: "_id",
        as: "organization",
      },
    },
    {
      $unwind: "$organization",
    },
  ]);
  if (!workspaceMember[0]) {
    const error = new Error("workspace member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  await setWorkspaceMemberById({
    organizationId,
    workspaceId,
    workspaceMemberId,
    data: workspaceMember[0],
    membershipRole,
  });
  return { data: workspaceMember[0], source: "mongoDB" };
};

const changeWorkspaceMemberStatusService = async ({
  organizationId,
  workspaceId,
  workspaceMemberId,
  status,
  membershipRole,
}) => {
  const workspaceMember = await WorkspaceMember.findOne({
    organizationId: organizationId,
    workspaceId: workspaceId,
    _id: workspaceMemberId,
  });

  if (!workspaceMember) {
    const error = new Error("Workspace member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  workspaceMember.status = status;
  const updatedWorkspaceMember = await workspaceMember.save();
  try {
    await Promise.all([
      clearAllWorkspaceMembers({ organizationId, workspaceId, membershipRole }),
      clearWorkspaceMemberById({
        organizationId,
        workspaceId,
        workspaceMemberId: updatedWorkspaceMember._id,
        membershipRole,
      }),
    ]);
  } catch (error) {
    console.log("error", error);
  }
  return updatedWorkspaceMember;
};

const changeWorkspaceMemberRoleService = async ({
  organizationId,
  workspaceId,
  workspaceMemberId,
  role,
  membershipRole,
}) => {
  const workspaceMember = await WorkspaceMember.findOne({
    organizationId: organizationId,
    workspaceId: workspaceId,
    _id: workspaceMemberId,
  });

  if (!workspaceMember) {
    const error = new Error("Workspace member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  workspaceMember.role = role;
  const updatedWorkspaceMember = await workspaceMember.save();
  try {
    await Promise.all([
      clearAllWorkspaceMembers({ organizationId, workspaceId, membershipRole }),
      clearWorkspaceMemberById({
        organizationId,
        workspaceId,
        workspaceMemberId: updatedWorkspaceMember._id,
        membershipRole,
      }),
    ]);
  } catch (error) {
    console.log(error);
  }
  return updatedWorkspaceMember;
};

const getMyWorkspaceService = async ({ organizationId, userId }) => {
  const workspaces = await WorkspaceMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        userId: new mongoose.Types.ObjectId(userId),
      },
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
      $unwind: "$workspace"
    }
  ]);
  return workspaces;
};

const getMyWorkspaceMembershipService = async ({
  organizationId,
  workspaceId,
  userId,
}) => {
  const workspace = await Workspace.findOne({
    organizationId,
    _id: workspaceId,
    status: "active",
  });

  if (!workspace) {
    const error = new Error("Workspace is inactive");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  const membership = await WorkspaceMember.findOne({
    organizationId,
    workspaceId,
    userId,
    status: "active",
  });

  if (!membership) {
    const error = new Error("Workspace access denied");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  return membership;
};

module.exports = {
  getWorkspaceAllMembersService,
  getWorkspaceMemberByIdService,
  createWorkspaceMemberService,
  changeWorkspaceMemberStatusService,
  changeWorkspaceMemberRoleService,
  getMyWorkspaceService,
  getMyWorkspaceMembershipService,
};
