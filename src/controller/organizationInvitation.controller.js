const { getPendingInvitationService } = require("../services/organizationInvitation.service")
const httpStatusCode = require("../utils/httpStatusCode")

class OrganizationInvitationController{
    async getPendingInitation(req, res){
        const email = req.user._email
        const {data, source} = await getPendingInvitationService(email)
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "all pending invitation fetch successfully!",
            data: data,
            source: source
        })

    }

}


module.exports = new OrganizationInvitationController()