const assert = require("node:assert/strict");
const { test } = require("node:test");
const userController = require("../controllers/userController");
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

const callUpdateMe = async (body) => {
    const originalUpdate = userModel.update;
    let changes = null;
    userModel.update = async (_id, nextChanges) => {
        changes = nextChanges;
        return { id: 7, ...nextChanges };
    };
    const response = createResponse();

    try {
        await userController.updateMe({ session: { userId: 7 }, body }, response);
    } finally {
        userModel.update = originalUpdate;
    }

    return { response, changes };
};

test("saves race dates and validated checklist choices to the user record", async () => {
    const checklistState = {
        activeDistance: "olympic",
        olympic: { goggles: true, "energy-gels": false },
    };
    const { response, changes } = await callUpdateMe({
        raceDate: "2027-06-12",
        checklistState,
    });

    assert.equal(response.statusCode, 200);
    assert.equal(changes.raceDate, "2027-06-12");
    assert.deepEqual(changes.checklistState, checklistState);
});

test("rejects impossible race dates without updating the user", async () => {
    const { response, changes } = await callUpdateMe({ raceDate: "2027-02-29" });

    assert.equal(response.statusCode, 400);
    assert.match(response.body.error, /valid date/i);
    assert.equal(changes, null);
});

test("rejects unknown checklist items without updating the user", async () => {
    const { response, changes } = await callUpdateMe({
        checklistState: { sprint: { "unknown-item": true } },
    });

    assert.equal(response.statusCode, 400);
    assert.match(response.body.error, /invalid item/i);
    assert.equal(changes, null);
});
