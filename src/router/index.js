const express = require("express");
const router = express.Router();
const authRouter = require('../router/auth.router')
const userRouter = require('../router/user.router')
const organizationRouter = require('../router/organization.router')
const organizationMemberRouter = require('../router/organizationMember.router')
const organizationInvitationRouter = require('../router/organizationInvitation.router')


router.use("/api/v1/auth", authRouter)
router.use("/api/v1/user", userRouter)
router.use("/api/v1", organizationRouter)
router.use("/api/v1", organizationMemberRouter)
router.use("/api/v1", organizationInvitationRouter)

module.exports = router