const Joi = require("joi");

class TaskValidation {
  static createTaskValidation = Joi.object({
    title: Joi.string().trim().required().messages({
      "string.empty": "Title is required",
      "any.required": "Title is required",
    }),
    description: Joi.string().trim().required().messages({
      "string.empty": "Description is required",
      "any.required": "Description is required",
    }),
    startDate: Joi.date().required().messages({
      "date.base": "Start Date must be valid date",
      "any.required": "Start Date is required",
    }),
    dueDate: Joi.date().greater(Joi.ref("startDate")).required().messages({
      "date.base": "Due Date must be valid date",
      "date.greater": "Due date must be after start date",
      "any.required": "Due Date is required",
    }),
    priority: Joi.string()
      .valid("low", "medium", "high", "urgent")
      .required()
      .messages({
        "any.only": "Priority must be one of low, medium, high, urgent",
        "any.required": "Priority is required",
      })
  });

  static updateTaskValidation = Joi.object({
    title: Joi.string().trim(),
    description: Joi.string().trim(),
    startDate: Joi.date().optional().messages({
      "date.base": "Start Date must be a valid date",
    }),
    dueDate: Joi.date().optional().messages({
      "date.base": "Due date must be a valid date",
    }),
    priority: Joi.string().valid("low", "medium", "high", "urgent").optional({
      "any.only": "Priority must be one of low, medium, high, urgent",
    }),
  }).min(1);

  static updateStatusValidation = Joi.object({
    status: Joi.string()
      .valid(
        "todo",
        "in-progress",
        "in-review",
        "changes-requested",
        "testing",
        "completed",
        "on-hold",
      )
      .required()
      .messages({
        "string.empty": "Status is required",
        "any.only":
          "Status must be either todo, in-progress, in-review, changes-requested, testing, completed, on-hold",
        "any.required": "Status is required",
      }),
  });
}

module.exports = TaskValidation;
