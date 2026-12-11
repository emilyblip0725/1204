import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = Object.values(firebaseConfig).every(
  (value) => value && !value.startsWith("YOUR_"),
);

const app = configured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const firestore = app ? getFirestore(app, "default") : null;

window.FirebaseAuth = {
  configured,
  async signIn() {
    if (!configured) {
      throw new Error("請先在 firebase-config.js 填入 Firebase 網頁應用程式設定。");
    }
    await signInWithPopup(auth, new GoogleAuthProvider());
  },
  async signOut() {
    await signOut(auth);
  },
  async loadUserData(uid) {
    if (!auth?.currentUser || auth.currentUser.uid !== uid) {
      throw new Error("請先以這個 Google 帳戶登入，再讀取旅程資料。");
    }
    const snapshot = await getDoc(doc(firestore, "users", uid));
    return snapshot.exists() ? snapshot.data() : null;
  },
  async saveUserData(uid, trips) {
    if (!auth?.currentUser || auth.currentUser.uid !== uid) {
      throw new Error("登入狀態已變更，請重新載入後再試。");
    }
    await setDoc(doc(firestore, "users", uid), {
      uid,
      trips,
      updatedAt: serverTimestamp(),
    });
  },
};

if (auth) {
  onAuthStateChanged(auth, (user) => {
    window.onFirebaseAuthChange?.(user
      ? { uid: user.uid, name: user.displayName || user.email || "Google 使用者", email: user.email, photoURL: user.photoURL }
      : null);
  });
} else {
  window.onFirebaseAuthChange?.(null);
}
