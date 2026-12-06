const {
  getPendingInvitationService,
  getAllInvitationService,
  changeOrganizationInvitationStatusService,
  revokeOrgainzationInvitationService,
  resendOrgainzationPendingInvitationService,
  sendInvitationService,
  getOrganizationInvitationByTokenService,
} = require("../services/organizationInvitation.service");
const httpStatusCode = require("../utils/httpStatusCode");
const { sendOrganizationInvitation } = require("../utils/sendMail");

class OrganizationInvitationController {
  //get allpending invitations for the particualr user from all organization
  async getPendingInvitation(req, res) {
    const email = req.user.email;
    console.log("email", email)
    const { data, source } = await getPendingInvitationService(email);
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "all pending invitation fetch successfully!",
      data: data,
      source: source,
    });
  }

  //send organization invitation mail by admin or owner
  async sendInivationMail(req, res) {
    const organizationId = req.params.organizationId;
    const invitedBy = req.user._id
    const { role, email } = req.body;
    const organizationInvitation = await sendInvitationService({
      role,
      email,
      organizationId,
      invitedBy,
    });
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message: "Organization invitation send successfully!",
      data: organizationInvitation,
    });
  }

  //get all invitation for this particular organization
  async getAllInvitation(req, res) {
    const organizationId = req.params.organizationId;
    const { data, source } = await getAllInvitationService(organizationId);
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization invitation gets successfully!",
      data: data,
      source: source,
    });
  }

  //update invitation request by users for accept or reject
  async updateInvitationStatus(req, res) {
    const {organizationId, invitationId} = req.params;
    const { status } = req.body;
    const userId = req.user._id;
    const updateInvitation = await changeOrganizationInvitationStatusService({
      organizationId,
      status,
      userId,
      invitationId
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization invitation status updated successfully!",
      data: updateInvitation,
    });
  }

  async revokInvitation(req, res) {
    const { organizationId, invitationId } = req.params;
    const updatedInvitation = await revokeOrgainzationInvitationService({
      invitationId,
      organizationId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization invitation revoked successfully!",
      data: updatedInvitation,
    });
  }

  async resendOrgainzationPendingInvitation(req, res){
    const { organizationId, invitationId } = req.params;
    const updatedInvitation = await resendOrgainzationPendingInvitationService({
      invitationId,
      organizationId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization invitation resend successfully!",
      data: updatedInvitation,
    });

  }


  async getOrganizationInvitationByToken(req, res){
    const token = req.params.token
    const organizationInvitation = await getOrganizationInvitationByTokenService(token)
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization gets successfully!",
      data: organizationInvitation
    })
  }
}

module.exports = new OrganizationInvitationController();
