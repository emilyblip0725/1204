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
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-check.js";
import { appCheckSiteKey, assistantGroundingEnabled, firebaseConfig } from "./firebase-config.js";

const configured = Object.values(firebaseConfig).every(
  (value) => value && !value.startsWith("YOUR_"),
);

const app = configured ? initializeApp(firebaseConfig) : null;
const validAppCheckKey = appCheckSiteKey && !appCheckSiteKey.startsWith("YOUR_");
let ai = null;
let aiSetupMessage = "Firebase App Check 尚未設定，AI 服務尚未啟用。";
if (app && validAppCheckKey) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
    ai = getAI(app, {
      backend: new GoogleAIBackend(),
      useLimitedUseAppCheckTokens: true,
    });
    aiSetupMessage = "";
  } catch (error) {
    aiSetupMessage = `Firebase App Check 初始化失敗：${error.message}`;
  }
}
const auth = app ? getAuth(app) : null;
const firestore = app ? getFirestore(app, "default") : null;

window.FirebaseAuth = {
  configured,
  currentUser: null,
  assistantAiReady: Boolean(ai),
  assistantAiSetupMessage: aiSetupMessage,
  assistantGroundingEnabled,
  createAssistantModel(mode = "chat", location = null) {
    if (!ai) throw new Error(aiSetupMessage || "Firebase AI Logic 尚未設定。請稍後再試。");
    const tools = [];
    const options = {
      model: "gemini-3.8-flash",
      systemInstruction: "你是繁體中文旅遊規劃助理。回答清楚、友善、精簡，優先利用使用者提供的旅程資料；沒有即時查證工具時，不要假裝已查到最新營業時間、價格、交通或附近地標。不要捏造來源或精確距離。安排行程時給出分日建議並提醒旅客確認實際交通與營業狀態。",
      generationConfig: { temperature: 0.55, maxOutputTokens: 1100 },
    };
    if (assistantGroundingEnabled && mode === "maps") {
      tools.push({ googleMaps: { enableWidget: false } });
      if (location?.latitude != null && location?.longitude != null) {
        options.toolConfig = {
          retrievalConfig: {
            latLng: { latitude: location.latitude, longitude: location.longitude },
            languageCode: "zh-TW",
          },
        };
      }
    } else if (assistantGroundingEnabled && mode === "search") {
      tools.push({ googleSearch: {} });
    }
    if (tools.length) options.tools = tools;
    return getGenerativeModel(ai, options);
  },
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
    const appUser = user
      ? { uid: user.uid, name: user.displayName || user.email || "Google 使用者", email: user.email, photoURL: user.photoURL }
      : null;
    window.FirebaseAuth.currentUser = appUser;
    window.onFirebaseAuthChange?.(appUser);
  });
} else {
  window.FirebaseAuth.currentUser = null;
  window.onFirebaseAuthChange?.(null);
}
