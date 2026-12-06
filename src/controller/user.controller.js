const { getUserProfileService, updateUserProfileService } = require('../services/user.service')
const httpStatusCode = require('../utils/httpStatusCode')

class UserController{
    async getUserProfile(req, res){
        const userId = req.user._id
        const {data, source} = await getUserProfileService(userId)
        console.log("userprofile". data)
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "User fetched successfully!",
            source: source,
            data: {
                _id: data._id,
                name: data.name,
                email: data.email,
                profile_image: data.profile_image,
                phone: data.phone,
                isEmailVerified: data.isEmailVerified,
                skills: data.skills,
                experience: data.experience,
                prefferedLanguage: data.prefferedLanguage,
                notificationPreferences: data.notificationPreferences,
                socialLinks: data.socialLinks,
                bio: data.bio
            }
        })
    }
    

    async updateUserProfile(req, res){
        const id = req.user._id
        const {name, phone, skills, prefferedLanguage, notificationPreferences, experience, socialLinks, bio } = req.body
        console.log("req.body", req.body)
        const file = req.file
        const data = await updateUserProfileService({id, name, phone, file, skills, prefferedLanguage, notificationPreferences, experience, socialLinks, bio})
        return res.status(httpStatusCode.OK).json({
            success: true,
            message: "Profile updated successfully!",
            data: {
                name: data.name,
                email: data.email,
                profile_image: data.profile_image,
                phone: data.phone,
                isEmailVerified: data.isEmailVerified,
                skills: data.skills,
                experience: data.experience,
                prefferedLanguage: data.prefferedLanguage,
                notificationPreferences: data.notificationPreferences,
                socialLinks: data.socialLinks,
                bio: data.bio

            }
        })
    }

}

module.exports = new UserController()