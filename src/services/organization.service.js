const Organization = require("../models/organization.model");
const {
  clearOrganizationCache,
  getOrganizationByIdCache,
  setOrganizationByIdCache,
  clearOrganizationByIdCache,
} = require("./organizationCache.service");
const OrganizationMember = require("../models/organizationMember.model");
const {
  clearOrganizationMemberCache,
  clearOrganizationMemberByIdCache,
  clearOrganizationMemberIdCache,
} = require("./organizationMemberCache.service");
const mongoose = require("mongoose");
const httpStatusCode = require("../utils/httpStatusCode");
const cloudinary = require("../config/cloudinary.config");

const createOrganizationService = async ({
  name,
  description,
  file,
  ownerId,
}) => {
  const session = await mongoose.startSession();
  let organization;
  let organizationMember;
  try {
    await session.startTransaction();

    const existingOrganization = await Organization.findOne({
      name: name,
      ownerId: ownerId,
    }).session(session);
    if (existingOrganization) {
      if (file) {
        await cloudinary.uploader.destroy(existingOrganization.logo_public_id);
      }
      const error = new Error("organization with this name already created");
      error.statusCode = httpStatusCode.BAD_REQUEST;
      throw error;
    }

    const newOrganization = new Organization({
      name: name,
      ownerId: ownerId,
      description: description,
      organization_logo: file ? file.path : null,
      logo_public_id: file ? file.filename : null,
    });

    organization = await newOrganization.save({ session });

    const newOrganizationMember = new OrganizationMember({
      userId: ownerId,
      organizationId: organization._id,
      role: "organization-owner",
    });

    organizationMember = await newOrganizationMember.save({ session });
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }

  try {
    await Promise.all([
      clearOrganizationMemberCache(organization._id),
      clearOrganizationMemberByIdCache({
        organizationId: organization._id,
        userId: organizationMember.userId,
      }),
      clearOrganizationCache(),
      clearOrganizationMemberIdCache({
        organizationId: organization._id,
        memberId: organizationMember._id,
      }),
    ]);
  } catch (error) {
    console.log(error);
  }

  return {
    organization,
    memberShipRole: organizationMember.role,
    memberShipId: organizationMember._id,
  };
};

const getOrganizationsDetailsService = async (organizationId) => {
  const organizationCache = await getOrganizationByIdCache(organizationId);
  if (organizationCache) {
    return { data: organizationCache, source: "redis" };
  }
  const organization = await Organization.findById(organizationId);
  if (!organization) {
    const error = new Error("organization not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  await setOrganizationByIdCache({
    organizationId: organizationId,
    data: organization,
  });
  return { data: organization, source: "mongoDB" };
};

const updateOrganizationService = async ({
  name,
  description,
  file,
  organizationId,
  userId,
}) => {
  console.log("name", name, description, file, organizationId, userId);
  const organization = await Organization.findOne({
    _id: organizationId,
    ownerId: userId,
  });

  if (!organization) {
    const error = new Error("organization not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (name !== undefined) {
    organization.name = name;
  }

  if (description !== undefined) {
    organization.description = description;
  }
  let oldLogoImage;
  if (file) {
    if (organization.organization_logo) {
      oldLogoImage = organization.logo_public_id;
    }

    organization.organization_logo = file.path;
    organization.logo_public_id = file.filename;
  }

  const updatedOrganization = await organization.save();
  console.log("update", updatedOrganization);
  if (oldLogoImage) {
    await cloudinary.uploader.destroy(oldLogoImage);
  }
  await clearOrganizationByIdCache(updatedOrganization._id);
  return updatedOrganization;
};

const changeOrganizationStatusService = async ({
  userId,
  status,
  organizationId,
}) => {
  const organization = await Organization.findOne({
    _id: organizationId,
    ownerId: userId,
  });

  if (!organization) {
    const error = new Error("organization not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  organization.status = status;
  const updatedOrganization = await organization.save();

  await clearOrganizationByIdCache(updatedOrganization._id);

  return updatedOrganization;
};

const transferOrganizationOwnerService = async ({
  organizationId,
  userId,
  transferId,
}) => {
  const session = await mongoose.startSession();
  let updatedOrganization;
  let prevMember;
  let newMember;
  try {
    await session.startTransaction();
    const organization = await Organization.findOne({
      _id: organizationId,
      ownerId: userId,
      status: "active",
    }).session(session);

    if (!organization) {
      const error = new Error("organization not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    if (organization.ownerId.toString() === transferId.toString()) {
      const error = new Error("You are already owner of this organization");
      error.statusCode = httpStatusCode.BAD_REQUEST;
      throw error;
    }
     newMember = await OrganizationMember.findOne({
      organizationId: organizationId,
      userId: transferId,
      status: "active",
    }).session(session);

    if (!newMember) {
      const error = new Error("Active organization membership not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

     prevMember = await OrganizationMember.findOne({
      organizationId: organizationId,
      userId: userId,
      status: "active",
    }).session(session);

    if (!prevMember) {
      const error = new Error("Previous owner membership not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }
    organization.ownerId = transferId;
    newMember.role = "organization-owner";
    prevMember.role = "organization-admin";
    await newMember.save({ session });
    await prevMember.save({ session });
    updatedOrganization = await organization.save({ session });
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
  try {
    await Promise.all([
      clearOrganizationByIdCache(updatedOrganization._id),
      clearOrganizationMemberByIdCache({
        organizationId: updatedOrganization._id,
        userId: userId,
      }),
      clearOrganizationMemberByIdCache({
        organizationId: updatedOrganization._id,
        userId: transferId,
      }),
      clearOrganizationMemberCache(updatedOrganization._id),
      clearOrganizationMemberIdCache({
        organizationId: updatedOrganization._id,
        memberId: prevMember._id,
      }),
      clearOrganizationMemberIdCache({
        organizationId: updatedOrganization._id,
        memberId: newMember._id,
      }),
    ]);
  } catch (error) {
    console.log(error);
  }

  return updatedOrganization;
};



const getOrganizationsByUserIdService =async (userId)=>{
  const organizations = await OrganizationMember.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId)
      }
    },
    {
      $lookup: {
        from: "organizations",
        localField: "organizationId",
        foreignField: "_id",
        as: "organizations"

      }
    },
    {
      $unwind: {
        path: "$organizations",
        preserveNullAndEmptyArrays: true
      }
    },
    {
            $project: {
                _id: 0,
                userId: "$userId",
                organizationId: "$organizations._id",
                name: "$organizations.name",
                description: "$organizations.description",
                logo: "$organizations.logo",
                role: "$role",
                memberStatus: "$status",
            },
        },
  ])

  return organizations


}

module.exports = {
  transferOrganizationOwnerService,
  createOrganizationService,
  getOrganizationsDetailsService,
  updateOrganizationService,
  changeOrganizationStatusService,
  getOrganizationsByUserIdService
};
