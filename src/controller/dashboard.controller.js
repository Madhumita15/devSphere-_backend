const { developerDashboardService, testingDashboardService, teamLeadDashboardService, getProjectManagerDashboard, getOrganizationOwnerDashboard, getOrganizationAdminDashboard } = require("../services/dashboard.service")
const httpStatusCode = require("../utils/httpStatusCode")

class DashboardController{
    async getDeveloperDashboard(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const {statistics, recentTasks, totalProjects} = await developerDashboardService({organizationId, workspaceId, userId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Dashboard gets successfully!",
            data: {
                statistics, recentTasks, totalProjects
            }
        })
    }

     async getTesterDashboard(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const {recentBugs, recentTasks, stats} = await testingDashboardService({organizationId, workspaceId, userId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Dashboard gets successfully!",
            data: {
                stats, recentTasks, recentBugs
            }
        })
    }

    async getTeamLeadDashboard(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const {stats, recentBugs, recentInReviewTasks, recentProjects, recentTasks, pendingRecentBugs} = await teamLeadDashboardService({organizationId, workspaceId, userId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Dashboard gets successfully!",
            data: {
                stats, recentBugs, recentInReviewTasks, recentProjects, recentTasks, pendingRecentBugs
            }
        })
    }


    async getProjectManagerDashboard(req, res){
        const organizationId = req.organization._id
        const workspaceId = req.workspace._id
        const userId = req.user._id
        const {statistics, recentProjects, recentTasks} = await getProjectManagerDashboard({organizationId, workspaceId, userId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Dashboard gets successfully!",
            data: {
                statistics, recentProjects, recentTasks
            }
        })
    }

    async getOwnerDashboard(req, res){
        const organizationId = req.organization._id
        const {statistics, recentProjects, recentMembers, recentInvitations} = await getOrganizationOwnerDashboard({organizationId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Dashboard gets successfully!",
            data: {
                statistics, recentProjects, recentMembers, recentInvitations
            }
        })
    }


    async getAdminDashboard(req, res){
        const organizationId = req.organization._id
        const {statistics, recentProjects, recentMembers, recentInvitations} = await getOrganizationAdminDashboard({organizationId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Dashboard gets successfully!",
            data: {
                statistics, recentProjects, recentMembers, recentInvitations
            }
        })
    }

}

module.exports = new DashboardController()