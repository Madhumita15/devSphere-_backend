const { Server } = require("socket.io");

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
       origin: [process.env.LOCAL_FRONTEND_URL, process.env.HOST_FRONTEND_URL],
    //   credentials: true,
    },
  });

  return io;
};

module.exports = initializeSocket;