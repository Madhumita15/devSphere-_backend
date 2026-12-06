const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const workspaceMemberSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "workspace",
      required: true,
    },
    role: {
      type: String,
      enum: ["project-manager", "developer", "team-lead", "tester"],
      required: [true, "role By is required"],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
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



workspaceMemberSchema.index(
  {
    workspaceId: 1,
    userId: 1,
  },
  {
    unique: true,
  },
);
const workspaceMemberModel = mongoose.model(
  "workspaceModel",
  workspaceMemberSchema,
);
module.exports = workspaceMemberModel;
