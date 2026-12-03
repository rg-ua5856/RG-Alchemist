V1.3：已設定後端網址，users 欄位為 enabled/account/password。已部署後端不需重新貼上。
RG煉金術師｜部署說明
1. 建立私人 Google 試算表，選擴充功能 → Apps Script，貼上 Code.gs 並儲存。執行 setup，授權後自動建立 users 和 announcements。
2. users 第一列 enabled / account / password。第二列起填 TRUE、帳號、密碼；FALSE 停用。帳號及密碼欄設為純文字。每次新增或修改密碼後立即執行 hashPasswords，將明文轉成帶鹽雜湊；未轉換不能登入。請使用長且唯一的密碼。試算表不要公開，限制編輯者，注意版本歷史可能保留曾輸入的明文。正式高風險用途建議改用專業身分驗證服務；目前為 Apps Script 原型，2000 輪 HMAC 非現代高強度密碼 KDF，CacheService 限流及憑證可能提前失效。
3. announcements 第一列 enabled / title / content / image。每列一則，TRUE 顯示，FALSE 隱藏。圖片可填 HTTPS 或 Google Drive 分享網址，Drive 設定知道連結的任何人可檢視。無圖留空。不要發布 users CSV。
4. Apps Script 部署 → 新增部署作業 → 網頁應用程式 → 執行身分：我；存取權：任何人（若組織政策不允許則無法使用此方案）。複製 /exec 網址，貼入 config.js 的 api:'' 引號內。修改後端時管理部署作業 → 編輯 → 新版本。前端以 POST 純文字 JSON 避免預檢；實際跨網域仍須部署測試。
5. GitHub 建立 repository，將本資料夾內前端檔案上傳到根目錄（Code.gs 與本說明不用公開上傳）。Settings → Pages → Deploy from a branch → main / root → Save。開啟顯示的 HTTPS 網址。沒有設定 API 時不允許登入，沒有備用密碼。
6. iPhone Safari：分享 → 加入主畫面。Android Chrome：選單 → 安裝應用程式／加入主畫面。桌面 Chrome/Edge：網址列安裝圖示或選單。使用 standalone 模式；啟動畫面由系統依圖示及背景生成，非所有平台可自訂。iPhone 無瀏覽器安裝提示時使用分享選單。
7. 修改遊戲分類、名稱、圖片：編輯 config.js 的 games 陣列，每筆 category、name、image。將圖片放在網站資料夾，使用相對路徑。現有兩個遊戲是暫用名稱，LOGO 為暫用 RG 圖形。新增圖片可在線載入。更新網站時修改 sw.js 的 CACHE 版本（例如 v2），一起上傳。公告及登入不快取，離線無法登入。
8. 驗收：測試正確密碼、錯誤密碼、停用、五次錯誤後限制、三則公告滑動及新增第四則、無圖與錯誤圖片、五項欄位必填、相同數值同結果、登出、手機安裝。後端憑證約30分鐘，停用或修改密碼後下次後端請求失效。模擬工具本身是公開前端程式，非機密資料；公告由後端驗證保護。
9. 模擬指標 88.0–98.9%，不是實際機率，不依此推薦下注。預算由使用者自行輸入且不可超過本金。尚未實際部署 Google 或 GitHub，需完成上述測試。

V1.1：正式品牌 LOGO、六款遊戲圖片、統一正方形卡片、快取版本更新。若已部署，請保留原 config.js 的 api 網址。
