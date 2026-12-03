# MyFinance V2.9.5 測試報告

基準：V2.9.4 完整 ZIP。交易格式及 Firestore Rules 不變，已逐位元比對。未操作正式 GitHub 或 Firebase。

## 最終修改後實際執行
- Node：原有 112 項（logic 39、trend 4、goals 21、device-crypto 7、router 22、smart-record 19），budget 83 項；合計 195 項全部通過。
- Chromium：card-browser.py 19、budget-browser.py 29 項全部通過。包含結帳區間差額、補登草稿、固定 ID、防同結帳日重複補登、繳款後保留未出帳 4,000、月份不繼承前月餘額、全部時間、三種分析及退款。
- JS 語法、inline CSP SHA-256、Rules 比對通過。
- 本次開發較早階段另執行 layout.py 100、smart-browser.py 90、swipe-delete.py 22 項通過；最後一次財務口徑修正後未重跑這三套，故不計入最終 243 項斷言。

## 財務及相容性限制
每月獨立計算收入減淨支出，不承接上月；借款與資產本金轉回不計收入，實際還款仍扣支出。全部時間以記錄現金減卡費及已辨識借入資金預留估算，非銀行餘額，未扣未來帳單或目標預留。建帳前借入資金與漏記消費無法推知。信用卡對帳依交易日估算，需人工核對入帳期、前期欠款、費用、分期、退款等差異；正差額才可主動補登，固定 ID 不保證重疊不同結帳日的差額不重複。若逐筆補登，需調整原差額。只知道扣款額先記轉帳。未實作完整貸款排程或自動銀行帳單整合。

## 未驗證
Chromium set_content / localStorage shim / 合成觸控，CSP meta 在測試頁移除；正式文件保留 CSP。未做真實 iPhone、Face ID、正式 Firebase 權限及兩人同步、離線重啟、Service Worker 更新驗收；固定 ID 的跨裝置衝突僅沿用原有版本檢查，尚未實機驗證。預覽為假資料。先備份再更新。
