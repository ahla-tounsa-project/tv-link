// TV LINK phase-zero screen.
// Firebase client authentication is separate from database authorization.
// Pairing and database access remain disabled until reviewed rules are deployed.
import { ensureAnonymousAuthentication } from "./firebase-client.js";

const message = document.getElementById("tv-message");
if (message) {
  message.textContent = "نتثبتوا من هوية التلفزة...";
  ensureAnonymousAuthentication()
    .then(() => {
      message.textContent = "هوية التلفزة جاهزة. ربط الهاتف مازال متوقف حتى نكملوا حماية الجلسات.";
    })
    .catch((error) => {
      console.error("TV LINK authentication setup:", error);
      message.textContent = "المصادقة ما تفعّلتش. يلزم تفعيل تسجيل الدخول المجهول في Firebase.";
    });
}
