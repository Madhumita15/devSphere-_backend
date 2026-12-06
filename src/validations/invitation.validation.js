const joi = require("joi");

class InvitationValidation {
  static createInvitation = joi.object({
    email: joi.string().email().required().messages({
      "string.empty": "Email is required",
      "any.required": "Email is required",
    }),
    role: joi
      .string()
      .valid(
        "developer",
        "tester",
        "project-manager",
        "team-lead",
        "organization-admin",
      )
      .required()
      .messages({
        "string.empty": "Role is required",
        "any.only":
          "Role maus be one of - developer, tester, project-manager, team-lead, organization-admin",
        "any.required": "Role is required",
      })
  });


  static updateStatus = joi.object({
    status: joi.string().valid("accepted", "rejected").required().messages({
        "string.empty": "Status is required",
        "any.only": "Status must be one of accepted or rejected",
        "any.required": "Status is required",
    })
    
  })
}

module.exports = InvitationValidation;
