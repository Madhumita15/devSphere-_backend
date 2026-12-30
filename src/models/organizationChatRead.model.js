const mongoose = require("mongoose");

const organizationChatReadSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    lastReadMessageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "organizationmessage",
      default: null,
    },

    lastReadAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

organizationChatReadSchema.index(
  { organizationId: 1, userId: 1 },
  { unique: true },
);


const organizationChatReadModel = mongoose.model(
  "organizationChatRead",
  organizationChatReadSchema,
);
module.exports = organizationChatReadModel;