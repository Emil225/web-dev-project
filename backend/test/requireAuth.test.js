const assert = require("node:assert/strict");
const { test } = require("node:test");
const jwt = require("jsonwebtoken");
process.env.JWT_SECRET = "test-jwt-secret-for-unit-tests";

const { AUTH_COOKIE_NAME, createAuthToken } = require("../utils/authToken");
const requireAuth = require("../middleware/requireAuth");
const userModel = require("../models/userModel");

const createResponse = () => ({
    statusCode: 200,
    body: null,
    status(statusCode) {
        this.statusCode = statusCode;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

const callRequireAuth = async (token, user) => {
    const originalGetById = userModel.getById;
    userModel.getById = async () => user;
    const response = createResponse();
    let nextCalled = false;

    try {
        await requireAuth(
            { cookies: token ? { [AUTH_COOKIE_NAME]: token } : {} },
            response,
            () => { nextCalled = true; },
        );
    } finally {
        userModel.getById = originalGetById;
    }

    return { response, nextCalled };
};

test("rejects an invalid JWT", async () => {
    const { response, nextCalled } = await callRequireAuth("not-a-token", { id: 1 });

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("rejects an expired JWT", async () => {
    const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET, { expiresIn: "-1s" });
    const { response, nextCalled } = await callRequireAuth(token, { id: 1 });

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("rejects a JWT when its account no longer exists", async () => {
    const { response, nextCalled } = await callRequireAuth(createAuthToken(1), null);

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("attaches the authenticated user id before continuing", async () => {
    const user = { id: 1, isAdmin: false };
    const token = createAuthToken(user.id);
    let authenticatedUserId = null;
    const originalGetById = userModel.getById;
    userModel.getById = async () => user;
    const request = { cookies: { [AUTH_COOKIE_NAME]: token } };

    try {
        await requireAuth(
            request,
            createResponse(),
            () => { authenticatedUserId = request.auth.userId; },
        );
    } finally {
        userModel.getById = originalGetById;
    }

    assert.equal(authenticatedUserId, user.id);
});
