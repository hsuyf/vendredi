# 星跡 Startrail 前端

依照「追星歷程管理系統」第一版定案建立的響應式前端原型。使用原生 HTML、CSS 與 JavaScript ES modules，不需安裝套件。

## 本機啟動

先在 `firebase-config.js` 填入 Firebase Web app 的設定值，再於 Firebase Console 啟用 Authentication 的 Google 提供者，並把 `localhost` 與 `hsuyf.github.io` 加入 Authentication > Settings > Authorized domains。接著在此資料夾執行：

```powershell
python -m http.server 4173
```

瀏覽器開啟 `http://localhost:4173`，按「以 Google 帳號登入」使用 Firebase Authentication 登入。GitHub Pages 的檔案更新後，該網站網址也必須列在 Firebase 的授權網域中。

## 主要操作

- 首頁查看近期行程並快速新增活動、對象或支出。
- 行程頁以清單或月曆查看時程，依對象、類型、參與狀態、標籤與關鍵字篩選。
- 參與紀錄頁可新增已參加活動，並以表格搜尋與查看日期、名稱、類型、對象、地點及備註。
- 活動可管理關聯對象／標籤、參與狀態、票券狀態、多筆重要時程和各自的畫面提醒。
- 支出依月份及類別統計；保留各筆原幣並按幣別分別加總。
- AI 助理模擬查詢本機活動與支出，可點開引用來源；查無紀錄會明確回覆。
- 設定可編輯顯示名稱與畫面提醒、勾選 CSV 匯出類別，或重設本機示範資料。

## Firebase AI 助理設定

AI 助理使用 Firebase AI Logic 的 Gemini Developer API 與 `gemini-4-hydrogen`。首次使用時會先要求同意；送出的內容包含問題、最近 8 則對話、最多 60 筆活動／時程、100 筆支出與追蹤對象名稱，不包含備註或電子郵件。對話本身只留在目前頁面記憶體，活動和支出仍只存在瀏覽器本機。

1. 在專案根目錄登入 Firebase CLI 並選定專案：`npx -y firebase-tools@latest login`，接著執行 `npx -y firebase-tools@latest use vendredi-a5957`。
2. 執行 `npx -y firebase-tools@latest init ailogic`，依提示啟用 Firebase AI Logic 與 Gemini Developer API。
3. 依照 [Firebase App Check 的 reCAPTCHA Enterprise 網頁設定](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider)，在 Google Cloud 為 `hsuyf.github.io` 建立 reCAPTCHA Enterprise 網站金鑰，並於 Firebase Console 的 **App Check** 將金鑰註冊給 Web app。
4. 將網站金鑰填入 `firebase-config.js` 的 `firebaseAppCheckSiteKey`（上傳到 GitHub 根目錄時則是 `firebase-config.js`）。不要放入 App Check debug token。
5. 部署更新後的靜態網站並在登入後開啟 AI 助理。

## 資料與服務界線

`firebase-auth.js` 使用 Firebase Authentication Google provider；`firebase-ai.js` 使用 Firebase AI Logic 呼叫 Gemini，並要求 App Check。`firebase-config.js` 存放 Firebase Web app 設定。`store.js` 將活動與支出存在本機 `localStorage`，依 Firebase UID 隔離；資料尚未同步至 Firestore。`mock-service.js` 僅提供 CSV 匯出。

依最終規格，此版未加入自動匯率換算、預算、年報表、手機推播或 Cloud Functions。提醒只供畫面內查看；支出分析僅提供月統計。
