const express = require('express')
const app = express()
const router = require('./router/index')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const {RateLimiter} = require('./utils/rateLimiter')
const errorHandelere = require('./middleware/errorHandelere.middleware')
const swaggerJsDoc = require('swagger-jsdoc')
const swaggerUi = require('swagger-ui-express')
const swaggerOptions = require('../swagger.json')
const swaggerDocument = swaggerJsDoc(swaggerOptions)


const allowedOrigins = [
  process.env.HOST_FRONTEND_URL,
  process.env.LOCAL_FRONTEND_URL,
  "http://localhost:3000"
].filter(Boolean);
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  }),
);
app.use(
  helmet({
    contentSecurityPolicy: false,
    xDownloadOptions: false,
  }),
);

app.use(morgan("dev"));
app.use(RateLimiter)


app.use(express.json())
app.use(express.urlencoded({extended: true}))

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.use(router)
app.get("/", (req, res)=>{
 return res.status(200).json({
  success: true,
  message: "Backend is running"
 })
  

})


app.use(errorHandelere)

module.exports = app