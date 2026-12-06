const Joi = require("joi");

class OrganizationMemberValidation{
    static changeRole = Joi.object({
        role: Joi.string().valid("organization-admin", "tester", "developer", "team-lead", "project-manager").required().messages({
            "string.empty": "Role is required",
            "any.only": "Role must be one of - organization-admin, tester, developer, team-lead, project-manager",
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

module.exports = OrganizationMemberValidation