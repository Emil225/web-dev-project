const assert = require("node:assert/strict");
const { test } = require("node:test");
process.env.JWT_SECRET = "test-jwt-secret-for-unit-tests";

const jwt = require("jsonwebtoken");
const {
    AUTH_COOKIE_NAME,
    clearAuthCookie,
    setAuthCookie,
} = require("../utils/authToken");

test("sets a protected persistent cookie with a 30-day JWT", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    let cookie;

    try {
        setAuthCookie({
            cookie(name, value, options) {
                cookie = { name, value, options };
            },
        }, 12, true);
    } finally {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }
    }

    const payload = jwt.verify(cookie.value, process.env.JWT_SECRET);
    assert.equal(cookie.name, AUTH_COOKIE_NAME);
    assert.equal(payload.userId, 12);
    assert.equal(payload.exp - payload.iat, 30 * 24 * 60 * 60);
    assert.deepEqual(cookie.options, {
        httpOnly: true,
        sameSite: "strict",
        secure: true,
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });
});

test("clears the JWT cookie using the same security attributes", () => {
    let clearedCookie;

    clearAuthCookie({
        clearCookie(name, options) {
            clearedCookie = { name, options };
        },
    });

    assert.equal(clearedCookie.name, AUTH_COOKIE_NAME);
    assert.deepEqual(clearedCookie.options, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
    });
});
