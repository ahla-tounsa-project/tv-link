// TV LINK phone controller bootstrap.
"use strict";
import { ensureAnonymousAuthentication } from "../shared/firebase-client.js";

const status = document.getElementById("connection-status");
if (status) {
  status.textContent = "نتثبتوا من هوية الهاتف...";
  ensureAnonymousAuthentication()
    .then(() => {
      status.textContent = "هوية الهاتف جاهزة. استنى موافقة التلفزة؛ أزرار التحكّم مازالت متوقفة للحماية.";
    })
    .catch((error) => {
      console.error("TV LINK authentication setup:", error);
      status.textContent = "المصادقة لم تتفعّل بعد. يلزم تفعيل تسجيل الدخول المجهول في Firebase.";
    });
}
