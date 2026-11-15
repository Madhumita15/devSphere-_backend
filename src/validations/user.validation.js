const Joi = require("joi")

class UserValidation{
    static  updateUser = Joi.object({
        name: Joi.string().trim(),
        phone: Joi.string().trim().pattern(/^[6-9]\d{9}$/)
    }).min(1)



}

module.exports = UserValidation