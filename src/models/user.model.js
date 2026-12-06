const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const bcryptjs = require("bcryptjs");

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      required: [true, "Email is required"],
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
    },
    profile_image: {
      type: String,
      default: null,
    },
    profile_public_id: {
      type: String,
      default: null,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    bio: {
      type: String,
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    experience: {
      type: [
        {
          company: {
            type: String,
          },
          designation: {
            type: String,
          },
          description: {
            type: String,
          },
          startDate: {
            type: Date,
          },
          endDate: {
            type: Date,
          },
          currentlyWorking: {
            type: Boolean,
          },
        },
      ],
      default: [],
    },
    prefferedLanguage: {
      type: String,
      default: "english",
    },
    socialLinks: {
      type: {
        linkdin: String,
        portfolio: String,
        github: String,
      },
      default: {},
    },
    notificationPreferences: {
      email: {
        type: Boolean,
        default: true,
      },
      inApp: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcryptjs.hash(this.password, 12);
  }
});

userSchema.methods.comparePassword = async function (password) {
  return await bcryptjs.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);
module.exports = userModel;
