const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const organizationSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "user",
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    organization_logo: {
        type: String,
        default: null
    },
    logo_public_id: {
        type: String,
        default: null
    },
    status:{
      type: String,
      status: ["active", "inActive"],
      default: "active"
      
    }
  },
  {
    timestamps: true,
  },
);

organizationSchema.index({ name: 1, ownerId: 1 }, { unique: true });

const organizationModel = mongoose.model("organization", organizationSchema);
module.exports = organizationModel;
