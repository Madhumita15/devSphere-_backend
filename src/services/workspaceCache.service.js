const { getCache, setCache, delCache } = require("../utils/redisCache")

const getAllWorkspace = async({organizationId, membershipRole})=>{
    const key = `workspace:all-${organizationId}-${membershipRole}`
    return await getCache(key)

}

const setAllWorkspace = async({organizationId, data, membershipRole})=>{
    const key = `workspace:all-${organizationId}-${membershipRole}`
    return await setCache({key: key, data: data})

}

const clearAllWorkspace = async({organizationId, membershipRole})=>{
    const key = `workspace:all-${organizationId}-${membershipRole}`
    return await delCache(key)

}


const getWorkspaceById = async({organizationId, workspaceId, membershipRole})=>{
    const key = `workspace:byid-${organizationId}-${workspaceId}-${membershipRole}`
    return await getCache(key)

}

const setWorkspaceById = async({organizationId, workspaceId, data, membershipRole})=>{
     const key = `workspace:byid-${organizationId}-${workspaceId}-${membershipRole}`
    return await setCache({key: key, data: data})

}

const clearWorkspaceById = async({organizationId, workspaceId, membershipRole})=>{
     const key = `workspace:byid-${organizationId}-${workspaceId}-${membershipRole}`
    return await delCache(key)

}

module.exports = {getAllWorkspace, setAllWorkspace, clearAllWorkspace, getWorkspaceById, setWorkspaceById, clearWorkspaceById}