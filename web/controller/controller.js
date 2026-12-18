// TV LINK phone controller.
// It can send commands only after the TV approves this authenticated UID.
import {
  ensureAnonymousAuthentication,
  firebaseDatabase,
  ref,
  update,
  onValue,
  get,
  getServerTimeOffset
} from "../shared/firebase-client.js";
import { PAIRING_ENABLED } from "../shared/pairing-config.js";

const status = document.getElementById("connection-status");
const buttons = Array.from(document.querySelectorAll("[data-action]"));
const sessionId = new URLSearchParams(window.location.search).get("session");

function setStatus(text) {
  if (status) status.textContent = text;
}

function setButtonsEnabled(enabled) {
  for (const button of buttons) button.disabled = !enabled;
}

async function startController() {
  setButtonsEnabled(false);
  setStatus("نتثبتوا من هوية الهاتف...");
  const user = await ensureAnonymousAuthentication();
  const serverTimeOffset = await getServerTimeOffset();
  const serverNow = () => Date.now() + serverTimeOffset;

  if (!PAIRING_ENABLED) {
    setStatus("هوية الهاتف جاهزة. الربط الحي موقوف مؤقتاً إلى حين اعتماد قواعد الحماية على Firebase.");
    return;
  }

  if (!sessionId || !/^[A-Za-z0-9_-]{32,64}$/.test(sessionId)) {
    setStatus("رمز الربط ناقص أو غير صالح. امسح رمز QR من شاشة التلفزة.");
    return;
  }

  const sessionRef = ref(firebaseDatabase, `sessions/${sessionId}`);

  // A phone can claim only an empty pending slot. If this same phone already
  // requested or completed pairing, read permission lets it safely resume.
  try {
    await update(sessionRef, { pendingControllerUid: user.uid });
  } catch (joinError) {
    try {
      const existing = await get(sessionRef);
      const data = existing.val();
      if (!data || (data.pendingControllerUid !== user.uid && data.controllerUid !== user.uid)) {
        throw joinError;
      }
    } catch {
      setStatus("تعذّر طلب الربط. تأكد من أن رمز QR مازال صالحاً وأنه ما فماش هاتف آخر يستعمله.");
      return;
    }
  }

  let currentData = null;
  let commandBusy = false;
  let paired = false;
  let expiryTimer = null;

  onValue(sessionRef, (snapshot) => {
    if (!snapshot.exists()) {
      paired = false;
      setButtonsEnabled(false);
      setStatus("جلسة الربط لم تعد موجودة.");
      return;
    }

    currentData = snapshot.val();
    if (serverNow() >= currentData.expiresAt) {
      paired = false;
      setButtonsEnabled(false);
      setStatus("انتهت مدة جلسة الربط. ارجع للتلفزة وامسح رمزاً جديداً.");
      if (expiryTimer !== null) window.clearTimeout(expiryTimer);
      return;
    }

    // Disable controls at the actual expiry time even if Firebase sends no
    // further database event. The session's server rules remain authoritative.
    if (expiryTimer === null && Number.isFinite(currentData.expiresAt)) {
      const remainingMs = Math.max(0, currentData.expiresAt - serverNow());
      expiryTimer = window.setTimeout(() => {
        paired = false;
        setButtonsEnabled(false);
        setStatus("انتهت مدة جلسة الربط. ارجع للتلفزة وامسح رمزاً جديداً.");
      }, remainingMs);
    }

    if (currentData.status === "closed") {
      paired = false;
      setButtonsEnabled(false);
      setStatus("التلفزة أنهت جلسة الربط.");
      return;
    }

    if (currentData.status === "pending" && currentData.pendingControllerUid === user.uid) {
      paired = false;
      setButtonsEnabled(false);
      setStatus("طلبك وصل للتلفزة. استنّى الموافقة من شاشة التلفزة.");
      return;
    }

    if (currentData.status === "paired" && currentData.controllerUid === user.uid) {
      paired = true;
      setButtonsEnabled(!commandBusy);
      setStatus("تم الربط بنجاح. التحكّم جاهز.");
      return;
    }

    paired = false;
    setButtonsEnabled(false);
    setStatus("هذا الهاتف غير مصرّح له بالتحكّم في الجلسة.");
  }, (error) => {
    console.error("TV LINK controller listener:", error);
    paired = false;
    setButtonsEnabled(false);
    setStatus("انقطع الاتصال أو انتهت صلاحية الجلسة.");
  });

  for (const button of buttons) {
    button.addEventListener("click", async () => {
      if (!paired || !currentData || commandBusy) return;
      if (serverNow() >= currentData.expiresAt) {
        paired = false;
        setButtonsEnabled(false);
        setStatus("انتهت مدة جلسة الربط.");
        return;
      }

      const action = button.dataset.action;
      if (!["start", "next", "back"].includes(action)) return;

      const nextSeq = Number(currentData.command?.seq || 0) + 1;
      commandBusy = true;
      setButtonsEnabled(false);
      try {
        await update(sessionRef, {
          command: { action, seq: nextSeq }
        });
        currentData.command = { action, seq: nextSeq };
        setStatus("وصل الأمر للتلفزة.");
      } catch (error) {
        console.error("TV LINK command:", error);
        setStatus("ما وصلش الأمر. استنّى شوية وعاود.");
      } finally {
        commandBusy = false;
        setButtonsEnabled(paired);
      }
    });
  }
}

startController().catch((error) => {
  console.error("TV LINK controller authentication:", error);
  setButtonsEnabled(false);
  setStatus("تعذّرت تهيئة الهاتف. تأكد من إعداد المصادقة والاتصال بالإنترنت.");
});
