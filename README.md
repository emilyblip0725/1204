# 漫遊｜旅程規劃工作室

原生 HTML、CSS、JavaScript 製作的旅程規劃介面，使用 Firebase Authentication 提供 Google 登入。旅程內容目前仍是瀏覽器內的示範資料。

## Firebase 設定

1. 在 Firebase Console 建立專案並新增 Web app。
2. 到 **Authentication → Sign-in method** 啟用 **Google** 登入。
3. 到 **Authentication → Settings → Authorized domains** 加入實際網站網域；本機開發可加入 `localhost`。
4. 從專案設定的 Web app SDK 設定複製 `apiKey`、`authDomain`、`projectId`、`appId`，填入 `firebase-config.js`。
5. 以本機網站伺服器或靜態網站主機開啟；ES modules 不支援以 `file://` 直接開啟。

完成後，使用者登入前只會看到登入畫面；登入狀態由 Firebase Auth 持續管理，也可從左下角帳戶選單登出。

## 資料存取提醒

目前登入閘門只控制前端畫面，旅程仍來自 `data.js` 並儲存在瀏覽器 `localStorage`。這不會提供私有資料的伺服器端保護，也不會依登入者分隔旅程。若要讓每位使用者只讀取獲授權的資料，下一步需把資料移至 Cloud Firestore，並使用 Firebase Security Rules 驗證 `request.auth.uid` 與旅程成員權限；不要將私密資料當成安全地存放在前端。

## 檔案

- `index.html`：頁面與程式載入
- `firebase-config.js`：Firebase Web app 設定
- `firebase-auth.js`：Google 登入、登出與登入狀態
- `app.js`：畫面與互動
- `services.js`：本機示範資料存取
- `data.js`：示範旅程
