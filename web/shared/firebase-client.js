// TV LINK Firebase client bootstrap.
// Uses only the public web-app configuration. Never place service-account keys here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getDatabase, ref, set, update, onValue, get } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firebaseDatabase = getDatabase(firebaseApp);
export { ref, set, update, onValue, get };

// Anonymous authentication gives each browser installation a Firebase UID.
// Database access remains denied until reviewed rules are deliberately deployed.
export async function ensureAnonymousAuthentication() {
  if (firebaseAuth.currentUser) return firebaseAuth.currentUser;
  const credential = await signInAnonymously(firebaseAuth);
  return credential.user;
}

// Use Firebase's server-time offset so client expiry UI agrees with RTDB rules.
export async function getServerTimeOffset() {
  const snapshot = await get(ref(firebaseDatabase, ".info/serverTimeOffset"));
  const offset = snapshot.val();
  if (typeof offset !== "number" || !Number.isFinite(offset)) {
    throw new Error("Firebase server time offset is unavailable");
  }
  return offset;
}
