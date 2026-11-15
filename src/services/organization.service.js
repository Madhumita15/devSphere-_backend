const Organization = require("../models/organization.model");
const { clearOrganizationCache } = require("./organizationCache.service");
const OrganizationMember = require('../models/organizationMember.model');
const { clearOrganizationMemberCache } = require("./organizationMemberCache.service");
const mongoose = require('mongoose');
const httpStatusCode = require("../utils/httpStatusCode");
const cloudinary = require('../config/cloudinary.config')

const createOrganizationService = async ({
  name,
  description,
  file,
  ownerId,
}) => {
  

  const session = await mongoose.startSession()
  try{
    await session.startTransaction()
    const existingOrganization = await Organization.findOne({
    name: name,
    ownerId: ownerId,
  }).session(session)
    if (existingOrganization) {
      if(file){
        await cloudinary.uploader.destroy(existingOrganization.logo_public_id)
      }
    const error = new Error("organization with this name already created");
    error.statusCode = httpStatusCode.BAD_REQUEST;
    throw error;
  }

  const newOrganization = new Organization({
    name: name,
    ownerId: ownerId,
    description: description,
    organization_logo: file ? file.path : null,
    logo_public_id: file ? file.filename : null,
  });

  const organization = await newOrganization.save({session});

  const newOrganizationMember = new OrganizationMember({
    userId: ownerId,
    organizationId: organization._id,
    role: "organization-owner"
  })

  const organizationMember = await newOrganizationMember.save({session})
  await session.commitTransaction()
  await clearOrganizationMemberCache()
  await clearOrganizationCache();
  return {organization, memberShipRole: organizationMember.role, memberShipId: organizationMember._id};

  }catch(error){
    await session.abortTransaction()
    throw error

  }finally{
    await session.endSession()
  }
  
};

module.exports = { createOrganizationService };
