// TV LINK TV-side pairing client and phone-driven home navigation.
// Live pairing is enabled only after the owner confirmed deployment of reviewed rules.
import { PAIRING_ENABLED, SESSION_LIFETIME_MS } from "./pairing-config.js";

const message = document.getElementById("tv-message");
const title = document.getElementById("tv-title");
const qrWrap = document.getElementById("qr-wrap");
const qrCanvas = document.getElementById("tv-qr");
const pairHelp = document.getElementById("pair-help");
const approvalCard = document.getElementById("approval-card");
const approvalMessage = document.getElementById("approval-message");
const approveButton = document.getElementById("approve-phone");
const rejectButton = document.getElementById("reject-phone");
const footer = document.getElementById("tv-footer");
const endSessionButton = document.getElementById("end-session");
const countdown = document.getElementById("session-countdown");
const renewButton = document.getElementById("renew-session");
const serviceItems = Array.from(document.querySelectorAll("[data-tv-item]"));
const selectionHelp = document.getElementById("selection-help");
let selectedServiceIndex = 0;

function renderServiceSelection() {
  serviceItems.forEach((item, index) => item.classList.toggle("is-selected", index === selectedServiceIndex));
}

function handleRemoteCommand(action) {
  const columns = 4;
  const last = Math.max(0, serviceItems.length - 1);
  if (action === "left") selectedServiceIndex = Math.max(0, selectedServiceIndex - 1);
  else if (action === "right") selectedServiceIndex = Math.min(last, selectedServiceIndex + 1);
  else if (action === "up") selectedServiceIndex = Math.max(0, selectedServiceIndex - columns);
  else if (action === "down") selectedServiceIndex = Math.min(last, selectedServiceIndex + columns);
  else if (action === "home") selectedServiceIndex = 0;
  else if (action === "next") selectedServiceIndex = Math.min(last, selectedServiceIndex + 1);
  else if (action === "back") selectedServiceIndex = Math.max(0, selectedServiceIndex - 1);
  else if (action === "start" || action === "select") {
    const selected = serviceItems[selectedServiceIndex];
    const heading = selected?.querySelector("h3")?.textContent || "التجارب التفاعلية";
    if (title) title.textContent = heading;
    if (selectionHelp) selectionHelp.textContent = `تم اختيار: ${heading}. الخدمات تتوسّع في المراحل القادمة.`;
    setMessage(`اخترت ${heading}.`);
    return;
  }
  renderServiceSelection();
  if (selectionHelp) selectionHelp.textContent = `العنصر المحدّد: ${serviceItems[selectedServiceIndex]?.querySelector("h3")?.textContent || "الرئيسية"}`;
}

function setMessage(text) {
  if (message) message.textContent = text;
}

function createSessionId() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function startTv() {
  if (!PAIRING_ENABLED) {
    setMessage("معاينة TV LINK جاهزة. الربط الحي موقوف مؤقتاً إلى حين اعتماد قواعد الحماية على Firebase.");
    if (pairHelp) pairHelp.textContent = "هذه معاينة للواجهة فقط؛ رمز الربط سيظهر بعد إكمال إعداد الجلسات الآمنة.";
    if (footer) footer.textContent = "نسخة معاينة — الربط الحي غير مفعّل";
    return;
  }

  const { ensureAnonymousAuthentication, firebaseDatabase, ref, set, update, onValue } = await import("./firebase-client.js");
  setMessage("نتثبتوا من هوية التلفزة...");
  const user = await ensureAnonymousAuthentication();

  const sessionId = createSessionId();
  const sessionRef = ref(firebaseDatabase, `sessions/${sessionId}`);
  let expiresAt = Date.now() + SESSION_LIFETIME_MS;
  let countdownInterval = null;
  let pendingControllerUid = null;
  let lastCommandSeq = 0;
  let sessionState = "pending";

  await set(sessionRef, {
    ownerUid: user.uid,
    status: "pending",
    expiresAt
  });

  const joinUrl = new URL("../controller/", window.location.href);
  joinUrl.searchParams.set("session", sessionId);

  const qr = await import("https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm");
  await qr.toCanvas(qrCanvas, joinUrl.toString(), {
    width: 220,
    margin: 1,
    errorCorrectionLevel: "M"
  });

  if (qrWrap) qrWrap.hidden = false;
  if (endSessionButton) endSessionButton.hidden = false;
  if (renewButton) renewButton.hidden = true;
  if (countdown) countdown.hidden = false;
  if (pairHelp) pairHelp.textContent = "امسح الرمز بالهاتف. التلفزة لازمها توافق قبل ما يبدأ التحكّم.";
  setMessage("نستناو في طلب ربط من الهاتف...");
  if (footer) footer.textContent = "الجلسة تبقى مفتوحة حتى إنهائها";

  const updateCountdown = () => {
    if (sessionState === "paired") {
      if (countdown) countdown.textContent = "الجلسة مفتوحة حتى تختار إنهاءها.";
      return;
    }
    const remaining = Math.max(0, expiresAt - Date.now());
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    if (countdown) countdown.textContent = remaining > 0
      ? `صلاحية رمز الربط: ${minutes}:${String(seconds).padStart(2, "0")}`
      : "انتهت صلاحية رمز الربط.";
    if (remaining === 0 && sessionState !== "closed") {
      sessionState = "expired";
      setMessage("انتهت مدة رمز الربط. أنشئ جلسة جديدة للمتابعة.");
      if (approvalCard) approvalCard.hidden = true;
      if (qrWrap) qrWrap.hidden = true;
      if (endSessionButton) endSessionButton.hidden = true;
      if (renewButton) renewButton.hidden = false;
      if (countdownInterval !== null) window.clearInterval(countdownInterval);
    }
  };
  updateCountdown();
  countdownInterval = window.setInterval(updateCountdown, 1000);
  renewButton?.addEventListener("click", () => window.location.reload());

  const stopListening = onValue(sessionRef, (snapshot) => {
    if (!snapshot.exists()) {
      sessionState = "closed";
      setMessage("جلسة الربط ما عادش موجودة.");
      if (approvalCard) approvalCard.hidden = true;
      if (endSessionButton) endSessionButton.hidden = true;
      if (countdownInterval !== null) window.clearInterval(countdownInterval);
      return;
    }

    const data = snapshot.val();
    if (Number.isFinite(data.expiresAt) && data.expiresAt !== expiresAt) {
      expiresAt = data.expiresAt;
      updateCountdown();
    }
    sessionState = data.status;

    if (data.status !== "paired" && Date.now() >= data.expiresAt) {
      sessionState = "expired";
      setMessage("انتهت مدة رمز الربط. أعد فتح TV LINK لإنشاء جلسة جديدة.");
      if (approvalCard) approvalCard.hidden = true;
      if (qrWrap) qrWrap.hidden = true;
      if (endSessionButton) endSessionButton.hidden = true;
      return;
    }

    if (data.status === "closed") {
      setMessage("تم إنهاء جلسة الربط.");
      if (approvalCard) approvalCard.hidden = true;
      if (qrWrap) qrWrap.hidden = true;
      if (endSessionButton) endSessionButton.hidden = true;
      return;
    }

    if (data.status === "pending" && data.pendingControllerUid) {
      pendingControllerUid = data.pendingControllerUid;
      if (approvalCard) approvalCard.hidden = false;
      if (approvalMessage) approvalMessage.textContent = "ثمّة هاتف يطلب الاتصال. وافق كان إذا إنت اللي مسحت الرمز.";
      setMessage("وصل طلب ربط. استنّى موافقتك.");
    } else if (data.status === "pending") {
      pendingControllerUid = null;
      if (approvalCard) approvalCard.hidden = true;
      setMessage("نستناو في طلب ربط من الهاتف...");
    } else if (data.status === "paired") {
      pendingControllerUid = null;
      if (approvalCard) approvalCard.hidden = true;
      setMessage("الهاتف مربوط بنجاح. تنجم توا تستعمل أزرار التحكّم.");
      updateCountdown();
      if (data.command && data.command.seq > lastCommandSeq) {
        lastCommandSeq = data.command.seq;
        handleRemoteCommand(data.command.action);
      }
    }
  }, (error) => {
    console.error("TV LINK session listener:", error);
    setMessage("تعذّر الاتصال بالجلسة. راجع قواعد Firebase قبل إعادة المحاولة.");
  });

  endSessionButton?.addEventListener("click", async () => {
    if (sessionState === "closed" || sessionState === "expired") return;
    endSessionButton.disabled = true;
    try {
      await update(sessionRef, { status: "closed" });
      sessionState = "closed";
      if (qrWrap) qrWrap.hidden = true;
      if (approvalCard) approvalCard.hidden = true;
      endSessionButton.hidden = true;
      setMessage("تم إنهاء الجلسة. نحضّروا رمز ربط جديد...");
      stopListening();
      // Start a fresh pending session automatically so the TV is ready for the next phone.
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error("TV LINK close session:", error);
      setMessage("تعذّر إنهاء الجلسة. أعد المحاولة.");
    } finally {
      endSessionButton.disabled = false;
    }
  });

  approveButton?.addEventListener("click", async () => {
    if (sessionState !== "pending" || !pendingControllerUid) return;
    approveButton.disabled = true;
    rejectButton.disabled = true;
    try {
      await update(sessionRef, {
        status: "paired",
        controllerUid: pendingControllerUid,
        pendingControllerUid: null
      });
    } catch (error) {
      console.error("TV LINK approve phone:", error);
      setMessage("ما نجّمتش نوافق على الهاتف. تأكد من صلاحيات الجلسة.");
    } finally {
      approveButton.disabled = false;
      rejectButton.disabled = false;
    }
  });

  rejectButton?.addEventListener("click", async () => {
    if (sessionState !== "pending" || !pendingControllerUid) return;
    approveButton.disabled = true;
    rejectButton.disabled = true;
    try {
      await update(sessionRef, { pendingControllerUid: null });
      pendingControllerUid = null;
      if (approvalCard) approvalCard.hidden = true;
      setMessage("تم رفض طلب الهاتف. رمز التلفزة مازال صالحاً لهاتف آخر.");
    } catch (error) {
      console.error("TV LINK reject phone:", error);
      setMessage("تعذّر إنهاء الجلسة. أعد المحاولة.");
    } finally {
      approveButton.disabled = false;
      rejectButton.disabled = false;
    }
  });


}

startTv().catch((error) => {
  console.error("TV LINK authentication/pairing:", error);
  setMessage("تعذّرت تهيئة التلفزة. تأكد من إعداد المصادقة والاتصال بالإنترنت.");
});
