# 工作守則

健身動作圖解：`src/motion/`（動作）、`src/menu/`（菜單與跟著做）、`src/plan/`（訓練表與紀錄）三頁，共用 `src/core/` 與 `src/ui/`。先讀 `README.md` 與 `docs/`。

- 介面只有繁體中文，文字用一般人看得懂的說法。
- 網站裡不加外連，頁尾只放「靈感來源」。
- 存檔的 id（`gym-motion`、`gym-menu`、`gym-plan`）、localStorage 的開頭 `trpg-toolkit:` 與專案檔的格式名稱不要改，改了舊的紀錄會讀不到。
- 別人的東西先看授權再用，結論寫在 `docs/open-source.md`；沒有寫授權的只能參考功能。AGPL 的程式不可以搬進來（這裡是 MIT）。
- 程式相依從 npm 打包，不從 CDN 載入（Google Fonts 除外）。
- 送出前：`npm run lint && npm run typecheck && npm test && npm run e2e`。
