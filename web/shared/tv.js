// TV LINK phase-zero screen.
// Firebase web configuration is stored separately in firebase-config.js.
// Live pairing remains disabled until authentication and session rules are verified.
"use strict";
const message = document.getElementById("tv-message");
if (message) {
  message.textContent = "تم إعداد مشروع Firebase. نكملوا توا حماية الجلسات قبل تشغيل الربط.";
}
