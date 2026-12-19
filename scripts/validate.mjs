import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const required = [
  "web/tv/index.html",
  "web/controller/index.html",
  "web/shared/style.css",
  "web/shared/photo-transfer.js",
  "web/shared/rtc-photo-session.js",
  "web/shared/firebase-config.js",
  "web/shared/firebase-client.js",
  "web/shared/rtc-photo-session.js",
  "web/shared/pairing-config.js",
  "web/shared/tv.js",
  "web/shared/command-sequence.js",
  "web/controller/controller.js",
  "tests/command-sequence.test.mjs",
  "web/shared/photo-transfer.js",
  "tests/photo-transfer.test.mjs",
  "web/shared/pwa.js",
  "web/shared/icon.svg",
  "web/tv/manifest.webmanifest",
  "web/tv/sw.js",
  "web/controller/manifest.webmanifest",
  "web/controller/sw.js",
  "docs/PHASE-0.md",
  "docs/FIREBASE-SETUP.md",
  "docs/AUTH-SETUP.md",
  "docs/CLIENT-SMOKE-TEST.md",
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

for (const htmlPath of ["web/tv/index.html", "web/controller/index.html"]) {
  const html = readFileSync(resolve(root, htmlPath), "utf8");
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(https?:|data:|#)/i.test(target)) continue;
    const localTarget = target.split("?")[0].split("#")[0];
    const localPath = resolve(root, dirname(htmlPath), localTarget);
    if (!existsSync(localPath)) {
      console.error(`BROKEN LOCAL REFERENCE: ${htmlPath} -> ${target}`);
      failed = true;
    }
  }
}

const jsFiles = [
  "web/shared/firebase-config.js",
  "web/shared/firebase-client.js",
  "web/shared/rtc-photo-session.js",
  "web/shared/pairing-config.js",
  "web/shared/tv.js",
  "web/controller/controller.js",
  "web/shared/pwa.js",
  "web/tv/sw.js",
  "web/controller/sw.js",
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


for (const manifestPath of ["web/tv/manifest.webmanifest", "web/controller/manifest.webmanifest"]) {
  try {
    const manifest = JSON.parse(readFileSync(resolve(root, manifestPath), "utf8"));
    if (!manifest.name || !manifest.start_url || !manifest.scope || manifest.display !== "standalone" ||
        !Array.isArray(manifest.icons) || !manifest.icons.some((icon) => icon.src && icon.sizes)) {
      console.error(`PWA MANIFEST CHECK FAILED: ${manifestPath} is missing install metadata`);
      failed = true;
    }
  } catch (error) {
    console.error(`INVALID PWA MANIFEST: ${manifestPath}: ${error.message}`);
    failed = true;
  }
}

const tvClient = readFileSync(resolve(root, "web/shared/tv.js"), "utf8");
const controllerClient = readFileSync(resolve(root, "web/controller/controller.js"), "utf8");
if (/^import\\s+.*firebase-client/m.test(tvClient) || !tvClient.includes('await import("./firebase-client.js")')) {
  console.error("SAFETY CHECK FAILED: TV Firebase client must load lazily only inside the live-pairing path");
  failed = true;
}
if (/^import\\s+.*firebase-client/m.test(controllerClient) || !controllerClient.includes('await import("../shared/firebase-client.js")')) {
  console.error("SAFETY CHECK FAILED: phone Firebase client must load lazily only inside the live-pairing path");
  failed = true;
}

const pairingConfig = readFileSync(resolve(root, "web/shared/pairing-config.js"), "utf8");
if (!/PAIRING_ENABLED\s*=\s*true/.test(pairingConfig)) {
  console.error("PAIRING CHECK FAILED: live pairing flag is not enabled for the supervised production smoke test");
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
console.log("TV LINK static checks passed. No live Firebase connection or device test is implied.");
