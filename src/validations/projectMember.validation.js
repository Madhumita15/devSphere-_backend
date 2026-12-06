const Joi = require("joi");

class ProjectMemberValidation{

    static createProjectMember = Joi.object({
        userId: Joi.string().required().messages({
            "string.empty": "userId is required",
            "any.required": "userId is required"

        }),
        role: Joi.string().valid("tester", "developer", "team-lead").required().messages({
            "string.empty": "Role is required",
            "any.only": "Role must be one of - tester, developer, team-lead",
            "any.required": "Role is required"

        })
    })



    static changeMemberStatus = Joi.object({
        status: Joi.string().valid("active", "inActive").required().messages({
            "string.empty": "Status is required",
            "any.only": "Status must be one of - active, inActive",
            "any.required": "Status is required"

        })
    })

}


module.exports = ProjectMemberValidation