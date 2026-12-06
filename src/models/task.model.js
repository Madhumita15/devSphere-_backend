const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const taskSchema = new Schema(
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
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "project",
      required: true,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "todo",
        "in-progress",
        "in-review",
        "changes-requested",
        "testing",
        "completed",
        "on-hold",
      ],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    startDate: {
      type: Date,
      required: true,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },

    reviewComment: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    isArchived: {
        type: Boolean,
        default: false
    }
  },
  {
    timestamps: true,
  },
);

taskSchema.index({
  organizationId: 1,
  workspaceId: 1,
  projectId: 1,
  assignedTo: 1
});

const taskModel = mongoose.model("task", taskSchema);
module.exports = taskModel;
