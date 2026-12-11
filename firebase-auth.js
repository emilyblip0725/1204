import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = Object.values(firebaseConfig).every(
  (value) => value && !value.startsWith("YOUR_"),
);

window.FirebaseAuth = {
  configured,
  async signIn() {
    if (!configured) {
      throw new Error("請先在 firebase-config.js 填入 Firebase 網頁應用程式設定。");
    }
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    await signInWithPopup(auth, new GoogleAuthProvider());
  },
  async signOut() {
    const app = initializeApp(firebaseConfig);
    await signOut(getAuth(app));
  },
};

if (configured) {
  const app = initializeApp(firebaseConfig);
  onAuthStateChanged(getAuth(app), (user) => {
    window.onFirebaseAuthChange?.(user
      ? { uid: user.uid, name: user.displayName || user.email || "Google 使用者", email: user.email, photoURL: user.photoURL }
      : null);
  });
} else {
  window.onFirebaseAuthChange?.(null);
}
