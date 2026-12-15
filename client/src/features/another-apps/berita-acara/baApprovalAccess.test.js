import assert from "node:assert/strict";
import test from "node:test";

import { canUserDecideBaApproval } from "./baApprovalAccess.js";

const record = { status: "pending" };
const approval = {
  status: "pending",
  step: { role: "verificator" },
  pic: { id: 27 },
};

test("only the assigned verificator can act on the current pending step", () => {
  assert.equal(canUserDecideBaApproval(record, approval, "27", true), true);
  assert.equal(canUserDecideBaApproval(record, approval, 28, true), false);
  assert.equal(canUserDecideBaApproval(record, approval, 27, false), false);
  assert.equal(
    canUserDecideBaApproval(record, { ...approval, status: "approved" }, 27, true),
    false,
  );
  assert.equal(
    canUserDecideBaApproval({ status: "rejected" }, approval, 27, true),
    false,
  );
});
