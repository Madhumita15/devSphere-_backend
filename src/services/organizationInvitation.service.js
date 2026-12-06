const OrganizationInvitation = require("../models/organizationInvitation.model");
const httpStatusCode = require("../utils/httpStatusCode");
const {
  getInvitationPendingCache,
  setInvitationPendingCache,
  clearAllInvitationCache,
  clearInvitationPendingCache,
  getAllInvitationCache,
  setAllInvitationCache,
} = require("./organizationInvitationCache.service");
const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");
const User = require("../models/user.model");
const crypto = require("crypto");
const sendEmail = require("../utils/sendMail");
const mongoose = require("mongoose");
const {
  clearOrganizationMemberByIdCache,
  clearOrganizationMemberCache,
  clearOrganizationMemberIdCache,
} = require("./organizationMemberCache.service");






const getPendingInvitationService = async (email) => {
  const findPendingInvitationCache = await getInvitationPendingCache(email);
  if (findPendingInvitationCache) {
    return { data: findPendingInvitationCache, source: "redis" };
  }
  const findPendingInvitation = await OrganizationInvitation.aggregate([
    {
      $match: {
        email: email,
        expiresAt: { $gt: new Date() },
        status: "pending",
      },
    },
    {
      $lookup: {
        from: "organizations",
        localField: "organizationId",
        foreignField: "_id",
        as: "organizations",
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "invitedBy",
        foreignField: "_id",
        as: "users",
      },
    },
  ]);

  if (findPendingInvitation.length === 0) {
    const error = new Error("No pending invitation from any organization");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  await setInvitationPendingCache({
    email: email,
    data: findPendingInvitation,
  });
  return { data: findPendingInvitation, source: "mongoDB" };
};

const sendInvitationService = async ({
  role,
  email,
  organizationId,
  invitedBy,
}) => {
  console.log("role", role)
  const organizationMemberShip = await OrganizationMember.findOne({
    organizationId: organizationId,
    role: {
      $in: ["organization-owner", "organization-admin"],
    },
    status: "active",
    userId: invitedBy,
  });

  if (!organizationMemberShip) {
    const error = new Error("You are not authorized to invite members");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }
  console.log("organizationMembership", organizationMemberShip)

  const findInviter = await User.findById(invitedBy);
  if (!findInviter) {
    const error = new Error("inviter not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  // 3. Validate which role the inviter can assign
  const allowedRoles = ["project-manager", "team-lead", "developer", "tester"];

  if (organizationMemberShip.role === "organization-owner") {
    allowedRoles.push("organization-admin");
  }

  if (!allowedRoles.includes(role)) {
    const error = new Error("You are not authorized to assign this role");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;
  }

  // 4. Check whether the organization is active
  const organization = await Organization.findOne({
    _id: organizationId,
    status: "active",
  });

  if (!organization) {
    const error = new Error("Organization not found or inactive");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  console.log("check1")

  // Check whether an active admin already exists or a pending admin invitation exists
if (role === "organization-admin") {

  // First expire old admin invitations
  await OrganizationInvitation.updateMany(
    {
      organizationId,
      role: "organization-admin",
      status: "pending",
      expiresAt: { $lte: new Date() },
    },
    {
      $set: { status: "expired" },
    }
  );

  // Check active admin and pending invitation
  const [existingAdmin, pendingAdminInvitation] = await Promise.all([
   OrganizationMember.findOne({
      organizationId,
      role: "organization-admin",
      status: "active",
    }),

    OrganizationInvitation.findOne({
      organizationId,
      role: "organization-admin",
      status: "pending",
      expiresAt: { $gt: new Date() },
    }),
  ]);

  if (existingAdmin) {
    const error = new Error(
      "This organization already has an active admin",
    );
    error.statusCode = httpStatusCode.CONFLICT;
    throw error;
  }

  if (pendingAdminInvitation) {
    const error = new Error(
      "An organization admin invitation is already pending",
    );
    error.statusCode = httpStatusCode.CONFLICT;
    throw error;
  }
}




  // 5. Check existing membership if the user has an account
  const user = await User.findOne({ email });

  if (user) {
    const existingMembership = await OrganizationMember.findOne({
      organizationId,
      userId: user._id,
      status: "active",
    });

    if (existingMembership) {
      const error = new Error("This user is already an active member");
      error.statusCode = httpStatusCode.BAD_REQUEST;
      throw error;
    }
  }

  const findInvitation = await OrganizationInvitation.findOne({
    organizationId: organizationId,
    email: email,
    status: "pending",
    expiresAt: { $gt: new Date() },
  });

  if (findInvitation) {
    const error = new Error(
      "An invitation has already been sent to this email",
    );
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  // 7. Generate secure invitation token
  const invitationToken = crypto.randomBytes(32).toString("hex");

  // 8. Hash token for database storage
  const tokenHash = crypto
    .createHash("sha256")
    .update(invitationToken)
    .digest("hex");

  // 9. Set expiration date (7 days)
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const newOrganizationInvitation = new OrganizationInvitation({
    role: role,
    invitedBy: invitedBy,
    organizationId: organizationId,
    email: email,
    expiresAt: expiresAt,
    invitationToken: tokenHash,
  });

  const organizationInvitation = await newOrganizationInvitation.save();

  // 11. Create frontend invitation URL
  const invitationUrl = `${process.env.LOCAL_FRONTEND_URL}/invitations/accept?token=${invitationToken}`;

  await sendEmail.sendOrganizationInvitation({
    name: user?.name,
    email,
    organizationName: organization.name,
    invitationUrl,
    role,
    inviterName: findInviter.name,
  });

  try {
    await Promise.all([
      clearAllInvitationCache(organizationId),
      clearInvitationPendingCache(email),
    ]);
  } catch (cacheError) {
    console.log("error", cacheError);
  }

  return organizationInvitation;
};

const getAllInvitationService = async (organizationId) => {
  const organization = await Organization.findById(organizationId);
  if (!organization) {
    const error = new Error("Organization not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  const getInvitationCache = await getAllInvitationCache(organization._id);
  if (getInvitationCache) {
    return { data: getInvitationCache, source: "redis" };
  }
  const allInvitations = await OrganizationInvitation.find({
    organizationId: organization._id,
  });
  await setAllInvitationCache({
    data: allInvitations,
    organizationId: organization._id,
  });
  return { data: allInvitations, source: "mongoDB" };
};

const changeOrganizationInvitationStatusService = async ({
  status,
  organizationId,
  userId,
  invitationId,
}) => {
  const session = await mongoose.startSession();
  let updatedInvitation;
  let memberShip;
  try {
    await session.startTransaction();
    const user = await User.findById(userId).session(session);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    const findOrganization = await Organization.findOne({
      _id: organizationId,
      status: "active",
    }).session(session);

    if (!findOrganization) {
      const error = new Error("Organization not found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    const findPendingInvitation = await OrganizationInvitation.findOne({
      _id: invitationId,
      organizationId: organizationId,
      email: user.email,
      status: "pending",
      expiresAt: { $gt: new Date() },
    }).session(session);

    if (!findPendingInvitation) {
      const error = new Error("No pending organization invitation found");
      error.statusCode = httpStatusCode.NOT_FOUND;
      throw error;
    }

    findPendingInvitation.status = status;
    updatedInvitation = await findPendingInvitation.save({ session });
    if (status === "accepted") {
      const newMemberShip = new OrganizationMember({
        organizationId: organizationId,
        userId: userId,
        role: updatedInvitation.role,
      });

      memberShip = await newMemberShip.save({ session });
    }

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
  try {
    await Promise.all([
      clearInvitationPendingCache(updatedInvitation.email),
      clearAllInvitationCache(organizationId),
    ]);
    if (status === "accepted") {
      clearOrganizationMemberIdCache({
        organizationId: organizationId,
        memberId: memberShip._id,
      });
      (clearOrganizationMemberByIdCache({
        organizationId: organizationId,
        userId: memberShip.userId,
      }),
        clearOrganizationMemberCache(organizationId));
    }
  } catch (cacheError) {
    console.error("Invitation cache invalidation failed:", cacheError);
  }

  return updatedInvitation;
};

const revokeOrgainzationInvitationService = async ({
  organizationId,
  invitationId,
}) => {
  const invitation = await OrganizationInvitation.findOne({
    _id: invitationId,
    organizationId: organizationId,
  });

  if (!invitation) {
    const error = new Error("Invitation not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (invitation.status !== "pending") {
    const error = new Error("Only pending invitations can be revoked");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  invitation.status = "revoked";
  invitation.expiresAt = new Date();
  const updatedInvitation = await invitation.save();
  await Promise.all([
    clearInvitationPendingCache(invitation.email),
    clearAllInvitationCache(organizationId),
  ]);
  return updatedInvitation;
};

const resendOrgainzationPendingInvitationService = async ({
  organizationId,
  invitationId,
}) => {
  const invitation = await OrganizationInvitation.findOne({
    _id: invitationId,
    organizationId: organizationId,
  })
    .populate("invitedBy", "name")
    .populate("organizationId", "name");

  if (!invitation) {
    const error = new Error("Invitation not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (invitation.status !== "pending") {
    const error = new Error("Only pending invitations can be resend");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
   // 7. Generate secure invitation token
  const newInvitationToken = crypto.randomBytes(32).toString("hex");

  // 8. Hash token for database storage
  const newTokenHash = crypto
    .createHash("sha256")
    .update(newInvitationToken)
    .digest("hex");
  const newExpiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  invitation.invitationToken = newTokenHash
  invitation.expiresAt = newExpiryDate;
  const updatedInvitation = await invitation.save();
  //promise.all use when each operation independentl one operation result cannot depend on others and multiple operation at a time parallely
  await Promise.all([
    clearInvitationPendingCache(invitation.email),
    clearAllInvitationCache(organizationId),
  ]);

  // 11. Create frontend invitation URL
  const invitationUrl = `${process.env.LOCAL_FRONTEND_URL}/invitations/accept?token=${newInvitationToken}`;

  await sendEmail.sendOrganizationInvitation({
    name: invitation?.name,
    email: invitation.email,
    organizationName: invitation.organizationId.name,
    invitationUrl: invitationUrl,
    role: invitation.role,
    inviterName: invitation.invitedBy.name,
  });

  return updatedInvitation;
};

const getOrganizationInvitationByTokenService = async (token) => {
  if (!token) {
    const error = new Error("Invitation token not provided");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const findInvitation = await OrganizationInvitation.findOne({
    invitationToken: hashedToken,
    expiresAt: {$gt: new Date()},
    status: "pending"
  }).populate(
    "organizationId",
    "name ownerId description organization_logo status",
  )
  if (!findInvitation) {
    const error = new Error("Invitation not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if(findInvitation.organizationId.status !== "active"){
     const error = new Error("organization is not active");
    error.statusCode = httpStatusCode.FORBIDDEN;
    throw error;

  }
  return findInvitation
};

module.exports = {
  getPendingInvitationService,
  sendInvitationService,
  getAllInvitationService,
  changeOrganizationInvitationStatusService,
  revokeOrgainzationInvitationService,
  resendOrgainzationPendingInvitationService,
  getOrganizationInvitationByTokenService
};
