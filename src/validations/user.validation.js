const Joi = require("joi")

class UserValidation{
    static  updateUser = Joi.object({
        name: Joi.string().trim(),
        phone: Joi.string().trim().pattern(/^[6-9]\d{9}$/),
        skills: Joi.array().items(Joi.string().trim()),
        experience: Joi.array().items(
            Joi.object({
            company: Joi.string().trim(),
            designation: Joi.string().trim(),
            startDate: Joi.date(),
            endDate: Joi.date().allow(null),
            currentlyWorking: Joi.boolean()
        })
        ),
        socialLinks: Joi.object({
            github: Joi.string().allow(""),
            linkdin: Joi.string().allow(""),
            portfolio: Joi.string().allow("")
        }),
        bio: Joi.string().trim(),
        prefferedLanguage: Joi.string().trim(),
        notificationPreferences: Joi.object({
            email: Joi.boolean(),
            inApp: Joi.boolean()
        })


    }).min(1)



}

module.exports = UserValidation