import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const loadCommonJs = createRequire(import.meta.url);

const root = process.cwd();
const output = fs.mkdtempSync(path.join(os.tmpdir(), "beyond-ui-check-"));
try {
  execFileSync(
    path.join(root, "node_modules/.bin/tsc"),
    [
      "lib/redesign/getFooterContent.ts",
      "lib/redesign/data/services.data.ts",
      "--module",
      "commonjs",
      "--target",
      "es2020",
      "--skipLibCheck",
      "--esModuleInterop",
      "--outDir",
      output,
    ],
    { stdio: "inherit" },
  );
  const load = (name) => loadCommonJs(path.join(output, name + ".js")).default;
  const services = load("data/services.data");
  const footer = load("getFooterContent");
  assert.equal(services.length, 7);
  assert.equal(services[0].slug, "ai-business-automation");
  const projects = JSON.parse(fs.readFileSync("scripts/projects.seed.json", "utf8"));
  assert.equal(new Set(projects.map((project) => project.slug)).size, projects.length);
  for (const { url } of projects.flatMap((p) => [p.logo, p.cover, p.hero, ...p.blocks.flatMap((b) => b.media)]))
    assert.ok(fs.existsSync(path.join(root, "public", url)), `seed: missing ${url}`);
  assert.equal(footer().columns.length, 3);

  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const file = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(file) : [file];
    });
  const files = [...walk("components/redesign"), ...walk("lib/redesign"), ...walk("app/(site)")];
  const migrated = files.filter((file) => !file.endsWith("ContactForm.tsx") && !file.endsWith("actions.ts"));
  for (const file of migrated) {
    if (!/\.(tsx?|css)$/.test(file)) continue;
    const source = fs.readFileSync(file, "utf8");
    if (!file.endsWith(".data.ts")) assert.ok(source.split("\n").length <= 151, `${file}: over 150 lines`);
    assert.ok(!/style=\{\{/.test(source), `${file}: inline styles`);
    assert.ok(
      !/\b(?:bg|text|w|h|p|m|gap|grid-cols|leading|tracking)-\[/.test(source),
      `${file}: arbitrary utility value`,
    );
    for (const match of source.matchAll(/"(\/images\/[^"]+)"/g)) {
      assert.ok(fs.existsSync(path.join(root, "public", match[1])), `${file}: missing ${match[1]}`);
    }
  }
  console.log(
    "Redesign checks passed: launch projects, service order, footer columns, asset references and frontend rules.",
  );
} finally {
  fs.rmSync(output, { recursive: true, force: true });
}
