const express = require("express");
const router = express.Router();
const validation = require("../validations/index");
const userValidation = require("../validations/user.validation");
const userController = require("../controller/user.controller");
const httpStatusCode = require("../utils/httpStatusCode");
const asyncHandelere = require("../middleware/asyncHandeler.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../utils/cloudinary");

const uploadMiddleware = (req, res, next) => {
  upload.single("profile_image")(req, res, (err) => {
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
 * /api/v1/user/profile:
 *   get:
 *     summary: user profile
 *     tags:
 *       - Authenticated User
 *     security:
 *       - AccessTokenAuth: []
 *     responses:
 *       200:
 *         description: User profile fetched successfully!
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal Server Error
 */
router.get(
  "/profile",
  authMiddleware.verifyToken,
  asyncHandelere(userController.getUserProfile),
);

/**
 * @swagger
 * /api/v1/user/profile:
 *   patch:
 *     summary: Update user profile
 *     tags:
 *       - Authenticated User
 *     security:
 *       - AccessTokenAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Madhumita Das"
 *               phone:
 *                 type: string
 *                 example: "8399402938"
 *               profile_image:
 *                 type: string
 *                 format: binary
 *               bio:
 *                 type: string
 *               skills:
 *                 type: string
 *                 example: '["React","Node.js","MongoDB"]'
 *               experience:
 *                 type: string,
 *                 example: '[{"company":"ABC","designation":"Developer","startDate":"2025-01-01","currentlyWorking":true}]'
 *               prefferedLanguage:
 *                 type: string
 *                 example: 'english'
 *               socialLinks:
 *                 type: string
 *                 example: '{"github":"https://github.com/example","linkedin":"https://linkedin.com/in/example", "portfolio": "https://portfolio.com/in/example"}'
 *               notificationPreferences:
 *                 type: string
 *                 example: '{"email":true,"inApp":true}'
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       404:
 *         description: User not found
 *       400:
 *         description: Bad Request
 *       500:
 *         description: Internal Server Error
 */

router.patch(
  "/profile",
  authMiddleware.verifyToken,
  uploadMiddleware,
  validation(userValidation.updateUser),
  asyncHandelere(userController.updateUserProfile),
);

module.exports = router;
