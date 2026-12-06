const Workspace = require("../models/workspace.model");
const httpStatusCode = require("../utils/httpStatusCode");
const Organization = require("../models/organization.model");
const {
  clearAllWorkspace,
  clearWorkspaceById,
  getAllWorkspace,
  setAllWorkspace,
  getWorkspaceById,
  setWorkspaceById,
} = require("./workspaceCache.service");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary.config");

const createWorkspaceService = async ({
  name,
  description,
  organizationId,
  createdBy,
  file,
  membershipRole
}) => {
  const organization = await Organization.findOne({
    _id: organizationId,
    status: "active",
  });
  if (!organization) {
    const error = new Error("organization is inActive");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const workspace = await Workspace.findOne({
    name: name,
    organizationId: organizationId,
  });

  if (workspace) {
    const error = new Error("Workspace already created");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const newWorkspace = await Workspace.create({
    name: name,
    description: description,
    organizationId: organizationId,
    createdBy: createdBy,
    workspace_logo: file ? file.path : null,
    workspace_public_id: file ? file.filename : null,
  });

  try {
    await Promise.all([
      clearAllWorkspace({organizationId, membershipRole}),
      clearWorkspaceById({ organizationId, workspaceId: newWorkspace._id, membershipRole }),
    ]);
  } catch (error) {
    throw error;
  }
  return newWorkspace;
};

const getAllWorkspaceService = async ({
  organizationId,
  membershipRole,
}) => {
  const isAdmin = [
    "organization-owner",
    "organization-admin",
  ].includes(membershipRole);

  // 1. Check Redis
  const workspaceCache = await getAllWorkspace({
    organizationId,
    membershipRole,
  });

  if (workspaceCache) {
    return {
      data: workspaceCache,
      source: "redis",
    };
  }

  // 2. Build filter
  const filter = {
    organizationId: new mongoose.Types.ObjectId(organizationId),
  };

  if (!isAdmin) {
    filter.status = "active";
    filter.isArchived = false;
  }

  // 3. Fetch workspaces
  const workspaces = await Workspace.aggregate([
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
  ]);

  // 4. Cache results
  await setAllWorkspace({
    organizationId,
    membershipRole,
    data: workspaces,
  });

  return {
    data: workspaces,
    source: "mongoDB",
  };
};

const getWorkspaceByIdService = async ({
  organizationId,
  workspaceId,
  membershipRole,
}) => {
  const workspaceByIdCache = await getWorkspaceById({
    organizationId,
    workspaceId,
    membershipRole
  });
  if (workspaceByIdCache) {
    return { data: workspaceByIdCache, source: "redis" };
  }

  let filter = {
    organizationId: new mongoose.Types.ObjectId(organizationId),
    _id: new mongoose.Types.ObjectId(workspaceId)
  };

  if (
    membershipRole !== "organization-owner" &&
    membershipRole !== "organization-admin"
  ) {
    filter.status = "active";
    filter.isArchived = false;
  }

  const workspaceById = await Workspace.aggregate([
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
  ]);

  if (!workspaceById[0]) {
    const error = new Error("workspace not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  await setWorkspaceById({workspaceId, organizationId, membershipRole, data:workspaceById[0]})
  return { data: workspaceById[0], source: "mongoDB" };
};

const updateWorkspaceByIdService = async ({
  organizationId,
  workspaceId,
  name,
  description,
  file,
  membershipRole
}) => {
  const workspace = await Workspace.findById({
    _id: workspaceId,
    organizationId: organizationId,
  });
  if (!workspace) {
    const error = new Error("workspace not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  let oldLogo;

  if (name !== undefined) {
    workspace.name = name;
  }

  if (description !== undefined) {
    workspace.description = description;
  }

  if (file) {
    if (workspace.workspace_logo) {
      oldLogo = workspace.workspace_public_id;
    }
    workspace.workspace_logo = file.path;
    workspace.workspace_public_id = file.filename;
  }

  await workspace.save();
  if (oldLogo) {
    try {
      await cloudinary.uploader.destroy(oldLogo);
    } catch (error) {
      throw error;
    }
  }

  try {
    await Promise.all([
      clearAllWorkspace({organizationId, membershipRole}),
      clearWorkspaceById({ organizationId, workspaceId: workspaceId, membershipRole }),
    ]);
  } catch (error) {
    console.log(error)
  }
  return workspace;
};

const updateWorkspaceStatusService = async ({
  organizationId,
  workspaceId,
  status,
  membershipRole
}) => {
  const workspace = await Workspace.findById({
    _id: workspaceId,
    organizationId: organizationId,
  });
  if (!workspace) {
    const error = new Error("workspace not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  workspace.status = status;
  const updatedWorkspace = await workspace.save();
  try {
    await Promise.all([
      clearAllWorkspace({organizationId, membershipRole}),
      clearWorkspaceById({ organizationId, workspaceId: workspaceId, membershipRole }),
    ]);
  } catch (error) {
    throw error;
  }
  return updatedWorkspace;
};

const archivedWospaceService = async ({ organizationId, workspaceId, membershipRole }) => {
  const workspace = await Workspace.findById({
    _id: workspaceId,
    organizationId: organizationId,
  });
  if (!workspace) {
    const error = new Error("workspace not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (workspace.isArchived) {
    const error = new Error("workspace already archived");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  workspace.isArchived = true;
  await workspace.save();
  try {
    await Promise.all([
      clearAllWorkspace({organizationId, membershipRole}),
      clearWorkspaceById({ organizationId, workspaceId: workspaceId, membershipRole }),
    ]);
  } catch (error) {
    console.log(error)
  }
  return workspace;
};

module.exports = {
  createWorkspaceService,
  getAllWorkspaceService,
  getWorkspaceByIdService,
  updateWorkspaceByIdService,
  updateWorkspaceStatusService,
  archivedWospaceService,
};
