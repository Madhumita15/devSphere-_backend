const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const organizationMessageSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    message: {
      type: String,
      trim: true,
      required: true,
    },
    messageType: {
      type: String,
      enum: ["text", "file", "image"],
      default: "text",
    },
    editedAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    attachment: [
      {
        url: String,
        fileType: String,
      }
    ],
  },
  {
    timestamps: true,
  },
);

organizationMessageSchema.index({
  organizationId: 1,
  createdAt: -1,
});

const organizationMessageModel = mongoose.model(
  "organizationmessage",
  organizationMessageSchema,
);
module.exports = organizationMessageModel;
