# MyFinance V2.9.3 測試報告

基準：V2.9.2 完整安裝包。修改 index.html、sw.js、manifest.json，重新計算 CSP inline script SHA-256，Rules 與資料模型不變。未操作 GitHub 或 Firebase。

## 本次實際執行
- Node：logic 39、trend 4、goals 21、device-crypto 7、router 22、smart-record 19，共 112 項。
- Chromium：smart-browser 90（含補登上月後返回該月，五種尺寸）、swipe-delete 22（斜滑不誤觸、揭露、收起、僅一列展開、取消刪除、確認刪除、本機復原、原編輯刪除、搜尋保留條件）、navigation-browser 26、layout 100。共 238 項瀏覽器斷言。
- browser.py、extra.py 原有操作流程亦通過，包括搜尋、圖表、分類、CRUD、復原及長按不觸發複製。
- 合計 350 項明確計數斷言，另有上述操作測試。JavaScript 語法檢查通過；Rules 與 V2.9.2 ZIP 逐位元組相同。

## 行為及限制
- 首頁儲存成功後切換至該交易月份，重新啟動仍預設當月；搜尋或分析編輯後返回原頁。跨月時不覆蓋草稿。
- 左滑僅揭露刪除按鈕，必須點擊並確認。無長按、無全滑刪除。交易清單支援左滑，Raw Data 表格仍由編輯入口刪除。僅具編輯權限時顯示入口；雲端仍沿用原佇列及版本檢查，本機保留短時間復原。
- Chromium 使用 set_content、localStorage shim、合成觸控事件，移除 CSP meta 進行測試。未執行真實 iPhone 手勢、Firebase 權限及雙人同步、IndexedDB 離線重啟或 Service Worker 更新驗收；未重新執行所有舊版介面測試。預覽為測試資料。
