const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const workspaceSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },
    name: {
      type: String,
      trim: true,
      required: [true, "Name is required"],
    },
    description: {
      type: String,
      default: ""
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: [true, "Created By is required"],
    },
    status: {
      type: String,
      enum: ["active", "inActive"],
      default: "active",
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    workspace_logo: {
        type: String,
        default: null
    },
    workspace_public_id:{
        type: String,
        default: null
    }
  },
  {
    timestamps: true,
  },
);

workspaceSchema.index(
  {
    organizationId: 1,
    name: 1,
  },
  { unique: true },
);

const workspaceModel = mongoose.model("workspace", workspaceSchema);
module.exports = workspaceModel;
