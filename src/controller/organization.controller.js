const {
  createOrganizationService,
  getOrganizationsDetailsService,
  updateOrganizationService,
  changeOrganizationStatusService,
  transferOrganizationOwnerService,
  getOrganizationsByUserIdService,
} = require("../services/organization.service");
const httpStatusCode = require("../utils/httpStatusCode");

class OrganizaTionController {
  async createOrganization(req, res) {
    const ownerId = req.user._id;
    const { name, description } = req.body;
    const file = req.file;
    const { organization, memberShipId, memberShipRole } =
      await createOrganizationService({ name, description, file, ownerId });
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message: "Organization created successfully!",
      memberShipRole: memberShipRole,
      memberShipId: memberShipId,
      data: organization,
    });
  }

  async getOrganization(req, res) {
    const organizationId = req.params.organizationId;
    const { data, source } =
      await getOrganizationsDetailsService(organizationId);
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization get successfully!",
      data: data,
      source: source,
    });
  }

  async updateOrganization(req, res) {
    const organizationId = req.params.organizationId;
    const userId = req.user._id;
    const file = req.file;
    console.log("req.body", req.body, req.file)
    const { name, description } = req.body;
    const organization = await updateOrganizationService({
      file,
      userId,
      organizationId,
      name,
      description,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization updated successfully!",
      data: organization,
    });
  }

  async updateStatusOrganization(req, res) {
    const organizationId = req.params.organizationId;
    const userId = req.user._id;
    const { status } = req.body;
    const organization = await changeOrganizationStatusService({
      organizationId,
      userId,
      status,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization status updated successfully!",
      data: organization,
    });
  }

  async transferOrganizationOwner(req, res) {
    const organizationId = req.params.organizationId;
    const userId = req.user._id;
    const { transferId } = req.body;
    if (!transferId) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "transferid is required",
      });
    }
    const organization = await transferOrganizationOwnerService({
      organizationId,
      userId,
      transferId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization owner transfer ownership successfully!",
      data: organization,
    });
  }


  async getOrganizationsByUserId(req, res){
    const userId = req.user._id
    const organizations = await getOrganizationsByUserIdService(userId)
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "organizations get successfully!",
      data: organizations
    })
  }


 
}

module.exports = new OrganizaTionController();
