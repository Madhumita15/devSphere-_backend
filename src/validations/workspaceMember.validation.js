const Joi = require("joi");

class WorkspaceMemberValidation{

    static createMember = Joi.object({
        userId: Joi.string().required().messages({
            "string.empty": "userId is required",
            "any.required": "userId is required"

        }),
        role: Joi.string().valid("tester", "developer", "team-lead", "project-manager").required().messages({
            "string.empty": "Role is required",
            "any.only": "Role must be one of - tester, developer, team-lead, project-manager",
            "any.required": "Role is required"

        })
    })



    static changeRole = Joi.object({
        role: Joi.string().valid("tester", "developer", "team-lead", "project-manager").required().messages({
            "string.empty": "Role is required",
            "any.only": "Role must be one of - tester, developer, team-lead, project-manager",
            "any.required": "Role is required"

        })
    })

    static changeStatus = Joi.object({
        status: Joi.string().valid("active", "inActive").required().messages({
            "string.empty": "Status is required",
            "any.only": "Status must be one of - active, inActive",
            "any.required": "Status is required"

        })
    })

}

module.exports = WorkspaceMemberValidation