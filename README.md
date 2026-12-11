# 漫遊｜旅程規劃工作室

原生 HTML、CSS、JavaScript 旅程規劃介面。使用 Firebase Authentication 提供 Google 登入，並將登入者的旅程存入 Cloud Firestore。

## Firebase 專案

- 專案：`shixu-schedule-task`
- Web app：拾序 GitHub Pages
- Firestore：`default` Enterprise 資料庫（asia-east1）
- Google 登入供應商與 `emilyblip0725.github.io` 網域已在 Firebase 啟用／授權。
- Web app 設定位於 `firebase-config.js`。Firebase Web API key 是用戶端設定值；Firestore Security Rules 才是資料存取保護。

## Firestore 資料與存取

- 每個 Firebase Auth UID 對應一份 `users/{uid}` 文件，文件內含該帳戶的 `trips` 清單與伺服器時間戳記。
- 旅程文件只允許已登入且 UID 與文件路徑相同的帳戶讀寫；集合列舉和其他帳戶資料皆拒絕。
- 同一個 Firebase 專案已有 `/users/{uid}/tasks`、`events`、`categories` 私人資料。本次規則保留其既有欄位驗證與 UID 專屬存取；其他未列出的集合與子集合仍拒絕。
- 每個帳戶最多 20 趟旅程；用戶端會在資料超過約 700 KB 時停止儲存，預留 Firestore 文件大小空間。
- 第一次登入時，若此網站瀏覽器仍有舊版 `localStorage` 旅程，會將其遷移到登入帳戶的 Firestore 文件，確認寫入後才移除舊快取。新瀏覽器不會載入公開範例旅程。
- 跨帳戶分享與免登入偏好邀請暫未啟用，避免繞過所有者權限規則。

## AI 旅程小幫手

- 登入後可從右下角懸浮圖標開啟對話視窗；對話暫存在目前瀏覽器記憶體，不會寫進 Firestore。
- 送出問題時會提供 Google Gemini 使用者的問題，以及目前旅程的目的地、日期與已排定站點（含名稱、時間與交通方式）；不會自動傳送同行者姓名或地址。對話只存在目前瀏覽器記憶體。
- Firebase AI Logic 已整合 Gemini Developer API SDK；呼叫功能須先在 Firebase Console 接受 Gemini API 附加服務條款、啟用 AI Logic，並註冊 reCAPTCHA Enterprise App Check 網站金鑰至 `firebase-config.js`。
- `assistantGroundingEnabled` 預設為 `false`。Google Maps 附近搜尋與 Google Search 即時查證尚未啟用；這些查詢需要啟用付費帳務方案，並可能超過每月免費搜尋額度後計費。未啟用時，介面會阻擋這類查詢，不會送出。

## 發布 Firestore Security Rules

`firestore.rules` 是此資料結構的安全規則原型，`firebase.json` 已指向規則檔。現行規則已透過 Firebase Console 發布至 `default` 資料庫，並保留原有 tasks、events、categories 規則。後續更新可在已登入 Firebase CLI 的環境執行 `firebase deploy --only firestore:rules`。

規則採每位使用者一份文件，並驗證所有者 UID、頂層欄位、旅程清單上限與伺服器時間戳記。Firestore 文件本身的巢狀旅程欄位目前沒有逐欄驗證；若要大規模公開使用，應進一步拆分旅程文件並加強巢狀資料驗證。

## 開啟

以本機網站伺服器或 GitHub Pages 開啟；ES modules 不支援以 `file://` 直接開啟。GitHub Pages 網址：<https://emilyblip0725.github.io/1204/>。

## 檔案

- `index.html`：頁面與程式載入
- `firebase-config.js`：Firebase Web app 設定
- `firebase-auth.js`：Google 登入、登出及 Firestore SDK
- `services.js`：依 UID 載入與儲存旅程
- `firestore.rules`：所有者專屬資料權限
- `firebase.json`：Firestore 規則檔路徑
- `app.js`：畫面與互動
- `data.js`：空白的初始資料；登入後使用 Firestore
