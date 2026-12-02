const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const { AUTH_COOKIE_NAME, verifyAuthToken } = require("../utils/authToken");
const { sendError } = require("../utils/validation");

const requireAuth = async (req, res, next) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME];

    if (typeof token !== "string" || token.length === 0) {
        return sendError(res, 401, "Please log in first");
    }

    let payload;
    try {
        payload = verifyAuthToken(token);
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return sendError(res, 401, "Please log in first");
        }
        throw error;
    }

    if (!Number.isSafeInteger(payload.userId) || payload.userId < 1) {
        return sendError(res, 401, "Please log in first");
    }

    const user = await userModel.getById(payload.userId);
    if (!user) {
        return sendError(res, 401, "Please log in first");
    }

    req.auth = { userId: user.id, user };
    return next();
};

module.exports = requireAuth;
