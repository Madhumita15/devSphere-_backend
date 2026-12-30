const express = require("express");
const router = express.Router();
const authRouter = require('../router/auth.router')
const userRouter = require('../router/user.router')
const organizationRouter = require('../router/organization.router')
const organizationMemberRouter = require('../router/organizationMember.router')
const organizationInvitationRouter = require('../router/organizationInvitation.router')
const organizationWorkspaceRouter = require('../router/workspace.router')
const organizationWorkspaceMemberRouter = require('../router/workspaceMember.router')
const organizationProjectRouter = require('../router/project.router')
const organizationProjectMemberRouter = require('../router/projectMember.router')
const organizationTaskRouter = require('../router/task.router')
const dashboardRouter = require('../router/dashboard.router')
const bugRouter = require('../router/bug.router')
const chatRouter = require('../router/chat.router')


router.use("/api/v1/auth", authRouter)
router.use("/api/v1/user", userRouter)
router.use("/api/v1", organizationRouter)
router.use("/api/v1/organization-members", organizationMemberRouter)
router.use("/api/v1", organizationInvitationRouter)
router.use("/api/v1/organizations", organizationWorkspaceRouter)
router.use("/api/v1/organizations", organizationWorkspaceMemberRouter)
router.use("/api/v1/organizations", organizationProjectRouter)
router.use("/api/v1/organizations", organizationProjectMemberRouter)
router.use("/api/v1/organizations", organizationTaskRouter)
router.use("/api/v1/organizations", dashboardRouter)
router.use("/api/v1/organizations", bugRouter)
router.use("/api/v1", chatRouter)

module.exports = router