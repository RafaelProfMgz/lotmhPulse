import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { services } from "../src/lib/services.ts";
import { publicPages } from "../src/lib/public-pages.ts";
const base = process.env.AUDIT_BASE_URL || "http://localhost:3011";
const output = resolve(".reports/lighthouse");
await mkdir(output, { recursive: true });
await mkdir(".docs/audits", { recursive: true });
const quick = process.argv.includes("--quick");
const admin = process.argv.includes("--admin");
if (
  admin &&
  (!process.env.AUDIT_ADMIN_USERNAME || !process.env.AUDIT_ADMIN_PASSWORD)
)
  throw new Error(
    "Defina credenciais locais de auditoria em AUDIT_ADMIN_USERNAME e AUDIT_ADMIN_PASSWORD.",
  );
const summaryFile = admin
  ? ".docs/audits/lighthouse-admin-summary.json"
  : ".docs/audits/lighthouse-summary.json";
const allPages = admin
  ? [
      ["/admin", "light"],
      ["/admin", "dark"],
    ]
  : quick
    ? [
        ["/", "light"],
        ["/status/github", "light"],
      ]
    : [
        "/",
        "/mapa-do-site",
        ...publicPages.map((page) => page.path),
        ...services.map((service) => `/status/${service.id}`),
      ].flatMap((path) => [
        [path, "light"],
        [path, "dark"],
      ]);
const pathsArg = process.argv.find((arg) => arg.startsWith("--paths="));
const requested = pathsArg?.slice(8).split(",");
const pages = requested
  ? allPages.filter(([path]) => requested.includes(path))
  : allPages;
if (!pages.length) throw new Error("Nenhuma página de auditoria selecionada.");
let results = [];
if (requested) {
  try {
    const previous = JSON.parse(await readFile(summaryFile, "utf8"));
    results = previous.results.filter(
      (result) =>
        !pages.some(
          ([path, theme]) => path === result.path && theme === result.theme,
        ),
    );
  } catch {}
}

for (const [path, theme] of pages) {
  const filename = resolve(
    output,
    `${path === "/" ? "home" : path.replaceAll("/", "-").slice(1)}-${theme}.json`,
  );
  const flags = `--headless=new --no-sandbox --disable-gpu${theme === "dark" ? " --force-dark-mode" : ""}`;
  await new Promise((done, reject) => {
    const child = spawn(
      process.execPath,
      [
        "node_modules/lighthouse/cli/index.js",
        new URL(path, base).toString(),
        "--quiet",
        `--chrome-flags=${flags}`,
        admin
          ? "--only-categories=performance,accessibility,best-practices"
          : "--only-categories=performance,accessibility,best-practices,seo",
        ...(admin
          ? [
              `--extra-headers=${JSON.stringify({ Authorization: "Basic " + Buffer.from(process.env.AUDIT_ADMIN_USERNAME + ":" + process.env.AUDIT_ADMIN_PASSWORD).toString("base64") })}`,
            ]
          : []),
        "--output=json",
        `--output-path=${filename}`,
      ],
      { stdio: "inherit" },
    );
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0 ? done() : reject(new Error(`Lighthouse saiu com ${code}`)),
    );
  });
  const report = JSON.parse(await readFile(filename, "utf8"));
  const scores = Object.fromEntries(
    Object.entries(report.categories).map(([id, category]) => [
      id,
      Math.round(category.score * 100),
    ]),
  );
  const failures = Object.values(report.categories).flatMap((category) =>
    category.auditRefs
      .filter(
        (ref) =>
          ref.weight > 0 &&
          report.audits[ref.id]?.score !== null &&
          report.audits[ref.id]?.score < 1,
      )
      .map((ref) => ({
        id: ref.id,
        title: report.audits[ref.id].title,
        nodes: report.audits[ref.id].details?.items
          ?.slice(0, 6)
          .map((item) => ({
            selector: item.node?.selector,
            explanation: item.node?.explanation,
          })),
      })),
  );
  const result = {
    measuredAt: report.fetchTime,
    path,
    theme,
    url: report.finalDisplayedUrl,
    version: report.lighthouseVersion,
    scores,
    metrics: {
      fcp: report.audits["first-contentful-paint"].numericValue,
      lcp: report.audits["largest-contentful-paint"].numericValue,
      tbt: report.audits["total-blocking-time"].numericValue,
      cls: report.audits["cumulative-layout-shift"].numericValue,
    },
    failures,
  };
  results.push(result);
  console.log(JSON.stringify({ path, theme, ...scores }));
  if (failures.length) console.log(JSON.stringify(failures));
  await writeFile(
    summaryFile,
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        environment:
          "Local production build; mobile emulation; default Lighthouse throttling",
        base,
        results,
      },
      null,
      2,
    ) + "\n",
  );
}
if (
  results.some(
    (result) =>
      result.scores.accessibility < 100 || (!admin && result.scores.seo < 100),
  )
)
  process.exitCode = 1;
