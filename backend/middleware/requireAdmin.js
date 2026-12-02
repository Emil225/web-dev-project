const requireAuth = require("./requireAuth");
const { sendError } = require("../utils/validation");

const requireAdmin = (req, res, next) => requireAuth(req, res, () => {
    if (!req.auth.user.isAdmin) {
        return sendError(res, 403, "Administrator access required");
    }

    return next();
});

module.exports = requireAdmin;
