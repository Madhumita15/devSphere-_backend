const { getOrganizationMemberService } = require("../services/organizationMember.service")
const httpStatusCode = require("../utils/httpStatusCode")

class OrganizationMemberController{
    async getOrganizationMember(req, res){
        const userId = req.user._id
        const {organizationId} = req.params
        const memberShip = await getOrganizationMemberService({userId, organizationId})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Organization member gets successfully!",
            data: memberShip
        })


    }

}

module.exports = new OrganizationMemberController()