# Privacy / 隱私政策

本程式由使用者自行部署，沒有共用的開發者資料庫或新增追蹤服務。純本機模式資料存於瀏覽器。選擇雲端模式時，Google Firebase Authentication 處理登入，Firestore 儲存帳本、交易、分類、帳戶、成員權限及必要同步資料。程式透過 Firebase 官方 CDN 載入 SDK，登入時可能連線至 Google 服務；GitHub Pages 等主機可能保留一般服務日誌。裝置驗證只處理 WebAuthn 公鑰及簽章，不取得臉部或指紋資料。備份由使用者自行管理；iCloud Drive 僅為可選的手動備份位置，不會自動上傳。帳本擁有者可管理共享權限，Firebase 專案管理者仍可能存取雲端資料。這不是端對端加密服務。未加密匯出及離線快取應妥善保管。
