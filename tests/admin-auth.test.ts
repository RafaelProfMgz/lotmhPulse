import { test } from "node:test";
import assert from "node:assert/strict";
import { authorizedAdmin } from "../src/lib/admin-auth.ts";
const header = `Basic ${Buffer.from("admin:private-test-password").toString("base64")}`;
test("admin stays closed without configured credentials", () => {
  assert.equal(authorizedAdmin(header, undefined, undefined), false);
  assert.equal(authorizedAdmin(header, "admin", undefined), false);
  assert.equal(authorizedAdmin(null, "admin", "private-test-password"), false);
});
test("only matching admin credentials are accepted", () => {
  assert.equal(authorizedAdmin(header, "admin", "private-test-password"), true);
  assert.equal(authorizedAdmin(header, "admin", "wrong-password"), false);
  assert.equal(
    authorizedAdmin(
      "Bearer private-test-password",
      "admin",
      "private-test-password",
    ),
    false,
  );
});
