import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const required = [
  "web/index.html",
  "web/tv/index.html",
  "web/controller/index.html",
  "web/shared/style.css",
  "web/shared/firebase-config.js",
  "web/shared/firebase-client.js",
  "web/shared/pairing-config.js",
  "web/shared/tv.js",
  "web/controller/controller.js",
  ".github/workflows/pages-preview.yml",
  "docs/PHASE-0.md",
  "docs/FIREBASE-SETUP.md",
  "docs/AUTH-SETUP.md",
  "docs/CLIENT-SMOKE-TEST.md",
  "docs/HOSTING-PREVIEW.md",
  "database.rules.json",
  "firebase.json",
  "tests/database.rules.test.mjs"
];

let failed = false;
for (const file of required) {
  if (!existsSync(resolve(root, file))) {
    console.error(`MISSING: ${file}`);
    failed = true;
  }
}

// Check every local asset/navigation reference on the landing, TV, and phone pages.
for (const htmlPath of ["web/index.html", "web/tv/index.html", "web/controller/index.html"]) {
  const html = readFileSync(resolve(root, htmlPath), "utf8");
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(https?:|data:|#|mailto:|tel:)/i.test(target)) continue;
    const localPath = resolve(root, dirname(htmlPath), target.split(/[?#]/, 1)[0]);
    if (!existsSync(localPath)) {
      console.error(`BROKEN LOCAL REFERENCE: ${htmlPath} -> ${target}`);
      failed = true;
    }
  }
}

// The preview workflow must remain explicitly manual; reject automatic triggers.
const pagesWorkflow = readFileSync(resolve(root, ".github/workflows/pages-preview.yml"), "utf8");
if (!/^on:\s*\n\s+workflow_dispatch:\s*$/m.test(pagesWorkflow) ||
    /^\s+(push|pull_request|schedule):/m.test(pagesWorkflow)) {
  console.error("PAGES SAFETY CHECK FAILED: deployment workflow must use workflow_dispatch only");
  failed = true;
}
if (!/path:\s*web\s*$/m.test(pagesWorkflow) || !/actions\/deploy-pages@v\d+/.test(pagesWorkflow)) {
  console.error("PAGES CONFIGURATION CHECK FAILED: expected static web artifact and Pages deployment step");
  failed = true;
}

const jsFiles = [
  "web/shared/firebase-config.js",
  "web/shared/firebase-client.js",
  "web/shared/pairing-config.js",
  "web/shared/tv.js",
  "web/controller/controller.js",
  "tests/database.rules.test.mjs"
];
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", resolve(root, file)], { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(`JS SYNTAX ERROR: ${file}\n${result.stderr}`);
    failed = true;
  }
}

try {
  const rules = JSON.parse(readFileSync(resolve(root, "database.rules.json"), "utf8"));
  const rootRules = rules.rules ?? {};
  if (rootRules[".read"] !== false || rootRules[".write"] !== false) {
    console.error("SAFETY CHECK FAILED: database root must deny reads and writes by default");
    failed = true;
  }
  const sessionRules = rootRules.sessions?.["$sessionId"];
  if (!sessionRules || !String(sessionRules[".write"] ?? "").includes("auth != null")) {
    console.error("SAFETY CHECK FAILED: session writes must require authentication");
    failed = true;
  }
} catch (error) {
  console.error(`INVALID DATABASE RULES JSON: ${error.message}`);
  failed = true;
}

const pairingConfig = readFileSync(resolve(root, "web/shared/pairing-config.js"), "utf8");
if (!/PAIRING_ENABLED\s*=\s*false/.test(pairingConfig)) {
  console.error("SAFETY CHECK FAILED: live pairing must remain disabled until production rules are deployed");
  failed = true;
}

const tvHtml = readFileSync(resolve(root, "web/tv/index.html"), "utf8");
if (!/id="tv-qr"/.test(tvHtml) || !/id="approve-phone"/.test(tvHtml) || !/id="end-session"/.test(tvHtml)) {
  console.error("TV PAIRING UI CHECK FAILED: QR canvas or approval control is missing");
  failed = true;
}

const controllerHtml = readFileSync(resolve(root, "web/controller/index.html"), "utf8");
if (!/type="module" src="controller\.js"/.test(controllerHtml)) {
  console.error("CONTROLLER MODULE SCRIPT NOT FOUND INSIDE EXPECTED HTML");
  failed = true;
}
if (!/<button[^>]*disabled/.test(controllerHtml)) {
  console.error("SAFETY CHECK FAILED: controller controls should remain disabled before pairing is secured");
  failed = true;
}

if (failed) process.exit(1);
console.log("TV LINK static checks passed. No live Firebase connection, Pages deployment, or device test is implied.");
