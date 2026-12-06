const Joi = require("joi");

class WorkspaceValidation {
  static createWorkspaceValidation = Joi.object({
    name: Joi.string().trim().required().messages({
      "string.empty": "Name is required",
      "any.required": "Name is required",
    }),
    description: Joi.string().trim(),
  });

  static updateWorkspaceValidation = Joi.object({
    name: Joi.string().trim(),
    description: Joi.string().trim(),
  });

  static updateStatusValidation = Joi.object({
    status: Joi.string().valid("active", "inActive").required().messages({
      "string.empty": "Status is required",
      "any.only": "Status must be either active or inActive",
      "any.required": "Status is required",
    }),
  });
}

module.exports = WorkspaceValidation;
