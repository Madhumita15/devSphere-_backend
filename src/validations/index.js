const httpStatusCode = require("../utils/httpStatusCode");
const cloudinary = require("../config/cloudinary.config");
const logger = require("../utils/looger");

const validation = (schema) => {
  return async (req, res, next) => {
    logger.info("reqbody", req.body)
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
    console.log("final1body", req.body)
    console.log("values1", value)
    req.body = value;
     console.log("values2", value)
    logger.info("final body", req.body)
    next();
  };
};

module.exports = validation;
