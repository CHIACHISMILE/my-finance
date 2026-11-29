# Security policy / 安全政策

本版屬安全驗收版，尚未經正式 Firebase、iOS PWA 或獨立安全稽核。安全問題請透過專案維護者可接受的私人管道聯絡；如 GitHub 已開啟 Private vulnerability reporting，優先使用該功能。請勿公開貼出帳本、UID、token 或備份。

- Google 身分驗證 + 專案管理者控制的 `allowedUsers/{uid}` + 每本帳本的 owner/editor/viewer 權限。白名單存在即授權，撤銷請刪除文件，不是將 enabled 改成 false。客戶端只可讀自己的授權文件，不能列出、寫入或提升權限。
- 移除原捷徑的前端介面、URL 帶入及 Recorder 新增交易授權；歷史交易保留。管理者需移除舊成員項目，停用/刪除捷徑專用登入帳號、撤銷 refresh tokens，確認沒有其他使用者後停用 Email/Password。
- CSP meta 禁止未核准 script、inline handler、object；目前因原版模板使用動態 style，允許 inline style；Firebase SDK 仍從官方 CDN 固定版本載入。GitHub Pages 無法透過 meta 設定 frame-ancestors；完整供應鏈與 XSS 稽核、App Check、Firebase SDK 更新尚待進一步評估及測試。App Check 未啟用；不取代 Rules。使用獨立 origin，避免其他同來源頁面讀取本機資料。
- 裝置驗證採 WebAuthn ES256、一次性亂數 challenge、RP ID hash、origin、UV/UP、credential ID 與公鑰簽章檢查。使用本機公鑰，沒有後端挑戰驗證；只能保護正常操作流程中的畫面，不抵擋有開發者工具、本機資料存取權或 XSS 的人。Passkey 可能同步到其他裝置；iOS 可使用裝置密碼。啟用是選用、預設關閉，切勿當成加密或雲端 MFA。
- IndexedDB/localStorage 未額外加密。離線時無法即時撤銷已下載的資料。離線資料可能被作業系統清除。登出前必須先同步或備份。金額遮蔽不是加密，圖表比例、文字備註等可能透露資訊；輸入及匯出不遮蔽。
- 安全部署：啟用 GitHub/Google 兩步驟驗證、確認專案 IAM、檢查歷史提交、避免未授權改版。對管理者存取、雲端費用及濫用仍需監控。不得將服務帳戶私鑰、token、實際帳本或真實設定檔提交至公開 repo。

- V2.9 目標資料位於各 workspace 的 `goals/state`。延用 Google + UID 白名單及 owner/editor/viewer；viewer 只能讀。狀態更新限制 revision 遞增、一次一個目標與增量分配歷史，限制 16 目標及每目標 100 筆。客戶端檢查資金與關聯帳戶重複使用，不能保證惡意授權 editor 不竄改目標資金規劃；一般交易同時變動也可能造成超額分配，App 顯示不足警告。目標不寫入帳戶或交易。新規則尚未部署或經 Emulator 執行。
