const Joi = require("joi");

class OrganizationValidation {
  static createValidation = Joi.object({
    name: Joi.string().trim().required().messages({
      "string.empty": "Name is required",
      "any.required": "Name is required",
    }),
    description: Joi.string().trim().required().messages({
      "string.empty": "Description is required",
      "any.required": "Description is required",
    }),
  });

  static updateValidation = Joi.object({
    name: Joi.string().trim(),
    description: Joi.string().trim(),
  });

   static updateStatusValidation = Joi.object({
    status: Joi.string().valid("active", "inActive").required().messages({
      "string.empty": "Status is required",
      "any.only": "Status must be either active or inActive",
      "any.required": "Status is required"
    })
  });
}

module.exports = OrganizationValidation;
