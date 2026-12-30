const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const UserSession = require("../models/userSession.model");

// 1. The Socket.IO client starts its connection process.
// 2. It sends a connection request to your backend.
// 3. The backend Socket.IO server receives that request.
// 4. Your io.use(socketAuth) middleware executes.
// 5. Your backend verifies the token and session.
// 6. If authentication succeeds, the connection is established.
// 7. The backend's io.on("connection") callback executes.

const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET_KEY
    );

    const user = await User.findById(decoded._id);

    if (!user) {
      return next(new Error("User not found"));
    }

    if (!decoded.sid) {
      return next(new Error("Invalid session"));
    }

    const session = await UserSession.findOne({
      userId: user._id,
      _id: decoded.sid,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return next(new Error("Session expired or revoked"));
    }

    socket.user = {
      _id: user._id,
      email: user.email,
      name: user.name,
      profile_image: user.profile_image,
      sessionId: session._id,
    };

    next();

  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
};

module.exports = socketAuth;