const { createWorkspaceService, updateWorkspaceByIdService, getWorkspaceByIdService, getAllWorkspaceService, updateWorkspaceStatusService, archivedWospaceService } = require("../services/workspace.service")
const httpStatusCode = require("../utils/httpStatusCode")

class WorkspaceController{
    async createWorkspace(req, res){
        const {name, description} = req.body
        const file = req.file
        const createdBy = req.user._id
        const organizationId = req.organization._id
        const membershipRole = req.membership.role
        const workspace = await createWorkspaceService({organizationId, file, createdBy, name, description, membershipRole})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "workspace created successfully!",
            data: workspace
        })

    }


    async updateWorkspace(req, res){
        const {name, description} = req.body
        const file = req.file
        const organizationId = req.organization._id
         const membershipRole = req.membership.role
        const {workspaceId} = req.params
        const workspace = await updateWorkspaceByIdService({organizationId,membershipRole, file, name, description, workspaceId})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "workspace updated successfully!",
            data: workspace
        })

    }


    async getAllWorkspace(req, res){
        const organizationId = req.organization._id
         const membershipRole = req.membership.role
        const {data, source} = await getAllWorkspaceService({organizationId, membershipRole})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "workspace gets successfully!",
            data: data,
            source: source
        })

    }


     async getWorkspaceById(req, res){
        const organizationId = req.organization._id
        const membershipRole = req.membership.role
        const {workspaceId} = req.params
        const {data, source} = await getWorkspaceByIdService({organizationId, membershipRole, workspaceId})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "workspace get successfully!",
            data: data,
            source: source
        })

    }


    async updateWorkspaceStatusById(req, res){
        const organizationId = req.organization._id
         const membershipRole = req.membership.role
        const {workspaceId} = req.params
        const {status} = req.body
        const workspace = await updateWorkspaceStatusService({organizationId, status, workspaceId, membershipRole})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "workspace update status successfully!",
            data: workspace
        })

    }


    async archiveWorkspace(req, res){
         const membershipRole = req.membership.role
        const organizationId = req.organization._id
        const {workspaceId} = req.params
        const workspace = await archivedWospaceService({organizationId, workspaceId, membershipRole})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "workspace archived successfully!",
            data: workspace
        })

    }

}

module.exports = new WorkspaceController()