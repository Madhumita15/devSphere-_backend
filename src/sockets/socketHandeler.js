const OrganizationMessage = require("../models/OrganizationMessage.model");
const OrganizationMember = require("../models/organizationMember.model");
const {
  addUserSocket,
  getOnlineUsers,
  removeUserSocket,
} = require("./presenceManager.socket");

const registerSocketHandelers = (io) => {
  io.on("connection", async (socket) => {
    console.log("connected", socket.user._id);
    const userId = socket.user._id;
    addUserSocket(socket.id, socket.user._id);
    socket.data.organizationRooms = new Set();
    socket.on("organization:join", async (organizationId, ack) => {
      try {
        const member = await OrganizationMember.findOne({
          organizationId,
          userId: socket.user._id,
          status: "active",
        });
        if (!member) {
          return ack({
            success: false,
            message: "You are not an organization member",
          });
        }

        const roomId = `organization:${organizationId}`;
        await socket.join(roomId);
        socket.data.organizationRooms.add(roomId);
        // 1. Get all active members of this organization
        const members = await OrganizationMember.find({
          organizationId,
          status: "active",
        }).select("userId");

        // 2. Get all currently online user IDs
        const onlineUserIds = getOnlineUsers().map(String);

        // 3. Find online users who belong to this organization
        const organizationOnlineUsers = members
          .map((member) => String(member.userId))
          .filter((id) => onlineUserIds.includes(id));

        // 4. Send initial online users to the joining socket
        socket.emit("organization:presence:initial", {
          organizationId,
          onlineUsers: organizationOnlineUsers,
        });

        // 5. Notify other organization members
        socket.to(roomId).emit("organization:presence:update", {
          userId,
          status: "online",
        });

        ack({
          success: true,
          message: "Joined organization room",
        });
      } catch (error) {
        ack({
          success: false,
          message: "Unable to join organization room",
        });
      }
    });

    socket.on("organization:message:send", async (data, ack) => {
      try {
        const { organizationId, content } = data;
        console.log("content", content, organizationId);

        if (!content || !content.trim()) {
          return ack({
            success: false,
            message: "Message cannot be empty",
          });
        }

        const member = await OrganizationMember.findOne({
          organizationId,
          userId: socket.user._id,
          status: "active",
        });

        if (!member) {
          return ack({
            success: false,
            message: "You are not an organization member",
          });
        }

        const roomId = `organization:${organizationId}`;

        if (!socket.rooms.has(roomId)) {
          return ack({
            success: false,
            message: "Join the organization room first",
          });
        }

        const message = await OrganizationMessage.create({
          organizationId,
          senderId: socket.user._id,
          message: content.trim(),
        });

        const populatedMessage = await OrganizationMessage.findById(
          message._id,
        ).populate("senderId", "name profile_image");

        //broadcasting
        io.to(roomId).emit("organization:message:new", populatedMessage);

        ack({
          success: true,
          message: "Message sent successfully",
          data: populatedMessage,
        });
      } catch (error) {
        console.error("Send message error:", error);

        ack({
          success: false,
          message: "Unable to send message",
        });
      }
    });

    socket.on("disconnect", async () => {
      const userId = socket.user._id;
      console.log("Disconnected:", socket.user._id);
      // Remove this socket from presence
      const isUserOffline = removeUserSocket(socket.id, userId);
      // If another tab/device is still connected, do nothing
      if (!isUserOffline) return;
      // Find all organizations this user belongs to
      const memberships = await OrganizationMember.find({
        userId,
        status: "active",
      }).select("organizationId");


  console.log("Is user offline:", isUserOffline);
  console.log("Remaining online users:", getOnlineUsers());
      // Notify every organization
      for (const membership of memberships) {
        const roomId = `organization:${membership.organizationId}`;

        io.to(roomId).emit("organization:presence:update", {
          userId,
          status: "offline",
        });
      }
    });
  });
};

module.exports = registerSocketHandelers;
