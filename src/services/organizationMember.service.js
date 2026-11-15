const httpStatusCode = require('../utils/httpStatusCode')
const OrganizationMember = require('../models/organizationMember.model')
const mongoose = require('mongoose')

 const getOrganizationMemberService =  async({organizationId, userId})=>{
    console.log("organizationId", organizationId)
    const memberShip = await OrganizationMember.aggregate([
        {
            $match: {
                organizationId: new mongoose.Types.ObjectId(organizationId),
                userId: userId,
                status: "active"
            }
        },
        {
            $lookup: {
                from: "organizations",
                localField: "organizationId",
                foreignField: "_id",
                as: "organization"
            }
        },
        {
            $unwind: "$organization"
        }
    ])
console.log("memberShip", memberShip)
    if(memberShip.length === 0){
        const error = new Error("you are not a member of this organization")
        error.statusCode = httpStatusCode.FORBIDDEN
        throw error
    }
    return memberShip

}

module.exports = {getOrganizationMemberService}