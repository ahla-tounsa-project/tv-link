import fs from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { ref, set, update, get } from "firebase/database";

const rules = fs.readFileSync(new URL("../database.rules.json", import.meta.url), "utf8");
let env;
const sessionId = "AbCdEf0123456789_AbCdEf0123456789";

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "tv-link-rules-test",
    database: { rules }
  });
});
beforeEach(async () => {
  await env.clearDatabase();
});
after(async () => {
  await env?.cleanup();
});

function session(expiresAt = Date.now() + 120_000) {
  return { ownerUid: "tv-owner", status: "pending", expiresAt };
}

test("unauthenticated access is denied", async () => {
  const db = env.unauthenticatedContext().database();
  await assertFails(get(ref(db, `sessions/${sessionId}`)));
  await assertFails(set(ref(db, `sessions/${sessionId}`), session()));
});

test("TV can create its own short-lived session; another TV cannot read or change it", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const stranger = env.authenticatedContext("other-tv").database();
  await assertSucceeds(set(ref(owner, `sessions/${sessionId}`), session()));
  await assertSucceeds(get(ref(owner, `sessions/${sessionId}`)));
  await assertFails(get(ref(stranger, `sessions/${sessionId}`)));
  await assertFails(update(ref(stranger, `sessions/${sessionId}`), { status: "closed" }));
  await assertSucceeds(update(ref(owner, `sessions/${sessionId}`), { status: "closed" }));
});

test("phone request requires TV approval; only approved phone can send allow-listed commands", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  const secondPhone = env.authenticatedContext("phone-two").database();
  await assertSucceeds(set(ref(owner, `sessions/${sessionId}`), session()));
  await assertSucceeds(update(ref(phone, `sessions/${sessionId}`), { pendingControllerUid: "phone-one" }));
  await assertFails(update(ref(secondPhone, `sessions/${sessionId}`), { pendingControllerUid: "phone-two" }));
  await assertSucceeds(get(ref(phone, `sessions/${sessionId}`)));
  await assertFails(get(ref(secondPhone, `sessions/${sessionId}`)));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 1 } }));
  await assertSucceeds(update(ref(owner, `sessions/${sessionId}`), {
    status: "paired", controllerUid: "phone-one", pendingControllerUid: null
  }));
  await assertSucceeds(get(ref(phone, `sessions/${sessionId}`)));
  await assertSucceeds(update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 1 } }));
  await assertFails(update(ref(secondPhone, `sessions/${sessionId}`), { command: { action: "back", seq: 2 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "reboot", seq: 2 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 3 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 1.5 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 2, extra: "not-allowed" } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { ownerUid: "phone-one" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { expiresAt: Date.now() + 300_000 }));
  await assertSucceeds(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 2 } }));
  await assertSucceeds(update(ref(owner, `sessions/${sessionId}`), { status: "closed" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 3 } }));
});

test("expired sessions cannot be joined or commanded", async () => {
  const owner = env.authenticatedContext("tv-expired").database();
  const phone = env.authenticatedContext("phone-expired").database();
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-expired", status: "pending", expiresAt: Date.now() - 1,
      pendingControllerUid: "phone-expired"
    });
  });
  const expiredPairedId = "ZyXwVu9876543210_ZyXwVu9876543210";
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${expiredPairedId}`), {
      ownerUid: "tv-expired", status: "paired", expiresAt: Date.now() - 1,
      controllerUid: "phone-expired", command: { action: "start", seq: 1 }
    });
  });
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { pendingControllerUid: "phone-expired" }));
  await assertFails(update(ref(owner, `sessions/${sessionId}`), {
    status: "paired", controllerUid: "phone-expired", pendingControllerUid: null
  }));
  await assertFails(update(ref(phone, `sessions/${expiredPairedId}`), {
    command: { action: "next", seq: 2 }
  }));
  await assertSucceeds(get(ref(owner, `sessions/${sessionId}`)));
});

test("unknown session fields and invalid expiry windows are rejected", async () => {
  const owner = env.authenticatedContext("tv-invalid").database();
  await assertFails(set(ref(owner, `sessions/${sessionId}`), { ...session(), surprise: true }));
  await assertFails(set(ref(owner, `sessions/${sessionId}`), session(Date.now() + 600_000)));
  await assertFails(set(ref(owner, "sessions/short"), session()));
});
