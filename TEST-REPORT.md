# MyFinance V2.9.4 測試報告

基準：V2.9.3 完整 ZIP。修改 index.html、reports.js、sw.js、manifest.json；CSP inline script SHA-256 重新計算。原有 Firestore Rules、交易資料格式、帳戶餘額、儲蓄及離線同步模組不變。未操作 GitHub／Firebase。

## 實際執行
- Node 原有測試：logic 39、trend 4、goals 21、device-crypto 7、router 22、smart-record 19，共 112 項。
- Node 新增 tests/budget.js：46 項，包含刷卡、跨月繳費、股票轉入轉出、退款、借款及還款、信用卡預借、初始欠款、溢繳、估值、全部時間及走勢。
- Chromium tests/budget-browser.py：29 項，包含首頁 78,000／45,000／33,000、三種支出統計、收入與 Balance、跨月繳費、實際資產不變、退款負支出圖表及金額遮蔽。
- 原有 Chromium layout.py 100、swipe-delete.py 22、smart-browser.py 90，共 212 項。涵蓋五種手機尺寸、左滑刪除與復原、分類、常用項目及跨月補登。以上合計 399 項明確計數斷言；原有測試於主要修改後執行，新增兩套於最終修改後重跑。
- JavaScript 語法檢查、CSP 雜湊及 Rules 檔案一致性檢查通過。

## 財務定義
- 月份結餘＝可運用收入減淨支出，包含當期刷卡及投入股票，排除信用卡繳款重複計算；退款計在退款當期。其他非現金資產轉入及貸款本金還款列支出，借款及投資等非現金資產提領列收入（不等於所得）。非現金資產內收入待提領才計首頁收入。信用卡預借不計收入。全部時間為現金類餘額扣未償還信用卡欠款，不扣其他未來帳單或儲蓄預留；溢繳不視為現金。
- 全部支出圖表使用淨額；負數分類只列在明細，比例以正數分類合計為分母。實際消費模式保留退款前總額圖表與獨立淨消費摘要。
- 舊交易依新口徑即時重算，未改寫原始交易。若以前把繳卡費記成「支出」而非銀行到信用卡的「轉帳」，需人工修正；無法自動識別或改寫。建帳前欠款只反映全部時間可運用現金和資產，不追溯虛構歷史支出。

## 限制
Chromium 使用 set_content、localStorage shim、合成觸控事件；CSP meta 在模擬測試中移除，正式文件保留 CSP。未執行真實 iPhone、Firebase 正式權限或雙人同步、離線重啟、Service Worker 更新及 Face ID 驗收，未重新執行全部舊版瀏覽器測試。預覽使用假資料，不是實際帳本。
