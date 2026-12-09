require('dotenv').config()
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = require('./src/app')
const dbCon = require('./src/config/dbCon');
const redis = require('./src/config/redis.config');
const logger = require("./src/utils/looger")


const startServer = async()=>{
    const PORT = process.env.PORT
    await dbCon()
    // await redis.ping()
    app.listen(PORT, ()=>{
        logger.info(`app is listening http://localhost:${PORT}`)
    })


}
startServer()