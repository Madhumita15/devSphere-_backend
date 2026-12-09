const Joi = require('joi')

class BugValidation {
  static createValidation = Joi.object({
    title: Joi.string().trim().required().messages({
      "string.empty": "Title is required",
      "any.required": "Title is required",
    }),
    description: Joi.string().trim().required().messages({
      "string.empty": "Description is required",
      "any.required": "Description is required",
    }),
    severity: Joi.string().valid("low", "medium", "high", "critical").required().messages({
        "string.empty": "Severity is required",
        "any.only": "Severity must be one of - low, medium, high or critical",
        "any.required": "Severity is required",
    })
  });


  static updateBugValidation = Joi.object({
      title: Joi.string().trim(),
      description: Joi.string().trim(),
      severity: Joi.string().valid("low", "medium", "high", "critical").optional({
          "any.only": "severity must be one of low, medium, high, urgent",
  
      })
    }).min(1)

  static updateStatus = Joi.object({
      status: Joi.string().valid("accepted", "rejected", "resolved", "pending").required().messages({
          "string.empty": "Status is required",
          "any.only": "Status must be one of accepted, rejected, resolved, pending",
          "any.required": "Status is required",
      }),
        rejectionReason: Joi.string().trim().optional()
      
    })
}

module.exports = BugValidation