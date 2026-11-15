const { createOrganizationService } = require("../services/organization.service")
const httpStatusCode = require("../utils/httpStatusCode")

class OrganizaTionController{
    async createOrganization(req, res){
        const ownerId = req.user._id
        const {name, description} = req.body
        const file = req.file
        const  {organization, memberShipId, memberShipRole} = await createOrganizationService({name, description, file, ownerId})
        return res.status(httpStatusCode.CREATED).json({
            success: true,
            message: "Organization created successfully!",
            memberShipRole: memberShipRole,
            memberShipId: memberShipId,
            data: organization
        })
    }

}

module.exports = new OrganizaTionController()