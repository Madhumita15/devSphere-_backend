const {
  getUserCache,
  setUserCache,
  clearUserCache,
} = require("./userCache.service");
const User = require("../models/user.model");
const httpStatusCode = require("../utils/httpStatusCode");
const cloudinary = require("../config/cloudinary.config");

const getUserProfileService = async (userId) => {
  const userCache = await getUserCache(userId);
  if (userCache) {
    return { data: userCache, source: "redis" };
  }
     //attricute base authintication , abs based, streaming
  const user = await User.findById(userId);
  console.log("user1svs", user)
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  await setUserCache(user);
  return { data: user, source: "mongoDB" };
};

const updateUserProfileService = async ({
  name,
  phone,
  file,
  id,
  skills,
  bio,
  experience,
  prefferedLanguage,
  socialLinks,
  notificationPreferences,
}) => {
  const user = await User.findById(id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  

  if (name !== undefined) {
    user.name = name;
  }
  if (phone !== undefined) {
    user.phone = phone;
  }
  if (skills !== undefined) {
    user.skills = skills;
  }
  if (experience !== undefined) {
    user.experience = experience;
  }
  if (socialLinks !== undefined) {
    user.socialLinks = socialLinks;
  }
  if (notificationPreferences !== undefined) {
    user.notificationPreferences = notificationPreferences;
  }
  if (prefferedLanguage !== undefined) {
    user.prefferedLanguage = prefferedLanguage;
  }
  if (bio !== undefined) {
    user.bio = bio;
  }

  if (file) {
    if (user.profile_image) {
      await cloudinary.uploader.destroy(user.profile_public_id);
    }

    user.profile_image = file.path;
    user.profile_public_id = file.filename;
  }

  await user.save();
  await clearUserCache({ userId: user._id });

  return user;
};

module.exports = { getUserProfileService, updateUserProfileService };
