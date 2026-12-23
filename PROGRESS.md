# 進度

## 目標
依 GOAL.md 做完「高専術師學生證」：選陣營 → 抽術師 → 抽等級 → 核發學生證。

## 驗收條件（照抄 GOAL.md）
- [ ] 1. `npm run build`、`npm run lint`、`npm test` 全部通過
- [ ] 2. Playwright 桌機＋手機尺寸，對正式版跑完整流程（陣營、術師、等級、學生證、下載、分享、三語），沒有 console 錯誤
- [ ] 3. `screenshots/` 涵蓋三個陣營、兩段抽選演出、學生證
- [ ] 4. README.md 寫啟動與操作；PROGRESS.md 寫已完成與已知問題

## 步驟
- [ ] A. 專案骨架（Vite + TypeScript、ESLint、Vitest、Playwright）
- [ ] B. 純邏輯與單元測試（抽選、狀態、帳號解析、證號、分享文字）
- [ ] C. 三語文案與 12 位原創術師
- [ ] D. 程式繪製的立繪與紋章
- [ ] E. 兩段抽選演出、音效、重抽儀式、減少動態
- [ ] F. 學生證 Canvas、頭貼、下載、分享
- [ ] G. Playwright 正式版流程與截圖
- [ ] H. README、獨立驗證、收尾

## 已定案的決定
- 頭貼：瀏覽器直接向 unavatar.io 取公開頭貼（2026-12-23 用 curl 確認有 CORS 標頭，查無帳號回 404）。失敗就說明原因並改用上傳，圖片只留在瀏覽器。
- 展示字體：WDXL Lubrifont TC / JP N（OFL-1.1，Fontsource 套件）。內文用系統字體。
- 三陣營視覺：高専＝黑板綠與粉筆；魔虛羅＝銀白、鈷藍、同心轉環；宿儺＝滿版朱紅與斬痕。
