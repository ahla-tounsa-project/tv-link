// TV LINK TV-side pairing client and phone-driven home navigation.
// Live pairing is enabled only after the owner confirmed deployment of reviewed rules.
import { PAIRING_ENABLED, SESSION_LIFETIME_MS } from "./pairing-config.js";
import { moveQuizSelection } from "./quiz-navigation.js";
import { processCommandSnapshot } from "./command-sequence.js";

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
const photoPresentation = document.getElementById("photo-presentation");
const photoImage = document.getElementById("photo-image");
const closePhotoButton = document.getElementById("close-photo");
const serviceItems = Array.from(document.querySelectorAll("[data-tv-item]"));
const selectionHelp = document.getElementById("selection-help");
let selectedServiceIndex = 0;


const quizPanel = document.getElementById("quiz-panel");
const quizTitle = document.getElementById("quiz-title");
const quizQuestion = document.getElementById("quiz-question");
const quizAnswers = document.getElementById("quiz-answers");
const quizMeta = document.getElementById("quiz-meta");
const quizFeedback = document.getElementById("quiz-feedback");
const quizScore = document.getElementById("quiz-score");
const quizQuestions = [
  { q: "شنوّة أكبر كوكب في المجموعة الشمسية؟", a: ["الأرض", "المشتري", "المريخ", "الزهرة"], correct: 1, fact: "المشتري هو أكبر كواكب المجموعة الشمسية." },
  { q: "قدّاش عدد قارات العالم؟", a: ["5", "6", "7", "8"], correct: 2, fact: "التقسيم الشائع يعتمد سبع قارات." },
  { q: "شنوّة الغاز اللي تمتصّه النباتات في عملية التركيب الضوئي؟", a: ["الأكسجين", "النيتروجين", "ثاني أكسيد الكربون", "الهيدروجين"], correct: 2, fact: "النباتات تستعمل ثاني أكسيد الكربون مع الماء والضوء." },
  { q: "شنوّة عاصمة اليابان؟", a: ["سيول", "طوكيو", "بكين", "بانكوك"], correct: 1, fact: "طوكيو هي عاصمة اليابان." },
  { q: "قدّاش عدد أضلاع الشكل السداسي؟", a: ["5", "6", "7", "8"], correct: 1, fact: "الشكل السداسي عنده ستة أضلاع." }
];
let quiz = null;

function renderServiceSelection() {
  serviceItems.forEach((item, index) => item.classList.toggle("is-selected", index === selectedServiceIndex));
}

function renderQuiz() {
  if (!quiz || !quizPanel) return;
  quizPanel.hidden = false;
  const finished = quiz.index >= quizQuestions.length;
  if (finished) {
    if (quizTitle) quizTitle.textContent = "كملت التحدّي!";
    if (quizQuestion) quizQuestion.textContent = `نتيجتك: ${quiz.score} من ${quizQuestions.length}`;
    if (quizAnswers) quizAnswers.replaceChildren();
    if (quizMeta) quizMeta.textContent = "النتيجة النهائية";
    if (quizFeedback) quizFeedback.textContent = "اضغط اختيار أو ابدأ لإعادة اللعب، أو الرئيسية للرجوع.";
    if (quizScore) quizScore.textContent = `النقاط: ${quiz.score} / ${quizQuestions.length}`;
    return;
  }
  const item = quizQuestions[quiz.index];
  if (quizTitle) quizTitle.textContent = "تحدّي المعرفة";
  if (quizQuestion) quizQuestion.textContent = item.q;
  if (quizMeta) quizMeta.textContent = `السؤال ${quiz.index + 1} من ${quizQuestions.length}`;
  if (quizScore) quizScore.textContent = `النقاط: ${quiz.score}`;
  if (quizFeedback) quizFeedback.textContent = quiz.answered
    ? (quiz.lastCorrect ? `إجابة صحيحة! ${item.fact}` : `موش صحيح. ${item.fact}`)
    : "اختار إجابة بالأسهم واضغط اختيار للتأكيد.";
  if (quizAnswers) {
    quizAnswers.replaceChildren();
    item.a.forEach((answer, index) => {
      const option = document.createElement("div");
      option.className = "quiz-answer";
      if (index === quiz.selected) option.classList.add("is-selected");
      if (quiz.answered && index === item.correct) option.classList.add("is-correct");
      if (quiz.answered && index === quiz.selected && !quiz.lastCorrect) option.classList.add("is-wrong");
      option.textContent = `${index + 1}. ${answer}`;
      quizAnswers.append(option);
    });
  }
}

function startQuiz() {
  quiz = { index: 0, selected: 0, answered: false, score: 0, lastCorrect: false };
  if (document.getElementById("tv-services")) document.getElementById("tv-services").hidden = true;
  if (quizPanel) quizPanel.hidden = false;
  renderQuiz();
  setMessage("بدأت لعبة الأسئلة. جاوب من هاتفك!");
}

function exitQuiz() {
  quiz = null;
  if (quizPanel) quizPanel.hidden = true;
  if (document.getElementById("tv-services")) document.getElementById("tv-services").hidden = false;
  if (title) title.textContent = "التجربة تبدأ مع بعضنا";
  selectedServiceIndex = 1;
  renderServiceSelection();
  setMessage("رجعت للقائمة الرئيسية.");
}

function answerQuiz() {
  if (!quiz) return;
  if (quiz.index >= quizQuestions.length) { startQuiz(); return; }
  if (quiz.answered) return;
  const item = quizQuestions[quiz.index];
  quiz.lastCorrect = quiz.selected === item.correct;
  if (quiz.lastCorrect) quiz.score += 1;
  quiz.answered = true;
  renderQuiz();
  setMessage(quiz.lastCorrect ? "إجابة صحيحة!" : "الإجابة موش صحيحة. شوف التفسير على التلفزة.");
}

function advanceQuiz() {
  if (!quiz) return;
  if (quiz.index >= quizQuestions.length) { startQuiz(); return; }
  if (!quiz.answered) {
    if (quizFeedback) quizFeedback.textContent = "جاوب على السؤال قبل ما تتعدّى.";
    return;
  }
  quiz.index += 1;
  quiz.selected = 0;
  quiz.answered = false;
  quiz.lastCorrect = false;
  renderQuiz();
  if (quiz.index >= quizQuestions.length) setMessage("وفّى التحدّي! شوف نتيجتك على التلفزة.");
}

function handleRemoteCommand(action) {
  if (quiz) {
    if (action === "home" || action === "back") { exitQuiz(); return; }
    if (quiz.index >= quizQuestions.length) {
      if (action === "select" || action === "start" || action === "next") startQuiz();
      return;
    }
    if (!quiz.answered && ["left", "right", "up", "down"].includes(action)) {
      quiz.selected = moveQuizSelection(quiz.selected, action);
    }
    else if (action === "select" || action === "start") answerQuiz();
    else if (action === "next") advanceQuiz();
    renderQuiz();
    return;
  }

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
    if (selectedServiceIndex === 1) { startQuiz(); return; }
    const selected = serviceItems[selectedServiceIndex];
    const heading = selected?.querySelector("h3")?.textContent || "التجارب التفاعلية";
    if (title) title.textContent = heading;
    if (selectionHelp) selectionHelp.textContent = `تم اختيار: ${heading}. القسم هذا مازال قيد التطوير.`;
    setMessage(`اخترت ${heading}. المحتوى الفعلي للقسم مازال قيد التطوير.`);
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

  const { ensureAnonymousAuthentication, firebaseDatabase, ref, set, update, onValue, remove } = await import("./firebase-client.js");
  setMessage("نتثبتوا من هوية التلفزة...");
  const user = await ensureAnonymousAuthentication();

  const sessionId = createSessionId();
  const sessionRef = ref(firebaseDatabase, `sessions/${sessionId}`);
  let expiresAt = Date.now() + SESSION_LIFETIME_MS;
  let countdownInterval = null;
  let pendingControllerUid = null;
  let lastCommandSeq = 0;
  let hasReceivedInitialSnapshot = false;
  let sessionState = "pending";
  let photoPeer = null;
  let photoPeerStarting = false;
  let photoObjectUrl = null;
  let rtcCleanupPromise = null;
  const purgeRtcSignaling = () => {
    if (!rtcCleanupPromise) {
      rtcCleanupPromise = remove(ref(firebaseDatabase, "rtcSessions/" + sessionId))
        .catch((error) => { console.warn("TV LINK signaling cleanup:", error); });
    }
    return rtcCleanupPromise;
  };
  const closePhotoPeer = () => {
    photoPeer?.close();
    photoPeer = null;
    photoPeerStarting = false;
  };
  closePhotoButton?.addEventListener("click", () => {
    if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
    photoObjectUrl = null;
    if (photoImage) photoImage.removeAttribute("src");
    if (photoPresentation) photoPresentation.hidden = true;
  });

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
      closePhotoPeer();
      setMessage("جلسة الربط ما عادش موجودة.");
      if (approvalCard) approvalCard.hidden = true;
      if (endSessionButton) endSessionButton.hidden = true;
      if (countdownInterval !== null) window.clearInterval(countdownInterval);
      return;
    }

    const data = snapshot.val();
    const commandUpdate = processCommandSnapshot(
      data.command,
      lastCommandSeq,
      !hasReceivedInitialSnapshot
    );
    hasReceivedInitialSnapshot = true;
    lastCommandSeq = commandUpdate.lastSequence;
    if (Number.isFinite(data.expiresAt) && data.expiresAt !== expiresAt) {
      expiresAt = data.expiresAt;
      updateCountdown();
    }
    sessionState = data.status;

    if (data.status !== "paired" && Date.now() >= data.expiresAt) {
      sessionState = "expired";
      closePhotoPeer();
      setMessage("انتهت مدة رمز الربط. أعد فتح TV LINK لإنشاء جلسة جديدة.");
      if (approvalCard) approvalCard.hidden = true;
      if (qrWrap) qrWrap.hidden = true;
      if (endSessionButton) endSessionButton.hidden = true;
      return;
    }

    if (data.status === "closed") {
      closePhotoPeer();
      purgeRtcSignaling();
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
      if (!photoPeer && !photoPeerStarting && data.controllerUid) {
        photoPeerStarting = true;
        import("./rtc-photo-session.js").then(({ startTvPhotoPeer }) => startTvPhotoPeer({
          sessionId, uid: user.uid, remoteUid: data.controllerUid, database: firebaseDatabase,
          onPhoto: (blob) => {
            if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
            photoObjectUrl = URL.createObjectURL(blob);
            if (photoImage) photoImage.src = photoObjectUrl;
            if (photoPresentation) photoPresentation.hidden = false;
            setMessage("وصلت الصورة من الهاتف.");
          },
          onState: (state) => {
            if (state === "connected") purgeRtcSignaling();
            if (state === "failed" || state === "disconnected") setMessage("اتصال نقل الصورة انقطع. عاود الربط إذا لزم.");
          },
          onError: (error) => { console.error("TV LINK photo transfer:", error); setMessage("تعذّر استقبال الصورة. جرّب صورة أخرى أو أعد الربط."); }
        })).then((peer) => { if (sessionState !== "paired") peer.close(); else photoPeer = peer; photoPeerStarting = false; })
          .catch((error) => { photoPeerStarting = false; console.error(error); setMessage("تعذّر تشغيل استقبال الصور."); });
      }
      if (approvalCard) approvalCard.hidden = true;
      setMessage("الهاتف مربوط بنجاح. تنجم توا تستعمل أزرار التحكّم.");
      updateCountdown();
      if (commandUpdate.action) handleRemoteCommand(commandUpdate.action);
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
      closePhotoPeer();
      await purgeRtcSignaling();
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
