const { getUserProfileService, updateUserProfileService } = require('../services/user.service')
const httpStatusCode = require('../utils/httpStatusCode')

class UserController{
    async getUserProfile(req, res){
        const userId = req.user._id
        const {data, source} = await getUserProfileService(userId)
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "User fetched successfully!",
            source: source,
            data: {
                name: data.name,
                email: data.email,
                profile_image: data.profile_image,
                phone: data.phone,
                isEmailVerified: data.isEmailVerified
            }
        })
    }
    

    async updateUserProfile(req, res){
        const id = req.user._id
        const {name, phone} = req.body
        const file = req.file
        const data = await updateUserProfileService({id, name, phone, file})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Profile updated successfully!",
            data: {
                name: data.name,
                email: data.email,
                profile_image: data.profile_image,
                phone: data.phone,
                isEmailVerified: data.isEmailVerified
            }
        })
    }

}

module.exports = new UserController()