const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const organizationMemberSchema = new Schema(
  {
    organizationId: {
      type: mongoose.Types.ObjectId,
      ref: "organization",
      required: [true, "OrganizationId is required"],
    },
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "user",
      required: [true, "userId is required"],
    },
    role: {
      type: String,
      enum: [
        "organization-owner",
        "organization-admin",
        "project-manager",
        "team-lead",
        "developer",
        "tester",
      ],
      required: [true, "Role is required"],
    },
    status: {
      type: String,
      enum: ["active", "inActive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

organizationMemberSchema.index(
  { organizationId: 1, userId: 1 },
  { unique: true },
);

organizationMemberSchema.index(
  {organizationId: 1},
  {
    unique: true,
    partialFilterExpression: {
      role: "organization-owner",
      status: "active"
    }
  }
)


organizationMemberSchema.index(
  {organizationId: 1},
  {
    unique: true,
    partialFilterExpression: {
      role: "organization-admin",
      status: "active"
    }
  }
)

const organizationMemberModel = mongoose.model(
  "organizationMember",
  organizationMemberSchema,
);


module.exports = organizationMemberModel;
