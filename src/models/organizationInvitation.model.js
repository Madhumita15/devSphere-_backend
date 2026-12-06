const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const organizationInvitationSchema = new Schema(
  {
    role: {
      type: String,
      enum: [
        "organization-admin",
        "project-manager",
        "team-lead",
        "developer",
        "tester",
      ],
      required: [true, "Role is required"],
    },
    email: {
      type: String,
      unique: true,
      required: [true, "Email is required"],
      trim: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "organization",
      required: [true, "OrganizationId is required"],
    },
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: [true, "InvitedBy is required"],
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    invitationToken: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["pending", "rejected", "expired", "accepted", "revoked"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

organizationInvitationSchema.index(
  { organizationId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  },
);

organizationInvitationSchema.index(
  { organizationId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: "organization-admin",
      status: "pending",
    },
  },
);

const organizationInvitationModel = mongoose.model(
  "organizationInvitation",
  organizationInvitationSchema,
);
module.exports = organizationInvitationModel;
