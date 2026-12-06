const { createWorkspaceMemberService, getWorkspaceAllMembersService, changeWorkspaceMemberStatusService, changeWorkspaceMemberRoleService, getWorkspaceMemberByIdService, getMyWorkspaceService, getMyWorkspaceMembershipService   } = require("../services/workspaceMember.service")
const httpStatusCode = require("../utils/httpStatusCode")

class WorkspaceMemberController {
    async createWorkspaceMember(req, res){
        const organizationId = req.organization._id
        const assignedBy = req.membership._id
        const membershipRole = req.membership.role
        const {workspaceId} = req.params
        const {role, userId} = req.body
        const workspaceMember = await createWorkspaceMemberService({role, workspaceId, userId, organizationId, assignedBy, membershipRole})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "Workspace member created successfully!",
            data: workspaceMember
        })
    }


    async getAllWorkspaceMembers(req, res){
        const organizationId = req.organization._id
        const {workspaceId} = req.params
       const membershipRole = req.membership.role
        const {data, source} = await getWorkspaceAllMembersService({workspaceId, organizationId, membershipRole})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Workspace members gets successfully!",
            data: data,
            source: source
        })
    }

    async getWorkspaceMembersById(req, res){
        const organizationId = req.organization._id
        const {workspaceId, workspaceMemberId} = req.params
        const membershipRole = req.membership.role
        const {data, source} = await getWorkspaceMemberByIdService({workspaceMemberId, workspaceId, organizationId, membershipRole})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Workspace member get successfully!",
            data: data,
            source: source
        })
    }

    async updateWorkspaceMemberStatus(req, res){
        const organizationId = req.organization._id
        const {workspaceId, workspaceMemberId} = req.params
        const membershipRole = req.membership.role
        const {status} = req.body
        const workspaceMember = await changeWorkspaceMemberStatusService({workspaceId, organizationId, membershipRole, status, workspaceMemberId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Workspace members update status successfully!",
            data: workspaceMember
        })
    }


    async changeWorkspaceMemberRole(req, res){
        const organizationId = req.organization._id
        const {workspaceId, workspaceMemberId} = req.params
        const membershipRole = req.membership.role
        const {role} = req.body
        const workspaceMember = await changeWorkspaceMemberRoleService({workspaceId, organizationId, role, workspaceMemberId, membershipRole})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Workspace members update role successfully!",
            data: workspaceMember
        })
    }


    async getMyWorkspaces(req, res){
        const organizationId = req.organization._id
        const userId = req.user._id
        const workspaces = await getMyWorkspaceService({userId, organizationId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Workspaces get successfully!",
            data: workspaces,
        })
    }


     async getMyWorkspaceMembership(req, res){
        const organizationId = req.organization._id
        const userId = req.user._id
        const {workspaceId} = req.params
        const membership = await getMyWorkspaceMembershipService({userId, organizationId, workspaceId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Workspace membership get successfully!",
            data: membership,
        })
    }
}

module.exports = new WorkspaceMemberController()