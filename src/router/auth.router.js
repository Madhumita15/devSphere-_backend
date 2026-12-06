const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const authValidation = require("../validations/auth.validation");
const authController = require("../controller/auth.controller");
const upload = require("../utils/cloudinary");
const httpStatusCode= require("../utils/httpStatusCode");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require('../middleware/auth.middleware')
const logger = require('../utils/looger')
const { RegisterLimiter, LoginLimiter, VerifyEmailLimiter}= require('../utils/rateLimiter')

const uploadMiddleware = (req, res, next) => {
  upload.single("profile_image")(req, res, (err) => {
    console.log("req.body", req.body)
    if (err) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });

  
};

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Sign Up
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - phone
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Madhumita Das
 *               email:
 *                 type: string
 *                 format: email
 *                 example: madhumita@gmail.com
 *               phone:
 *                 type: string
 *                 example: 8739274938
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Madhumita@123
 *               profile_image:
 *                 type: string
 *                 format: binary
 *                 description: optinal profile_image
 *     responses:
 *       201:
 *         description: User Registerd successfully And otp send to your email
 *       400:
 *         description: Validation error / Bad request
 *       500:
 *         description: Internal Server Error
 */



router.post(
  "/register",
  RegisterLimiter,
  uploadMiddleware,
  validation(authValidation.register),
  (req, res, next)=>{
    logger.info("from body",req.body)
    next()
  },
  asyncHandelere(authController.register),
);



/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: login
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "madhumita@gmail.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Madhumita@123"
 *     responses:
 *       200:
 *         description: login successfully
 *       404:
 *         description: User not found
 *       400:
 *         description: Bad Request/Invalid credentials
 *       500:
 *         description: Internal Server Error
 */
router.post(
  "/login",
  LoginLimiter,
  validation(authValidation.login),
  asyncHandelere(authController.login),
);



/**
 * @swagger
 * /api/v1/auth/verify-email:
 *   post:
 *     summary: verify-email
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "madhumita@gmail.com"
 *               otp:
 *                 type: string
 *                 example: "8394"
 *     responses:
 *       200:
 *         description: login successfully
 *       404:
 *         description: User not found
 *       400:
 *         description: Bad Request
 *       500:
 *         description: Internal Server Error
 */
router.post(
  "/verify-email",
  VerifyEmailLimiter,
  validation(authValidation.verifyEmail),
  asyncHandelere(authController.mailVerify),
);



/**
 * @swagger
 * /api/v1/auth/refresh-token:
 *   post:
 *     summary: refresh-token
 *     tags:
 *       - Authentication
 *     security:
 *       - RefreshTokenAuth: []
 *     responses:
 *       200:
 *         description: New Access Token generate successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/refresh-token", asyncHandelere(authController.refreshToken));



/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: logout from one server
 *     tags:
 *       - Authentication
 *     security:
 *       - AccessTokenAuth: []
 *     responses:
 *       200:
 *         description: Logout successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal Server Error
 */
router.post("/logout",authMiddleware.verifyToken,asyncHandelere(authController.logoutFromOneServer));


/**
 * @swagger
 * /api/v1/auth/logout-all:
 *   post:
 *     summary: logout from all server
 *     tags:
 *       - Authentication
 *     security:
 *       - AccessTokenAuth: []
 *     responses:
 *       200:
 *         description: Logout from all device successfully
 *       500:
 *         description: Internal Server Error
 */
router.post("/logout-all",authMiddleware.verifyToken,asyncHandelere(authController.logoutFromAllServer));


/**
 * @swagger
 * /api/v1/auth/sessions/active:
 *   get:
 *     summary: get all active session
 *     tags:
 *       - Authentication
 *     security:
 *       - AccessTokenAuth: []
 *     responses:
 *       200:
 *         description: fetch all active session successfully!
 *       500:
 *         description: Internal Server Error
 */
router.get("/sessions/active",authMiddleware.verifyToken,asyncHandelere(authController.getActiveSession));


/**
 * @swagger
 * /api/v1/auth/sessions/history:
 *   get:
 *     summary: get all history session
 *     tags:
 *       - Authentication
 *     security:
 *       - AccessTokenAuth: []
 *     responses:
 *       200:
 *         description: fetch all history session successfully!
 *       500:
 *         description: Internal Server Error
 */
router.get("/sessions/history",authMiddleware.verifyToken,asyncHandelere(authController.getHistorySession));

module.exports = router;
