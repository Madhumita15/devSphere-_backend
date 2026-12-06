const UserSession = require("../models/userSession.model");
const User = require("../models/user.model");
const {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} = require("../utils/generateToken");
const httpStatusCode = require("../utils/httpStatusCode");
const { getCache } = require("../utils/redisCache");
const SendEmail = require("../utils/sendMail");
const jwt = require("jsonwebtoken");
const logger = require("../utils/looger");
const organizationMemberModel = require("../models/organizationMember.model");
const mongoose = require("mongoose");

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

const mailVerifyService = async ({ email, otp, userAgent, ipAddress }) => {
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
    const error = new Error("OTP expired, New OTP send To your email!");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }
  if (String(findOtp) !== String(otp)) {
    const error = new Error("Invalid OTP, Try again!");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const sessionId = new mongoose.Types.ObjectId();

  user.isEmailVerified = true;
  const accessToken = generateAccessToken({user, sessionId});
  const refreshToken = generateRefreshToken({user, sessionId});
 const updatedUser = await user.save();
 
 const refreshTokenHash = hashRefreshToken(refreshToken);

  const newUserSession = new UserSession({
    _id: sessionId,
    userId: updatedUser._id,
    refreshTokenHash: refreshTokenHash,
    ipAddress: ipAddress,
    userAgent: userAgent,
    lastActiveAt: new Date(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
  await newUserSession.save();
  const memberShip = await organizationMemberModel.find({
    userId: updatedUser._id,
    status: "active",
  });
  if (memberShip.length === 0) {
    isOnboardingRequired = true;
  } else {
    memberShips = memberShip;
  }
  return { user, accessToken, refreshToken, isOnboardingRequired, memberShips };
};



const loginService = async ({ email, password, ipAddress, userAgent }) => {
  const user = await User.findOne({ email: email });
  let isOnboardingRequired = false;
  let memberShips = [];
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

  const sessionId = new mongoose.Types.ObjectId();

  const accessToken = generateAccessToken({ user, sessionId });
  const refreshToken = generateRefreshToken({ user, sessionId });
  const refreshTokenHash = hashRefreshToken(refreshToken);

  const newUserSession = new UserSession({
    _id: sessionId,
    userId: user._id,
    refreshTokenHash: refreshTokenHash,
    ipAddress: ipAddress,
    userAgent: userAgent,
    lastActiveAt: new Date(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
  await newUserSession.save();
  const memberShip = await organizationMemberModel.find({
    userId: user._id,
    status: "active",
  });
  if (memberShip.length === 0) {
    isOnboardingRequired = true;
  } else {
    memberShips = memberShip;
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

  const findSession = await UserSession.findOne({
    _id: decode.sid,
    userId: decode._id,
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  });
  console.log("findSession", findSession);

  if (!findSession) {
    const error = new Error("Invalid or expired session");
    error.statusCode = httpStatusCode.UNAUTHORIZED;
    throw error;
  }
  console.log("session", findSession.refreshTokenHash);
  const hashedRefreshToken = hashRefreshToken(cleanToken);
  console.log("hash", hashedRefreshToken);

  if (findSession.refreshTokenHash !== hashedRefreshToken) {
    const error = new Error("Invalid refreshToken");
    error.statusCode = httpStatusCode.UNAUTHORIZED;
    throw error;
  }

  const user = await User.findById(decode._id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }

  findSession.lastActiveAt = new Date();
  await findSession.save();

  const newAccessToken = generateAccessToken({
    user,
    sessionId: findSession._id,
  });
  return newAccessToken;
};

const logoutServiceFromOneServer = async ({ userId, sessionId }) => {
  const userSession = await UserSession.findOne({
    userId: userId,
    _id: sessionId,
    isRevoked: false,
  });
  if (!userSession) {
    const error = new Error("Session not found or already revoked");
    error.statusCode = httpStatusCode.NOT_FOUND;
    throw error;
  }
console.log("usersession", userSession)
  userSession.refreshTokenHash = null;
  userSession.revokedAt = new Date();
  userSession.isRevoked = true;
  await userSession.save();
  return;
};

const logoutServiceFromAllServer = async (userId) => {
  const result = await UserSession.updateMany(
    {
      userId,
      isRevoked: false,
      expiresAt: { $gt: new Date() }
    },
    {
      $set: {
        refreshTokenHash: null,
        isRevoked: true,
        revokedAt: new Date()
      }
    }
  );

  return {
    revokedSessions: result.modifiedCount
  };
};


const getAllActiveSessionService = async({currentSessionId, userId})=>{
  const findActiveSession = await UserSession.find({
    userId: userId,
    isRevoked: false,
    expiresAt: {$gt: new Date()}

  }).select("-refreshTokenHash");
  const result = findActiveSession.map((session) => ({
    ...session.toObject(),
    isCurrentSession:
      session._id.toString() === currentSessionId.toString()
  }));

  return result

}


const getAllHistorySessionService = async(userId)=>{
  const findActiveSession = await UserSession.find({
    userId: userId

  }).select("-refreshTokenHash");
  

  return findActiveSession

}



module.exports = {
  loginService,
  registerService,
  logoutServiceFromOneServer,
  logoutServiceFromAllServer,
  refreshTokenService,
  mailVerifyService,
  getAllActiveSessionService,
  getAllHistorySessionService
};
