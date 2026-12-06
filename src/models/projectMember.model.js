const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const projectMemberSchema = new Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },

    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "workspace",
      required: true,
    },

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "project",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    role: {
      type: String,
      enum: ["project-manager", "team-lead", "developer", "tester"],
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "inActive"],
      default: "active",
    },
  },
  { timestamps: true },
);

projectMemberSchema.index(
  {
    projectId: 1,
    userId: 1,
  },
  {
    unique: true,
  },
);

projectMemberSchema.index(
  {
    projectId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      role: "project-manager",
      status: "active",
    },
  },
);


projectMemberSchema.index(
  {
    projectId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      role: "team-lead",
      status: "active",
    },
  },
);

const projectMemberModel = mongoose.model("projectMember", projectMemberSchema);
module.exports = projectMemberModel;
