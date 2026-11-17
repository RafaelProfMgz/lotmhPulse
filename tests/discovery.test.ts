import { test } from "node:test";
import assert from "node:assert/strict";
import { absoluteUrl, site } from "../src/lib/site.ts";
import { llmsText } from "../src/lib/llms.ts";
import { services, type Incident } from "../src/lib/services.ts";
import { buildRss, xmlEscape } from "../src/lib/rss.ts";
import { structuredJson } from "../src/lib/seo.ts";
test("all public catalog pages appear in the LLM documents using the configured origin", () => {
  assert.ok(llmsText().startsWith("# LotmhPulse\n\n"));
  assert.equal(new URL(absoluteUrl("/sitemap.xml")).origin, site.url);
  for (const service of services) {
    assert.ok(llmsText().includes(absoluteUrl(`/status/${service.id}`)));
    assert.ok(llmsText(true).includes(service.url));
  }
  assert.ok(llmsText(true).includes("não significa operacional"));
  assert.ok(!llmsText().includes("/api/webhooks/"));
});
test("RSS excludes unknown services, supports a service filter and escapes provider content", () => {
  const incident: Incident = {
    id: "test-1",
    service: "github",
    title: 'API <error> & "test"',
    message: "<script>alert(1)</script>",
    status: "degraded",
    createdAt: "2026-11-17T12:00:00Z",
    updatedAt: "2026-11-17T13:00:00Z",
  };
  const xml = buildRss(
    [
      incident,
      { ...incident, id: "other", service: "vercel" },
      { ...incident, service: "not-configured" },
    ],
    "github",
  );
  assert.equal((xml.match(/<item>/g) || []).length, 1);
  assert.ok(xml.includes("&lt;script&gt;"));
  assert.ok(!xml.includes("<script>"));
  assert.ok(xml.includes("Tue, 17 Nov 2026 13:00:00 GMT"));
  assert.ok(xml.includes("#incident-test-1"));
  assert.ok(!xml.includes("not-configured"));
  assert.ok(buildRss([]).includes("<channel>"));
  assert.equal(xmlEscape("a\u0000 & b"), "a &amp; b");
});
test("embedded structured data cannot close its script element", () => {
  assert.deepEqual(JSON.parse(structuredJson({ value: "<test>" })), {
    value: "<test>",
  });
  assert.ok(
    !structuredJson({ value: "</script><script>bad</script>" }).includes(
      "</script>",
    ),
  );
});
