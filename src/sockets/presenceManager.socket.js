
// Map {
//   "user-123" => Set([
//     "socket-101",
//     "socket-102"
//   ]),

//   "user-456" => Set([
//     "socket-201"
//   ])
// }

const onlineUsers = new Map()



//add user connection
const addUserSocket = (socketId, userId)=>{
    if(!onlineUsers.has(userId)){
        onlineUsers.set(userId, new Set())
    }

    onlineUsers.get(userId).add(socketId)

}


const removeUserSocket = (socketId, userId)=>{
    const userSockets = onlineUsers.get(userId)
    if(!userSockets) return false;
    userSockets.delete(socketId)

    if(userSockets.size === 0){
        onlineUsers.delete(userId)
        return true
    }
    return false

}


const isOnlineUser = (userId)=>{
    return onlineUsers.has(userId)

}


const getOnlineUsers = ()=>{
    return [...onlineUsers.keys()]
}

module.exports = {addUserSocket, removeUserSocket, isOnlineUser, getOnlineUsers}