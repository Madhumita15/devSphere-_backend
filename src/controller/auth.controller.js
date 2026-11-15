const {
  registerService,
  mailVerifyService,
  loginService,
  logoutService,
  refreshTokenService,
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
    const { user, refreshToken, accessToken, isOnboardingRequired, memberShips } =
      await mailVerifyService({ email, otp });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Email verify successfully!",
      accessToken: accessToken,
      refreshToken: refreshToken,
      isOnboardingRequired: isOnboardingRequired,
      memberShips: memberShips,
      data: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        profile_image: user.profile_image,
        isEmailVerifed: user.isEmailVerified,
      },
    });
  }

  async login(req, res) {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken, isOnboardingRequired, memberShips } =
      await loginService({ email, password });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Login Successfully!",
      accessToken: accessToken,
      refreshToken: refreshToken,
      isOnboardingRequired: isOnboardingRequired,
      memberShips: memberShips,
      data: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        profile_image: user.profile_image,
        isEmailVerifed: user.isEmailVerified,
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

  async logout(req, res) {
    const userId = req.user._id;
    await logoutService(userId);
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Logout successfully!",
    });
  }
}

module.exports = new AuthController();
