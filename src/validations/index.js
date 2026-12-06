const httpStatusCode = require("../utils/httpStatusCode");
const cloudinary = require("../config/cloudinary.config");
const logger = require("../utils/looger");

const validation = (schema) => {
  return async (req, res, next) => {
    console.log("reqbody", req.body);
    req.body = req.body || {};
    if(req.body.skills){
      try {
        // if(typeof req.body.skills === "string"){
        //   req.body.skills = req.body.skills.split(",")
        // }
        if(typeof req.body.skills === "string"){
          req.body.skills = JSON.parse(req.body.skills)
        }
        
      } catch (error) {
        try {
        if (req.file) {
          await cloudinary.uploader.destroy(req.file.filename);
        }
      } catch (error) {
        logger.error("error", error);
      }
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "skills must be an array of string",
      });
        
      }
    }
    const jsonFields = [
      "experience",
      "notificationPreferences",
      "socialLinks",
    ];

    try {
      for (const field of jsonFields) {
        if (typeof req.body[field] === "string") {
          req.body[field] = JSON.parse(req.body[field]);
        }
      }
    } catch (error) {
      try {
        if (req.file) {
          await cloudinary.uploader.destroy(req.file.filename);
        }
      } catch (error) {
        logger.error("error", error);
      }
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Invalid JSON format in request fields",
      });
    }
    console.log("reqbsldh", req.body)

    const { error, value } = schema.validate(req.body, {
      stripUnknown: true,
      abortEarly: false,
    });

    if (error) {
      if (req.file) {
        try {
          logger.info("request file", req.file);
          await cloudinary.uploader.destroy(req.file.filename);
        } catch (error) {
          logger.info("error from cloudinary", error);
        }
      }

      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        errors: error.details.map((err) => ({
          field: err.path.join("."),
          error: err.message,
        })),
      });
    }
    console.log("final1body", req.body);
    console.log("values1", value);
    req.body = value;
    console.log("values2", value);
    logger.info("final body", req.body);
    next();
  };
};

module.exports = validation;
