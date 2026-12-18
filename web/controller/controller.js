// TV LINK phone controller.
// It can send commands only after the TV approves this authenticated UID.
import { PAIRING_ENABLED } from "../shared/pairing-config.js";

const status = document.getElementById("connection-status");
const buttons = Array.from(document.querySelectorAll("[data-action]"));
const sessionId = new URLSearchParams(window.location.search).get("session");
const countdown = document.getElementById("session-countdown");

function setStatus(text) {
  if (status) status.textContent = text;
}

function setButtonsEnabled(enabled) {
  for (const button of buttons) button.disabled = !enabled;
}

async function startController() {
  setButtonsEnabled(false);

  if (!PAIRING_ENABLED) {
    setStatus("معاينة TV LINK جاهزة. الربط الحي موقوف مؤقتاً؛ أزرار التحكّم غير مفعّلة في هذه النسخة.");
    return;
  }

  const { ensureAnonymousAuthentication, firebaseDatabase, ref, update, onValue, get } = await import("../shared/firebase-client.js");
  setStatus("نتثبتوا من هوية الهاتف...");
  const user = await ensureAnonymousAuthentication();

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
      setStatus("تعذّر طلب الربط. يمكن الجلسة مربوطة بتلفون آخر؛ انهي الجلسة من التلفزة وامسح رمز QR جديد.");
      return;
    }
  }

  let currentData = null;
  let commandBusy = false;
  let paired = false;
  let expiryTimer = null;
  let countdownInterval = null;

  onValue(sessionRef, (snapshot) => {
    if (!snapshot.exists()) {
      paired = false;
      setButtonsEnabled(false);
      if (countdownInterval !== null) window.clearInterval(countdownInterval);
      setStatus("جلسة الربط لم تعد موجودة.");
      return;
    }

    currentData = snapshot.val();
    if (expiryTimer !== null) window.clearTimeout(expiryTimer);
    if (countdownInterval !== null) { window.clearInterval(countdownInterval); countdownInterval = null; }
    if (currentData.status !== "paired" && Date.now() >= currentData.expiresAt) {
      paired = false;
      setButtonsEnabled(false);
      if (countdownInterval !== null) window.clearInterval(countdownInterval);
      setStatus("انتهت مدة جلسة الربط. ارجع للتلفزة وأنشئ جلسة جديدة.");
      if (expiryTimer !== null) window.clearTimeout(expiryTimer);
      return;
    }

    // Disable controls at the actual expiry time even if Firebase sends no
    // further database event. The session's server rules remain authoritative.
    if (currentData.status === "paired") {
      if (countdown) countdown.textContent = "الجلسة مفتوحة حتى تنهيها التلفزة.";
    } else if (Number.isFinite(currentData.expiresAt)) {
      const updateCountdown = () => {
        const remaining = Math.max(0, currentData.expiresAt - Date.now());
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        if (countdown) countdown.textContent = remaining > 0
          ? `الوقت المتبقي للجلسة: ${minutes}:${String(seconds).padStart(2, "0")}`
          : "انتهت صلاحية الجلسة.";
        if (remaining === 0 && countdownInterval !== null) {
          window.clearInterval(countdownInterval);
          countdownInterval = null;
        }
      };
      updateCountdown();
      countdownInterval = window.setInterval(updateCountdown, 1000);
    }

    if (currentData.status !== "paired" && Number.isFinite(currentData.expiresAt)) {
      const remainingMs = Math.max(0, currentData.expiresAt - Date.now());
      expiryTimer = window.setTimeout(() => {
        paired = false;
        setButtonsEnabled(false);
        setStatus("انتهت مدة رمز الربط. ارجع للتلفزة وأنشئ جلسة جديدة.");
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
      setStatus("تم الربط بنجاح. الجلسة مستمرة حتى إنهائها من التلفزة.");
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

      const action = button.dataset.action;
      if (!["start", "next", "back", "up", "down", "left", "right", "select", "home"].includes(action)) return;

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
