// TV LINK Firebase client bootstrap.
// Uses only the public web-app configuration. Never place service-account keys here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getDatabase, ref, child, set, update, onValue, get, remove } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firebaseDatabase = getDatabase(firebaseApp);
export { ref, child, set, update, onValue, get, remove };

// Anonymous authentication gives each browser installation a Firebase UID.
// Database access remains denied until reviewed rules are deliberately deployed.
export async function ensureAnonymousAuthentication() {
  if (firebaseAuth.currentUser) return firebaseAuth.currentUser;
  const credential = await signInAnonymously(firebaseAuth);
  return credential.user;
}
