const Organization = require("../models/organization.model");
const httpStatusCode = require("../utils/httpStatusCode");
const OrganizationMember = require("../models/organizationMember.model");

class OrganizationMiddleware {
  static async verifyOrganizationMiddleware(req, res, next) {
    try {
      const { organizationId } = req.params;

      const organization = await Organization.findById(organizationId);
      if (!organization) {
        return res.status(httpStatusCode.FORBIDDEN).json({
          success: false,
          message: "Organization is not available",
        });
      }
      const membership = await OrganizationMember.findOne({
        organizationId,
        userId: req.user._id,
        status: "active",
      });

      if (!membership) {
        return res.status(httpStatusCode.FORBIDDEN).json({
          success: false,
          message: "You are not an active member of this organization",
        });
      }

      const isOwner = organization.ownerId.toString() === req.user._id.toString();

      if (!isOwner && organization.status !== "active") {
        return res.status(httpStatusCode.FORBIDDEN).json({
          success: false,
          message: "Organization is currently inactive",
        });
      }

      req.organization = organization;
      req.membership = membership;

      next();
    } catch (error) {
      throw error;
    }
  }

  static rolecheck(...roles) {
    return (req, res, next) => {
      if (!req.membership || !roles.includes(req.membership.role)) {
        return res.status(httpStatusCode.FORBIDDEN).json({
          success: false,
          message: "You don't have permission to perform this action",
        });
      }
      next();
    };
  }
}

module.exports = OrganizationMiddleware;
