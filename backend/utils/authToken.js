const jwt = require("jsonwebtoken");

const AUTH_COOKIE_NAME = "ironprep.token";
const REMEMBER_ME_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const DEFAULT_TOKEN_EXPIRY = "1h";
const REMEMBER_ME_TOKEN_EXPIRY = "30d";

const getJwtSecret = () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET must be set in backend/.env");
    }
    return process.env.JWT_SECRET;
};

const getCookieOptions = () => ({
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
});

const createAuthToken = (userId, rememberMe = false) => jwt.sign(
    { userId },
    getJwtSecret(),
    { expiresIn: rememberMe ? REMEMBER_ME_TOKEN_EXPIRY : DEFAULT_TOKEN_EXPIRY },
);

const verifyAuthToken = (token) => jwt.verify(token, getJwtSecret());

const setAuthCookie = (res, userId, rememberMe = false) => {
    const options = getCookieOptions();
    if (rememberMe) {
        options.maxAge = REMEMBER_ME_MAX_AGE_MS;
    }
    res.cookie(AUTH_COOKIE_NAME, createAuthToken(userId, rememberMe), options);
};

const clearAuthCookie = (res) => {
    res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
};

module.exports = {
    AUTH_COOKIE_NAME,
    clearAuthCookie,
    createAuthToken,
    setAuthCookie,
    verifyAuthToken,
};
