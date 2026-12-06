const {
  registerService,
  mailVerifyService,
  loginService,
  refreshTokenService,
  logoutServiceFromOneServer,
  logoutServiceFromAllServer,
  getAllActiveSessionService,
  getAllHistorySessionService,
} = require("../services/auth.service");
const httpStatusCode = require("../utils/httpStatusCode");

class AuthController {
  async register(req, res) {
    const { name, email, password, phone } = req.body;
    const file = req.file;
    await registerService({ name, email, password, phone, file });
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message: "Registered successfully! and otp send to your mail",
    });
  }

  async mailVerify(req, res) {
    const { email, otp } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];
    const {
      user,
      refreshToken,
      accessToken,
      isOnboardingRequired,
      memberShips,
    } = await mailVerifyService({ email, otp, userAgent, ipAddress });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Email verify successfully!",
      accessToken: accessToken,
      refreshToken: refreshToken,
      isOnboardingRequired: isOnboardingRequired,
      memberShips: memberShips,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profile_image: user.profile_image,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        skills: user.skills,
        experience: user.experience,
        prefferedLanguage: user.prefferedLanguage,
        notificationPreferences: user.notificationPreferences,
        socialLinks: user.socialLinks,
        bio: user.bio,
      },
    });
  }

  async login(req, res) {
    const { email, password } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];
    const {
      user,
      accessToken,
      refreshToken,
      isOnboardingRequired,
      memberShips,
    } = await loginService({ email, password, ipAddress, userAgent });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Login Successfully!",
      accessToken: accessToken,
      refreshToken: refreshToken,
      isOnboardingRequired: isOnboardingRequired,
      memberShips: memberShips,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profile_image: user.profile_image,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        skills: user.skills,
        experience: user.experience,
        prefferedLanguage: user.prefferedLanguage,
        notificationPreferences: user.notificationPreferences,
        socialLinks: user.socialLinks,
        bio: user.bio,
      },
    });
  }

  async refreshToken(req, res) {
    const refreshToken = req.headers.authorization;
    const newAccessToken = await refreshTokenService(refreshToken);
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "New accessToken generate successfully!",
      data: newAccessToken,
    });
  }

  async logoutFromOneServer(req, res) {
    const userId = req.user._id;
    const sessionId = req.user.sessionId
    await logoutServiceFromOneServer({userId, sessionId});
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Logout successfully!",
    });
  }

  async logoutFromAllServer(req, res) {
    const userId = req.user._id;
    await logoutServiceFromAllServer(userId);
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Logout from all server successfully!",
    });
  }

  async getActiveSession(req, res){
    const userId = req.user._id
    const currentSessionId = req.user.sessionId
   const sessions =  await getAllActiveSessionService({currentSessionId, userId})
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "All Active session fetch successfully!",
      data: sessions
    });

  }

   async getHistorySession(req, res){
    const userId = req.user._id
   const sessions =  await getAllHistorySessionService( userId)
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "All history session fetch successfully!",
      data: sessions
    });

  }
}

module.exports = new AuthController();
