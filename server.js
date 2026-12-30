require('dotenv').config()
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = require('./src/app')
const dbCon = require('./src/config/dbCon');
const logger = require("./src/utils/looger")
const http = require('http')
const server = http.createServer(app)
const initializeSocket = require('./src/config/socket')
const io = initializeSocket(server)
const socketAuth = require('./src/middleware/socketAuth.middleware')
const registerHandelers = require('./src/sockets/socketHandeler')



io.use(socketAuth)
registerHandelers(io)
// This stores your Socket.IO instance inside the Express application.
app.set("io", io) 




const startServer = async()=>{
    const PORT = process.env.PORT
    await dbCon()
    // await redis.ping()
    server.listen(PORT, ()=>{
        logger.info(`app is listening http://localhost:${PORT}`)
    })


}
startServer()