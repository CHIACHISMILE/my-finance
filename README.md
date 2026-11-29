# MyFinance 2.9 — Savings Goals / Date Navigation

極簡藍杏色 PWA，支援本機記帳、Firebase 多人共享、現金流與資產分析、離線快取、搜尋與備份。以 MIT License 授權自有原始碼（第三方依賴仍依其原有授權）。授權文字中的著作權人暫用 MyFinance contributors，發布前請按你的權利歸屬改為 GitHub 暱稱或其他適當名稱。

## 安裝
在自己的 GitHub Pages 上部署 `index.html`, `offline.js`, `reports.js`, `goals.js`, `device-lock.js`, `sw.js`, `manifest.json`, `icon.png`，以 HTTPS 開啟。也可以使用本機模式，不需設定 Firebase。每個雲端使用者群組應自行建立 Firebase 專案；本專案不附任何私人的 Firebase 設定、UID 或財務資料。

雲端：Firebase Console 啟用 Google 登入，建立 Firestore，將自己的 Web App config 貼入 App 設定（保存在當前瀏覽器，非 GitHub），使用標準 `PROJECT_ID.firebaseapp.com` authDomain，授權自己部署的網域。其他手機貼同一份設定即可共享自己的專案。新使用者先登入取得 UID，由專案管理者建立 `allowedUsers/{UID}` 文件（例如 `enabled: true`，Boolean；**規則只看文件是否存在，不看欄位值**），再發布 `firestore.rules`。既有專案先建立白名單，再換規則。詳細步驟見使用手冊。不得使用他人的 Firebase 專案或資料庫。

## 安全界線
雲端白名單與帳本角色須由 Firestore Rules 強制執行。WebAuthn 為選用、預設關閉的本機畫面鎖，不是登入、多因素雲端驗證或資料加密。此功能未通過真實 iPhone 驗收。啟用前先備份且確認裝置憑證可用。無額外 PIN 或離線密碼。iPhone 捷徑已移除，舊帳號須由專案管理者撤銷。見 SECURITY.md、PRIVACY.md 和 TEST-REPORT.md。

不要把財務備份、登入憑證、UID 或私人設定提交至 GitHub；`.gitignore` 不會移除已提交的歷史，也不會阻擋網站介面手動上傳。Firebase Web config 不是秘密憑證；運行時可見，不能用來取代規則。專案管理者仍可讀取資料，本程式不是端對端加密系統。

## V2.9 更新
以 V2.8.1 為基礎，記帳日期顯示星期、前後一天、點日期叫出原生日期選擇器及回到今天（不允許未來交易）。付款帳戶和日期各自一列。

儲蓄目標由側邊選單進入，支援手動分配、專用現金帳戶、自訂每月計畫、目標期限、進度及封存。目標不會新增交易、增加資產或減少現金流；普通交易仍可使現金不足，資產頁顯示不足警告。專用帳戶全額正餘額預留，與其他目標不可重複分配；建立後模式及帳戶固定。達標自動標示，封存釋出預留，恢復重新檢查。每帳本最多 16 個目標（含封存），每個手動目標最多 100 筆分配事件；這是單一 Firestore 文件容量的保守限制。

雲端目標使用每帳本 `workspaces/{wid}/goals/state` 與 revision transaction；必須連線且一般交易已同步才可新增或修改。離線可查看已下載目標，純本機模式可離線修改。多人同時變更目標時舊版本拒絕寫入；一般交易可能使資金不足，不保證實際銀行資金，且伺服器規則不是完整的現金餘額運算器。JSON 備份含目標資料（若已載入）；舊 JSON 可在本機還原。CSV 可分別匯出目標紀錄。

升級：先同步備份，在測試 Firebase 專案發布並驗證新 Rules，再發布正式 Rules；既有 `allowedUsers` 不需重建，`workspaces` 不需手動新增子集合。部署更新包中的八個執行檔（含新增 goals.js）。請勿刪除原有資料或瀏覽器儲存。新版規則未在 Firebase Emulator 或正式雲端驗證；請勿跳過驗收。
