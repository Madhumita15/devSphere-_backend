const jwt = require('jsonwebtoken')

const crypto = require("crypto");

const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const generateAccessToken = ({user, sessionId})=>{
    const accessToken = jwt.sign({
        _id: user._id,
        sid: sessionId
    }, process.env.JWT_ACCESS_SECRET_KEY, {expiresIn: '1d'})
    return accessToken
}


const generateRefreshToken = ({user, sessionId})=>{
    const refreshToken = jwt.sign({
        _id: user._id,
        sid: sessionId
    }, process.env.JWT_REFRESH_SECRET_KEY, {expiresIn: '30d'})
    return refreshToken
}

module.exports = {generateAccessToken, generateRefreshToken, hashRefreshToken}