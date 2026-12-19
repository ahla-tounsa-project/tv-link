import fs from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { ref, set, update, get, remove } from "firebase/database";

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

async function expectSuccess(label, operation) {
  try {
    return await assertSucceeds(operation);
  } catch (error) {
    throw new Error(`Expected success failed at: ${label}`, { cause: error });
  }
}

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
  await expectSuccess("TV closes session", update(ref(owner, `sessions/${sessionId}`), { status: "closed" }));
});

test("phone request requires TV approval; only approved phone can send allow-listed commands", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  const secondPhone = env.authenticatedContext("phone-two").database();
  await expectSuccess("TV creates session", set(ref(owner, `sessions/${sessionId}`), session()));
  await expectSuccess("phone submits pairing request", update(ref(phone, `sessions/${sessionId}`), { pendingControllerUid: "phone-one" }));
  await assertFails(update(ref(secondPhone, `sessions/${sessionId}`), { pendingControllerUid: "phone-two" }));
  await expectSuccess("requesting phone reads pending session", get(ref(phone, `sessions/${sessionId}`)));
  await assertFails(get(ref(secondPhone, `sessions/${sessionId}`)));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 1 } }));
  await expectSuccess("TV approves requested phone", update(ref(owner, `sessions/${sessionId}`), {
    status: "paired", controllerUid: "phone-one", pendingControllerUid: null
  }));
  await expectSuccess("approved phone reads paired session", get(ref(phone, `sessions/${sessionId}`)));
  await expectSuccess("approved phone sends first command", update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 1 } }));
  await assertFails(update(ref(secondPhone, `sessions/${sessionId}`), { command: { action: "back", seq: 2 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "reboot", seq: 2 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 3 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 1.5 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 2, extra: "not-allowed" } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { ownerUid: "phone-one" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { expiresAt: Date.now() + 300_000 }));
  await expectSuccess("approved phone sends next sequential command", update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 2 } }));
  await expectSuccess("approved phone navigates the TV service menu", update(ref(phone, `sessions/${sessionId}`), { command: { action: "right", seq: 3 } }));
  await expectSuccess("approved phone selects a TV service", update(ref(phone, `sessions/${sessionId}`), { command: { action: "select", seq: 4 } }));
  await expectSuccess("approved phone returns to TV home", update(ref(phone, `sessions/${sessionId}`), { command: { action: "home", seq: 5 } }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "factory-reset", seq: 6 } }));
  await expectSuccess("TV closes paired session", update(ref(owner, `sessions/${sessionId}`), { status: "closed" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 3 } }));
});

test("TV can decline a phone request and accept a different phone", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const firstPhone = env.authenticatedContext("phone-declined").database();
  const nextPhone = env.authenticatedContext("phone-approved").database();
  await assertSucceeds(set(ref(owner, `sessions/${sessionId}`), session()));
  await assertSucceeds(update(ref(firstPhone, `sessions/${sessionId}`), { pendingControllerUid: "phone-declined" }));
  await expectSuccess("TV declines request but keeps session pending", update(ref(owner, `sessions/${sessionId}`), { pendingControllerUid: null }));
  await assertSucceeds(get(ref(owner, `sessions/${sessionId}`)));
  await assertFails(get(ref(firstPhone, `sessions/${sessionId}`)));
  await expectSuccess("another phone can request after decline", update(ref(nextPhone, `sessions/${sessionId}`), { pendingControllerUid: "phone-approved" }));
  await expectSuccess("TV approves the next phone", update(ref(owner, `sessions/${sessionId}`), {
    status: "paired", controllerUid: "phone-approved", pendingControllerUid: null
  }));
  await expectSuccess("approved phone can send command", update(ref(nextPhone, `sessions/${sessionId}`), { command: { action: "start", seq: 1 } }));
});

test("expired pending sessions cannot be joined, but paired sessions remain active", async () => {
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
  await assertSucceeds(update(ref(phone, `sessions/${expiredPairedId}`), {
    command: { action: "next", seq: 2 }
  }));
  await assertSucceeds(get(ref(owner, `sessions/${sessionId}`)));
});

test("unknown session fields and invalid expiry windows are rejected", async () => {
  const owner = env.authenticatedContext("tv-invalid").database();
  await assertFails(set(ref(owner, `sessions/${sessionId}`), { ...session(), surprise: true }));
  await assertFails(set(ref(owner, `sessions/${sessionId}`), { ...session(), controllerUid: "forged-phone" }));
  await assertFails(set(ref(owner, `sessions/${sessionId}`), { ...session(), pendingControllerUid: "forged-phone" }));
  await assertFails(set(ref(owner, `sessions/${sessionId}`), { ...session(), command: { action: "next", seq: 1 } }));
  await assertFails(set(ref(owner, `sessions/${sessionId}`), session(Date.now() + 600_000)));
  await assertFails(set(ref(owner, "sessions/short"), session()));
});


test("owner and phone cannot rewrite protected session identity or lifecycle fields", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  const stranger = env.authenticatedContext("phone-two").database();

  await assertSucceeds(set(ref(owner, `sessions/${sessionId}`), session()));
  await assertSucceeds(update(ref(phone, `sessions/${sessionId}`), { pendingControllerUid: "phone-one" }));
  await assertSucceeds(update(ref(owner, `sessions/${sessionId}`), {
    status: "paired", controllerUid: "phone-one", pendingControllerUid: null
  }));

  await assertFails(update(ref(owner, `sessions/${sessionId}`), { expiresAt: Date.now() + 240_000 }));
  await assertFails(update(ref(owner, `sessions/${sessionId}`), { controllerUid: "phone-two" }));
  await assertFails(update(ref(owner, `sessions/${sessionId}`), { ownerUid: "phone-two" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { status: "closed" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { ownerUid: "phone-two" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { expiresAt: Date.now() + 240_000 }));
  await assertFails(update(ref(stranger, `sessions/${sessionId}`), { pendingControllerUid: "phone-two" }));
  await assertFails(update(ref(stranger, `sessions/${sessionId}`), { status: "closed" }));
});


test("paired session remains active past the QR expiry until the TV owner closes it", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  const stranger = env.authenticatedContext("other-phone").database();
  const expiredAt = Date.now() - 60_000;
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "paired", expiresAt: expiredAt,
      controllerUid: "phone-one", command: { action: "start", seq: 1 }
    });
  });
  await assertSucceeds(get(ref(phone, `sessions/${sessionId}`)));
  await assertSucceeds(update(ref(phone, `sessions/${sessionId}`), { command: { action: "next", seq: 2 } }));
  await assertFails(get(ref(stranger, `sessions/${sessionId}`)));
  await assertFails(update(ref(stranger, `sessions/${sessionId}`), { command: { action: "back", seq: 3 } }));
  await assertSucceeds(update(ref(owner, `sessions/${sessionId}`), { status: "closed" }));
  await assertFails(update(ref(phone, `sessions/${sessionId}`), { command: { action: "back", seq: 3 } }));
});


test("a new phone can pair in a fresh TV session after the previous phone is revoked", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const oldPhone = env.authenticatedContext("phone-old").database();
  const newPhone = env.authenticatedContext("phone-new").database();
  const oldSessionId = "OldSession0123456789_OldSession0123456789";
  const newSessionId = "NewSession0123456789_NewSession0123456789";

  await assertSucceeds(set(ref(owner, `sessions/${oldSessionId}`), session()));
  await assertSucceeds(update(ref(oldPhone, `sessions/${oldSessionId}`), { pendingControllerUid: "phone-old" }));
  await assertSucceeds(update(ref(owner, `sessions/${oldSessionId}`), {
    status: "paired", controllerUid: "phone-old", pendingControllerUid: null
  }));
  await assertSucceeds(update(ref(oldPhone, `sessions/${oldSessionId}`), {
    command: { action: "start", seq: 1 }
  }));

  await assertSucceeds(update(ref(owner, `sessions/${oldSessionId}`), { status: "closed" }));
  await assertFails(update(ref(oldPhone, `sessions/${oldSessionId}`), {
    command: { action: "next", seq: 2 }
  }));

  await assertSucceeds(set(ref(owner, `sessions/${newSessionId}`), session()));
  await assertSucceeds(update(ref(newPhone, `sessions/${newSessionId}`), { pendingControllerUid: "phone-new" }));
  await assertSucceeds(update(ref(owner, `sessions/${newSessionId}`), {
    status: "paired", controllerUid: "phone-new", pendingControllerUid: null
  }));
  await assertSucceeds(update(ref(newPhone, `sessions/${newSessionId}`), {
    command: { action: "start", seq: 1 }
  }));
  await assertFails(update(ref(oldPhone, `sessions/${newSessionId}`), {
    command: { action: "next", seq: 2 }
  }));
});


test("WebRTC offer and answer signaling is restricted to the paired phone and TV owner", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  const stranger = env.authenticatedContext("phone-two").database();
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "paired", expiresAt: Date.now() + 120_000,
      controllerUid: "phone-one"
    });
  });

  const offer = { type: "offer", sdp: "v=0\\r\\nexample-offer" };
  const answer = { type: "answer", sdp: "v=0\\r\\nexample-answer" };
  await assertSucceeds(set(ref(phone, `rtcSessions/${sessionId}/offer`), offer));
  await assertSucceeds(get(ref(owner, `rtcSessions/${sessionId}/offer`)));
  await assertFails(get(ref(stranger, `rtcSessions/${sessionId}/offer`)));
  await assertFails(set(ref(stranger, `rtcSessions/${sessionId}/offer`), offer));
  await assertSucceeds(set(ref(owner, `rtcSessions/${sessionId}/answer`), answer));
  await assertSucceeds(get(ref(phone, `rtcSessions/${sessionId}/answer`)));
  await assertFails(get(ref(stranger, `rtcSessions/${sessionId}/answer`)));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/answer`), answer));
});

test("WebRTC signaling rejects malformed, oversized, duplicate, and unexpected data", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "paired", expiresAt: Date.now() + 120_000,
      controllerUid: "phone-one"
    });
  });

  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "answer", sdp: "x" }));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "offer", sdp: "x".repeat(12_001) }));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "offer", sdp: "x", extra: true }));
  await assertSucceeds(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "offer", sdp: "valid" }));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "offer", sdp: "replacement" }));

  const candidate = { candidate: "candidate:1 1 udp 1 192.0.2.1 1234 typ host", sdpMid: "0", sdpMLineIndex: 0 };
  await assertSucceeds(set(ref(phone, `rtcSessions/${sessionId}/ice/phone-one/0`), candidate));
  await assertSucceeds(get(ref(owner, `rtcSessions/${sessionId}/ice/phone-one`)));
  await assertFails(get(ref(phone, `rtcSessions/${sessionId}/ice/phone-one`)));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/ice/phone-one/1`), { ...candidate, candidate: "x".repeat(2049) }));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/ice/phone-one/2`), { ...candidate, surprise: true }));
  await assertFails(set(ref(owner, `rtcSessions/${sessionId}/ice/phone-one/forged`), candidate));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/ice/phone-two/forged`), candidate));
});

test("pending and closed sessions cannot use WebRTC signaling", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "pending", expiresAt: Date.now() + 120_000,
      pendingControllerUid: "phone-one"
    });
  });
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "offer", sdp: "pending" }));
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "closed", expiresAt: Date.now() + 120_000,
      controllerUid: "phone-one"
    });
  });
  await assertFails(set(ref(owner, `rtcSessions/${sessionId}/answer`), { type: "answer", sdp: "closed" }));
});


test("ICE candidate storage is capped per sender and unreadable by strangers", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  const stranger = env.authenticatedContext("phone-two").database();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.database();
    await set(ref(db, `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "paired", expiresAt: Date.now() + 120_000,
      controllerUid: "phone-one"
    });
    const candidates = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [
      String(i),
      { candidate: `candidate:${i}`, sdpMid: "0", sdpMLineIndex: 0 }
    ]));
    await set(ref(db, `rtcSessions/${sessionId}/ice/phone-one`), candidates);
  });
  await assertFails(get(ref(stranger, `rtcSessions/${sessionId}/ice/phone-one`)));
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/ice/phone-one/64`), {
    candidate: "candidate:65", sdpMid: "0", sdpMLineIndex: 0
  }));
});


test("expired pending sessions cannot create WebRTC signaling", async () => {
  const phone = env.authenticatedContext("phone-one").database();
  const owner = env.authenticatedContext("tv-owner").database();
  await env.withSecurityRulesDisabled(async (context) => {
    await set(ref(context.database(), `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "pending", expiresAt: Date.now() - 1000,
      pendingControllerUid: "phone-one"
    });
  });
  await assertFails(set(ref(phone, `rtcSessions/${sessionId}/offer`), { type: "offer", sdp: "expired" }));
  await assertFails(set(ref(owner, `rtcSessions/${sessionId}/answer`), { type: "answer", sdp: "expired" }));
});


test("only the TV owner can purge signaling metadata after pairing", async () => {
  const owner = env.authenticatedContext("tv-owner").database();
  const phone = env.authenticatedContext("phone-one").database();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.database();
    await set(ref(db, `sessions/${sessionId}`), {
      ownerUid: "tv-owner", status: "paired", expiresAt: Date.now() + 120_000,
      controllerUid: "phone-one"
    });
    await set(ref(db, `rtcSessions/${sessionId}`), {
      offer: { type: "offer", sdp: "offer" },
      answer: { type: "answer", sdp: "answer" }
    });
  });
  await assertFails(remove(ref(phone, `rtcSessions/${sessionId}`)));
  await assertSucceeds(remove(ref(owner, `rtcSessions/${sessionId}`)));
});
