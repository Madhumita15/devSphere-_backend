const { developerDashboardService, testingDashboardService } = require("../services/dashboard.service")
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

}

module.exports = new DashboardController()