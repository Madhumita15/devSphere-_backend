const mongoose = require('mongoose')
const logger = require('../utils/looger')

const dbCon = async()=>{
    try {
        const connection = await mongoose.connect(process.env.MONGO_URL)
        if(connection){
            logger.info("MongoDB connected successfully!")
        }else{
           logger.info('MongoDB not connected')
        }
        
    } catch (error) {
        logger.info(error)
        
    }

}

module.exports = dbCon