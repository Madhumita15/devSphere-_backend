const Joi = require("joi");

class ProjectValidation {
  static createProjectValidation = Joi.object({
    name: Joi.string().trim().required().messages({
      "string.empty": "Name is required",
      "any.required": "Name is required",
    }),
    description: Joi.string().trim().required().messages({
      "string.empty": "Description is required",
      "any.required": "Description is required",
    }),
    startDate: Joi.date().required().messages({
      "date.base": "Start Date must be valid date",
      "any.required": "Start Date is required",

    }),
    endDate: Joi.date().greater(Joi.ref("startDate")).required().messages({
      "date.base": "End Date must be valid date",
      "date.greater": "End date must be after start date",
      "any.required": "End Date is required",

    }),
    priority: Joi.string().valid("low", "medium", "high", "urgent").required().messages({
        "any.only": "Priority must be one of low, medium, high, urgent",
        "any.required": "Priority is required"
    })
  });

  static updateProjectValidation = Joi.object({
    name: Joi.string().trim(),
    description: Joi.string().trim(),
    startDate: Joi.date().optional().messages({
        "date.base": "Start Date must be a valid date"
    }),
    endDate: Joi.date().optional().messages({
        "date.base": "End date must be a valid date"
    }),
    priority: Joi.string().valid("low", "medium", "high", "urgent").optional({
        "any.only": "Priority must be one of low, medium, high, urgent",

    })
  }).min(1)


  static updateStatusValidation = Joi.object({
    status: Joi.string().valid("active", "on-hold", "planning", "cancelled", "completed").required().messages({
      "string.empty": "Status is required",
      "any.only": "Status must be either active, planning, cancelled, completed, on-hold",
      "any.required": "Status is required",
    }),
  });
}

module.exports = ProjectValidation;
