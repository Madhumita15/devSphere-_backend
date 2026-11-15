const userController = require("../controller/user.controller");
const User = require("../models/user.model");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");
const httpStatusCode = require("../utils/httpStatusCode");
const { getCache } = require("../utils/redisCache");
const SendEmail = require("../utils/sendMail");
const jwt = require("jsonwebtoken");
const logger = require('../utils/looger');
const organizationMemberModel = require("../models/organizationMember.model");

const registerService = async ({ name, email, password, phone, file }) => {
  const existingEmail = await User.findOne({ email: email });
  if (existingEmail) {
    const error = new Error("Email already exist");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  const newUser = new User({
    name: name,
    email: email,
    password: password,
    phone: phone,
    profile_image: file ? file.path : null,
    profile_public_id: file ? file.filename : null,
  });

  const user = await newUser.save();
  await SendEmail.verifyMail(user);
  return user;
};

const mailVerifyService = async ({ email, otp }) => {
  const user = await User.findOne({ email: email });
  let isOnboardingRequired = false;
  let memberShips = [];
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
  

  if (user.isEmailVerified) {
    const error = new Error("Email already verified");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  const key = `verify-otp${user._id}`;
  const findOtp = await getCache(key);
  if (findOtp === null) {
    await SendEmail.verifyMail(user);
    const error = new Error("OTP expired, Try again!");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  if (String(findOtp) !== String(otp)) {
    const error = new Error("Invalid OTP, Try again!");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  user.isEmailVerified = true;
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshToken = refreshToken;
  await user.save();
  const memberShip = await organizationMemberModel.find({
    userId: user._id,
    status: "active"
  })
  if(!memberShip){
    isOnboardingRequired = true

  }else{
    memberShips = memberShip
  }

  return { user, accessToken, refreshToken, isOnboardingRequired, memberShips };
};

const loginService = async ({ email, password }) => {
  const user = await User.findOne({ email: email });
  let isOnboardingRequired = false;
  let memberShips = []
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (!user.isEmailVerified) {
    const error = new Error("Email is not verified");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error("Invalid credentials");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save();
  const memberShip = await organizationMemberModel.find({
    userId: user._id,
    status: "active"
  })
  if(memberShip.length === 0){
    isOnboardingRequired = true

  }else{
    memberShips = memberShip
  }
  return { user, accessToken, refreshToken, isOnboardingRequired, memberShips };
};

const refreshTokenService = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error("RefreshToken not provided");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const cleanToken = refreshToken.split(" ")[1];
  let decode;
  try {
    decode = jwt.verify(cleanToken, process.env.JWT_REFRESH_SECRET_KEY);
  } catch (err) {
    const error = new Error("Invalid or expired refreshToken");
    error.statusCode = httpStatusCode.UNAUTHORIZED;
    throw error;
  }

  const user = await User.findById(decode._id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  if (user.refreshToken !== refreshToken) {
    const error = new Error("Invalid refreshToken");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const newAccessToken = generateAccessToken(user);
  return newAccessToken;
};

const logoutService = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  user.refreshToken = null;
  await user.save();
  return;
};

module.exports = {
  loginService,
  registerService,
  logoutService,
  refreshTokenService,
  mailVerifyService,
};
