
const { createBugService, updateBugService, updateBugStatusService, getAllBugsByTesterService, getBugsByManagerAndTeamService } = require('../services/bug.service')
const httpStatusCode = require('../utils/httpStatusCode')

class BugController{
    async createBug(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const projectId = req.project._id
        const {taskId} = req.params
        const {severity, title, description} = req.body
        const bug = await createBugService({organizationId,workspaceId,userId,projectId,taskId,title,description,severity})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "Bug created successfully!",
            data: bug
        })

    }

    async updateBug(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const projectId = req.project._id
        const {taskId, bugId} = req.params
        const {severity, title, description} = req.body
        const bug = await updateBugService({organizationId, workspaceId, projectId, bugId, taskId, userId, severity, title, description})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Bug updated successfully!",
            data: bug
        })

    }


     async updateBugStatus(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const projectId = req.project._id
        const {taskId, bugId} = req.params
        const {status} = req.body
        const bug = await updateBugStatusService({organizationId, workspaceId, projectId, bugId, taskId, userId, status})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Bug updated status successfully!",
            data: bug
        })

    }

      async updateBugStatus(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const projectId = req.project._id
        const {taskId, bugId} = req.params
        const {status} = req.body
        const bug = await updateBugStatusService({organizationId, workspaceId, projectId, bugId, taskId, userId, status})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Bug updated status successfully!",
            data: bug
        })

    }

    async getAllBugsByTester (req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const bugs = await getAllBugsByTesterService({organizationId, workspaceId, userId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Bug gets successfully!",
            data: bugs
        })

    }

     async getAllBugsByTeamLeadAndManager (req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const bugs = await getBugsByManagerAndTeamService({organizationId, workspaceId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Bug gets successfully!",
            data: bugs
        })

    }

}

module.exports = new BugController()