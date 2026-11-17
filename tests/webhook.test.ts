import { test } from "node:test";
import assert from "node:assert/strict";
import { authorized, parseWebhook } from "../src/lib/webhook.ts";
test("reject missing or wrong webhook credentials", () => {
  assert.equal(authorized(null, "secret"), false);
  assert.equal(authorized("Bearer secret", undefined), false);
  assert.equal(authorized("Bearer wrong", "secret"), false);
  assert.equal(authorized("Bearer secret", "secret"), true);
});
test("accept only validated normalized events", () => {
  const event = {
    id: "incident-1",
    title: "API latency",
    message: "Investigating",
    status: "degraded",
  };
  assert.deepEqual(parseWebhook(event), event);
  for (const payload of [
    null,
    {},
    { ...event, status: "broken" },
    { ...event, id: "" },
    { ...event, message: "x".repeat(5001) },
  ])
    assert.throws(() => parseWebhook(payload));
});
