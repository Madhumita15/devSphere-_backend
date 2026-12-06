const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const projectSchema = new Schema(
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

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      required: true
    },

    startDate: {
      type: Date,
      trim: true
    },
    endDate: {
      type: Date,
      trim: true
    },

    status: {
      type: String,
      enum: [
        "planning",
        "active",
        "on-hold",
        "completed",
        "cancelled",
      ],
      default: "planning",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);


const projectModel = mongoose.model("project", projectSchema)
module.exports = projectModel