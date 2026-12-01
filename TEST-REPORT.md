# MyFinance V2.9.1 測試報告

基準：V2.9 完整安裝包。原資料結構、Firebase Rules、reports.js、offline.js、goals.js、device-lock.js 均保留；新增 router.js，更新 index.html/CSP、sw.js、manifest.json。未操作 GitHub 或 Firebase。

## 已實際執行並通過
- node tests/logic.js：39 項原財務邏輯斷言。
- node tests/trend.js：4 項走勢斷言。
- node tests/goals.js：21 項儲蓄目標斷言。
- node tests/device-crypto.js：7 項合成 WebAuthn 簽章斷言。
- node tests/router.js：22 項路由、返回位置與手勢判斷斷言。
- python tests/layout.py：100 項，五種 viewport 的頁面寬度及彈窗檢查（含新增獨立設定頁）。
- python tests/compact.py：55 項，五種 viewport 的既有分析切換、設定彈窗與返回。
- python tests/goals-layout.py：65 項，五種 viewport 的日期置中、儲存鍵、目標及資產寬度；五種交易類型。
- python tests/navigation-browser.py：26 項，月份箭頭、合成 TouchEvent 手勢、側邊選單、獨立設定頁、返回、記帳防誤觸、日期區高度及分析百分比遮蔽。
- python tests/browser.py、extra.py、goals-browser.py、privacy-ui.py：搜尋與編輯返回、交易增刪復原、分類、長按、圖表、目標、日期切換、文字跳脫、模擬裝置鎖等操作。
- JS 語法及 CSP hash 檢查；比較 Rules 與基準檔案相同。

以上明確計數的測試合計 339 項斷言，另有四套操作流程。測試採 Chromium set_content 及模擬 localStorage；將實際腳本嵌入並移除 CSP meta 以運行。手勢使用合成 TouchEvent，不代表 Safari 原生手勢已驗證。截圖使用本機假資料，無個人資料。

## 限制與未完成驗收
- 沒有真實 iPhone Safari/PWA、原生日期選擇器、Face ID、裝置安全區與系統返回手勢的驗收。
- 沒有在 Firebase Emulator 或正式專案執行權限與雙裝置同步測試。規則原封保留；白名單仍依文件存在，撤權須刪除 UID 文件。未修正為 enabled 欄位判斷。
- 未驗證實際 HTTPS CSP 執行、Service Worker 升級、IndexedDB 離線重啟；目前仍使用先前機制。
- 路由是 App 內部導覽，不改瀏覽器歷史；帳戶與目標表單返回採保守確認，未做完整所有表單草稿保存。較矮裝置不保證一屏四排分類，但分類仍可獨立捲動。
- 只做低風險統計呈現及現金類帳戶摘要修正；未改交易資料模型、未新增退款關聯、未移除目標數量限制、未新增雲端還原／目標離線寫入，亦未完成 V3.0 全核心重構。
- 眼睛遮蔽僅畫面隱私，編輯、匯出、文字備註及其他間接資訊仍可能揭露金額。裝置驗證不是本機加密或 Firebase MFA。
