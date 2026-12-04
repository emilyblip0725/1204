# 漫遊｜旅程規劃工作室

依《旅遊行程管理系統_最終系統規格書》製作的純前端示範。使用原生 HTML、CSS、JavaScript；沒有 Firebase、第三方資料 API 或建置工具。旅程資料保存在瀏覽器 `localStorage`。

## 開啟

直接以瀏覽器開啟 `index.html`。也可以將此資料夾放到任何靜態網站主機。若直接開啟檔案，偏好／分享連結只適用於相同瀏覽器的本機示範資料。

## 檔案

- `index.html`：頁面骨架與功能導覽
- `styles.css`：響應式介面樣式
- `app.js`：畫面、表單、行程與預算互動
- `data.js`：明確標為示範的旅程與候選
- `services.js`：本機儲存與旅程資料存取介面；後續可替換成 Firebase repository
- `verify.js`：資料存取流程 smoke test

## 示範限制

Google 登入、外部搜尋、分享權限和邀請權杖都只在前端模擬。它們不構成真實身份驗證或安全權限控制。正式串接前須加入 Firebase Authentication、Firestore、Security Rules 及伺服器端邀請權杖驗證。示範候選不是即時價格、營業時間、評價或交通資料。

## 檢查

```sh
node --check app.js
node --check services.js
node --check data.js
node verify.js
```
