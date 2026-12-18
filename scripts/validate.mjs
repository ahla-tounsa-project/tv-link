import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const required = [
  "web/tv/index.html",
  "web/controller/index.html",
  "web/shared/style.css",
  "web/shared/firebase-config.js",
  "web/shared/firebase-client.js",
  "web/shared/tv.js",
  "web/controller/controller.js",
  "docs/PHASE-0.md",
  "docs/FIREBASE-SETUP.md",
  "docs/AUTH-SETUP.md"
];

let failed = false;
for (const file of required) {
  if (!existsSync(resolve(root, file))) {
    console.error(`MISSING: ${file}`);
    failed = true;
  }
}

for (const htmlPath of ["web/tv/index.html", "web/controller/index.html"]) {
  const html = readFileSync(resolve(root, htmlPath), "utf8");
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(https?:|data:|#)/i.test(target)) continue;
    const localPath = resolve(root, dirname(htmlPath), target);
    if (!existsSync(localPath)) {
      console.error(`BROKEN LOCAL REFERENCE: ${htmlPath} -> ${target}`);
      failed = true;
    }
  }
}

const jsFiles = [
  "web/shared/firebase-config.js",
  "web/shared/firebase-client.js",
  "web/shared/tv.js",
  "web/controller/controller.js"
];
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", resolve(root, file)], { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(`JS SYNTAX ERROR: ${file}\n${result.stderr}`);
    failed = true;
  }
}

const rules = JSON.parse(readFileSync(resolve(root, "database.rules.json"), "utf8"));\nconst rootRules = rules.rules ?? {};\nif (rootRules[".read"] !== false || rootRules[".write"] !== false) {\n  console.error("SAFETY CHECK FAILED: database root must deny reads and writes by default");\n  failed = true;\n}\nif (!rootRules.sessions || !rootRules.sessions["$sessionId"] || !String(rootRules.sessions["$sessionId"][".write"] ?? "").includes("auth != null")) {\n  console.error("SAFETY CHECK FAILED: session writes must require authentication");\n  failed = true;\n}\n\nconst controllerHtml = readFileSync(resolve(root, "web/controller/index.html"), "utf8");
if (!/type="module" src="controller\.js"/.test(controllerHtml)) {
  console.error("CONTROLLER MODULE SCRIPT NOT FOUND INSIDE EXPECTED HTML");
  failed = true;
}
if (!/<button[^>]*disabled/.test(controllerHtml)) {
  console.error("SAFETY CHECK FAILED: controller controls should remain disabled before pairing is secured");
  failed = true;
}

if (failed) process.exit(1);
console.log("TV LINK static checks passed. No live Firebase connection or device test is implied.");
