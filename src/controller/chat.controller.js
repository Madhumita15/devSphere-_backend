const { getOrganizationChatService } = require("../services/chat.service")
const httpStatusCode = require("../utils/httpStatusCode")

class ChatController{
    async getOrganizationChatController(req, res){
        const {organizationId} = req.params
        const messages = await getOrganizationChatService(organizationId)
        return res.status(httpStatusCode.OK).json({
            success: true,
            data: messages
        })
    }

}

module.exports = new ChatController()