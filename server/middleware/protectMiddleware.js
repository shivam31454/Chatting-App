// TO VERIFY THE USER 

const jwt = require("jsonwebtoken");
const User = require("../models/userModel")
const asyncHandler = require("express-async-handler")

const protect = asyncHandler(
    async (req,res,next) =>{
        let token ;
        // if token has been send in authorization
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ) {
                try {
                    token = req.headers.authorization.split(" ")[1];
                    
                    // DECODE TOKEN
                    const decoded = jwt.verify(token,process.env.JWT_SECRET)
                    req.user = await User.findById(decoded.id).select("-password")
                    if (!req.user) {
                        res.status(401);
                        throw new Error("Not authorized, user not found");
                    }
                    return next()
                } catch (error) {
                    res.status(401);
                    throw new Error("Not authorized, token failed")
                }
        }

        if (!token) {
            res.status(401);
            throw new Error("Not authorized, no token")
        }
    }
)

module.exports = protect