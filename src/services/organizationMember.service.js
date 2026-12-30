const httpStatusCode = require("../utils/httpStatusCode");
const OrganizationMember = require("../models/organizationMember.model");
const mongoose = require("mongoose");
const OrganizationInvitation = require("../models/organizationInvitation.model");
const {
  getOrganizationMemberByIdCache,
  setOrganizationMemberByIdCache,
  getOrganizationMemberCache,
  setOrganizationMemberCache,
  getOrganizationMemberIdCache,
  clearOrganizationMemberByIdCache,
  clearOrganizationMemberCache,
  clearOrganizationMemberIdCache,
} = require("./organizationMemberCache.service");

const validateOrganizationAdminAvailability = async ({
  organizationId,
  excludeMemberId = null,
}) => {
  const now = new Date();

  // Expire old pending invitations first
  await OrganizationInvitation.updateMany(
    {
      organizationId,
      role: "organization-admin",
      status: "pending",
      expiresAt: { $lte: now },
    },
    {
      $set: { status: "expired" },
    },
  );

  const [existingAdmin, pendingInvitation] = await Promise.all([
    OrganizationMember.findOne({
      organizationId,
      role: "organization-admin",
      status: "active",
      ...(excludeMemberId && {
        _id: { $ne: excludeMemberId },
      }),
    }).lean(),

    OrganizationInvitation.findOne({
      organizationId,
      role: "organization-admin",
      status: "pending",
      expiresAt: { $gt: now },
    }).lean(),
  ]);

  if (existingAdmin) {
    const error = new Error("This organization already has an active admin");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (pendingInvitation) {
    const error = new Error(
      "An organization admin invitation is already pending",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
};

const getOrganizationMemberService = async ({ organizationId, userId }) => {
  const getCacheMemberShip = await getOrganizationMemberByIdCache({
    organizationId,
    userId,
  });
  if (getCacheMemberShip) {
    return { data: getCacheMemberShip, source: "redis" };
  }
  const memberShip = await OrganizationMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        userId: userId,
        status: "active",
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
  // console.log("memberShip", memberShip)
  if (memberShip.length === 0) {
    const error = new Error("you are not a member of this organization");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }
  await setOrganizationMemberByIdCache({
    userId: userId,
    organizationId: organizationId,
    organizationMember: memberShip,
  });
  return { data: memberShip, source: "mongoDB" };
};

const getOrganizationAllMembersService = async ({
  userId,
  userRole,
  organizationId,
  limit,
  skip,
}) => {
  let organizationMembers = await getOrganizationMemberCache(organizationId);
  let source = "redis";

  if (!organizationMembers) {
    organizationMembers = await OrganizationMember.aggregate([
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(organizationId),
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
        $project: {
          "user.password": 0,
        },
      },
    ]);
    source = "mongoDB";
  }

  await setOrganizationMemberCache({
    organizationMember: organizationMembers,
    organizationId: organizationId,
  });
  let filteredOrganizationMembers;
  filteredOrganizationMembers = organizationMembers.filter(
    (member) => member.userId.toString() !== userId.toString(),
  );
  if (userRole === "organization-admin") {
    filteredOrganizationMembers = filteredOrganizationMembers.filter(
      (member) => member.role !== "organization-owner",
    );
  }

  const totalMember = filteredOrganizationMembers.length;
  const paginazationData = filteredOrganizationMembers.slice(
    skip,
    skip + limit,
  );

  return {
    data: paginazationData,
    totalMember: totalMember,
    totalPages: Math.ceil(totalMember / limit),
    source: source,
  };
};

const getOrganizationMemberByIdService = async ({
  organizationId,
  memberId,
}) => {
  const getMemberCache = await getOrganizationMemberIdCache({
    organizationId,
    memberId,
  });

  if (getMemberCache) {
    return { data: getMemberCache, source: "redis" };
  }

  const organizationMember = await OrganizationMember.aggregate([
    {
      $match: {
        organizationId: new mongoose.Types.ObjectId(organizationId),
        _id: new mongoose.Types.ObjectId(memberId),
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
      $project: {
        "user.password": 0,
      },
    },
  ]);

  await setOrganizationMemberCache({
    organizationMember: organizationMember[0],
    organizationId: organizationId,
  });

  return { data: organizationMember[0], source: "mongoDB" };
};

const changeOrganizationMemberRoleService = async ({
  organizationId,
  memberId,
  role,
  userRole,
  userId,
}) => {
  const organizationMember = await OrganizationMember.findOne({
    organizationId: organizationId,
    _id: memberId,
  });
  if (!organizationMember) {
    const error = new Error("organization member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (organizationMember.userId.toString() === userId.toString()) {
    const error = new Error("You cannot change your own role");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (role === "organization-owner") {
    const error = new Error("Organization owner's role cannot be changed");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (userRole === "organization-admin" && role === "organization-admin") {
    const error = new Error("you cannot change role to organization-admin");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (organizationMember.role === role) {
    const error = new Error("Member already has this role");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  // Check admin availability before assigning the role
  if (role === "organization-admin") {
    await validateOrganizationAdminAvailability({
      organizationId,
      excludeMemberId: organizationMember._id,
    });
  }

  organizationMember.role = role;
  const updatedOrganizationMember = await organizationMember.save();

  try {
    await Promise.all([
      clearOrganizationMemberByIdCache({
        organizationId: organizationId,
        userId: updatedOrganizationMember.userId,
      }),
      clearOrganizationMemberCache(organizationId),
      clearOrganizationMemberIdCache({
        organizationId: organizationId,
        memberId: memberId,
      }),
    ]);
  } catch (error) {
    throw error;
  }

  return updatedOrganizationMember;
};

const changeOrganizationMemberStatusService = async ({
  organizationId,
  memberId,
  status,
  userRole,
  userId,
}) => {
  const organizationMember = await OrganizationMember.findOne({
    organizationId: organizationId,
    _id: memberId,
  });
  if (!organizationMember) {
    const error = new Error("organization member not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  console.log("first", organizationMember);
  if (organizationMember.userId.toString() === userId.toString()) {
    const error = new Error("You cannot change your own membership status");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  if (
    userRole === "organization-admin" &&
    organizationMember.role === "organization-owner"
  ) {
    const error = new Error("you cannot change status to organization-owner");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  // Check admin availability before activating an admin
  if (status === "active" && organizationMember.role === "organization-admin") {
    await validateOrganizationAdminAvailability({
      organizationId,
      excludeMemberId: organizationMember._id,
    });
  }

  organizationMember.status = status;

  const updatedOrganizationMember = await organizationMember.save();
  try {
    await Promise.all([
      clearOrganizationMemberByIdCache({
        organizationId: organizationId,
        userId: updatedOrganizationMember.userId,
      }),
      clearOrganizationMemberCache(organizationId),
      clearOrganizationMemberIdCache({
        organizationId: organizationId,
        memberId: memberId,
      }),
    ]);
  } catch (error) {
    console.log(error);
  }

  return updatedOrganizationMember;
};

const organizationAllMembersService = async (organizationId) => {
  const members = await OrganizationMember.find({
    organizationId: organizationId,
    status: "active",
  }).populate("userId", "name profile_image _id email").populate("organizationId", "name _id")
  return members;
};
module.exports = {
  getOrganizationMemberService,
  getOrganizationAllMembersService,
  getOrganizationMemberByIdService,
  changeOrganizationMemberRoleService,
  changeOrganizationMemberStatusService,
  organizationAllMembersService,
};
