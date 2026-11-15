const joi = require('joi')

class AuthValidation{
    static register = joi.object({
    name: joi.string().trim().required().messages({
      "string.empty": "Name is required",
      "any.required": "Name is required",
    }),
    email: joi.string().trim().email().required().messages({
      "string.empty": "Email is required",
      "string.email": "Invalid email",
      "any.required": "Email is required",
    }),
    password: joi.string().trim().min(6).max(15).required().messages({
      "string.empty": "Password is required",
      "string.min": "Password must be at least 6",
      "string.max": "Password should not exceed 15",
      "any.required": "Password is required",
    }),
    phone: joi
      .string()
      .trim()
      .pattern(/^[6-9]\d{9}$/)
      .required()
      .messages({
        "string.empty": "Phone No is required",
        "string.pattern.base": "Please provide a 10 digit mobile number",
        "any.required": "Phone No is required",
      })
  });

  static login = joi.object({
    email: joi.string().trim().email().required().messages({
      "string.empty": "Email is required",
      "string.email": "Invalid email",
      "any.required": "Email is required",
    }),
    password: joi.string().trim().required().messages({
      "string.empty": "Password is required",
      "any.required": "Password is required",
    }),
  });

  static verifyEmail = joi.object({
    email: joi.string().trim().email().required().messages({
      "string.empty": "Email is required",
      "string.email": "Invalid email",
      "any.required": "Email is required",
    }),
    otp: joi.string().min(6).max(6).required().messages({
      "string.empty": "otp is required",
      "string.min": "otp must be at least 6 digits",
      "string.max": "otp should not exceed 6 digits",
      "any.required": "otp is required",
    }),
  });


}

module.exports = AuthValidation