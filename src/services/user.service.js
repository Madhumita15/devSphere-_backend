const { getUserCache, setUserCache, clearUserCache } = require("./userCache.service")
const User = require('../models/user.model')
const httpStatusCode = require("../utils/httpStatusCode")
const cloudinary = require('../config/cloudinary.config')

const getUserProfileService = async(userId)=>{
    const userCache = await getUserCache(userId)
    if(userCache){
        return {data: user, source: "redis"}
    }

    const user = await User.findById(userId)
    if(!user){
        const error = new Error("User not found")
        error.statusCode = httpStatusCode.NOT_FOUND
        throw error

    } 

    await setUserCache(user)
    return {data: user, source: "mongoDB"}

}


const updateUserProfileService = async({name, phone, file, id})=>{
    const user = await User.findById(id)

    user.name = name ?? user.name
    user.phone = phone ?? user.phone
    if(file){
        if(user.profile_image){
             await cloudinary.uploader.destroy(user.profile_public_id)

        }
       
        user.profile_image = file.filename
        user.profile_public_id = file.path 
    }

    await user.save()
    await clearUserCache({userId: user._id})

    return user



}


module.exports = {getUserProfileService, updateUserProfileService}