const {
  getOrganizationMemberService,
  getOrganizationAllMembersService,
  getOrganizationMemberByIdService,
  changeOrganizationMemberRoleService,
  changeOrganizationMemberStatusService,
  organizationAllMembersService,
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
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 5
    const skip = (page - 1) * limit
    // const {name, status} = req.query
    const userRole = req.membership.role;
    const { data, source, totalMember, totalPages,  } = await getOrganizationAllMembersService({
      userRole,
      userId,
      organizationId,
      limit,
      skip,
      // name,
      // status
    });
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization members get successfully!",
      data: data,
      source: source,
      totalMember: totalMember,
      totalPages: totalPages,
      currentPage: page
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


  async organizationAllMembers(req, res){
    const {organizationId} = req.params
    const members = await organizationAllMembersService(organizationId)
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Organization members get successfully!",
      data: members
    })
  }
}





module.exports = new OrganizationMemberController();
