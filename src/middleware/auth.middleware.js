const httpStatusCode = require("../utils/httpStatusCode");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const logger = require("../utils/looger");
const UserSession = require("../models/userSession.model");

class AuthMiddleware {
  static async verifyToken(req, res, next) {
    try {
      const accessToken = req.headers.authorization;
      console.log("two", accessToken)
      if (!accessToken || !accessToken.startsWith("Bearer ")) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Token not provided",
        });
      }
      // console.log("one", accessToken)
      const cleanToken = accessToken.split(" ")[1];
      const decode = jwt.verify(cleanToken, process.env.JWT_ACCESS_SECRET_KEY);
      const user = await User.findById(decode._id);
      // console.log("one3", user)
      if (!user) {
        const error = new Error("User not found");
        error.statusCode = httpStatusCode.NOT_FOUND;
        throw error;
      }

      if (!decode.sid) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Invalid session",
        });
      }

      const session = await UserSession.findOne({
        userId: user._id,
        _id: decode.sid,
        isRevoked: false,
        expiresAt: { $gt: new Date() },
      });

      if (!session) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: "Session expired or revoked",
        });
      }

      req.user = {
        _id: user._id,
        email: user.email,
        name: user.name,
        profile_image: user.profile_image,
        sessionId: session._id,
      };
      next();
    } catch (error) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
  }
}

module.exports = AuthMiddleware;
