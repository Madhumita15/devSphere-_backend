const {
  getOrganizationMemberService,
  getOrganizationAllMembersService,
  getOrganizationMemberByIdService,
  changeOrganizationMemberRoleService,
  changeOrganizationMemberStatusService,
} = require("../services/organizationMember.service");
const httpStatusCode = require("../utils/httpStatusCode");

class OrganizationMemberController {
  //get logined in user organization id respect details
  async getOrganizationMember(req, res) {
    const userId = req.user._id;
    const { organizationId } = req.params;
    const { data, source } = await getOrganizationMemberService({
      userId,
      organizationId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization member gets successfully!",
      data: data,
      source: source,
    });
  }

  // one organization all members
  async getOrganizationAllMembers(req, res) {
    const { organizationId } = req.params;
    const userId = req.user._id;
    const userRole = req.membership.role;
    const { data, source } = await getOrganizationAllMembersService({
      userRole,
      userId,
      organizationId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization member gets successfully!",
      data: data,
      source: source,
    });
  }

  // organization member by id
  async getOrganizationMemberById(req, res) {
    const { organizationId, memberId } = req.params;
    const { data, source } = await getOrganizationMemberByIdService({
      organizationId: organizationId,
      memberId: memberId,
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization member get successfully!",
      data: data,
      source: source,
    });
  }

  //organization member change role
  async changeOrganizationMemberRole(req, res) {
    const { organizationId, memberId } = req.params;
    const { role } = req.body;
    const userRole = req.membership.role;
    const userId = req.user._id;
    const updatedOrganizationMember = await changeOrganizationMemberRoleService(
      {
        userRole,
        userId,
        organizationId: organizationId,
        memberId: memberId,
        role: role,
      },
    );
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization member role changed successfully!",
      data: updatedOrganizationMember,
    });
  }

  //organization member change status
  async changeOrganizationMemberStatus(req, res) {
    const { organizationId, memberId } = req.params;
    const { status } = req.body;
    const userRole = req.membership.role;
    const userId = req.user._id;
    const updatedOrganizationMember =
      await changeOrganizationMemberStatusService({
        userRole,
        userId,
        organizationId: organizationId,
        memberId: memberId,
        status: status,
      });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization member change status successfully!",
      data: updatedOrganizationMember,
    });
  }
}

module.exports = new OrganizationMemberController();
