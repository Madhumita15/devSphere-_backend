const mongoose = require("mongoose");
const Schema = mongoose.Schema

const userSessionSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true
    },

    refreshTokenHash: {
      type: String,
      default: null
    },

    ipAddress: {
      type: String
    },

    userAgent: {
      type: String
    },

    loginAt: {
      type: Date,
      default: Date.now
    },

    lastActiveAt: {
      type: Date,
      default: Date.now
    },

    expiresAt: {
      type: Date,
      required: true
    },

    isRevoked: {
      type: Boolean,
      default: false
    },

    revokedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

userSessionSchema.index({ userId: 1, loginAt: -1 });

module.exports = mongoose.model("UserSession", userSessionSchema);