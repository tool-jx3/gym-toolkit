# 健身動作圖解

795 個會動的立體動作（健身、運動、瑜珈、皮拉提斯、伸展、溫和活動、按摩放鬆），可以排成菜單跟著做，加上訓練表與紀錄。繁體中文介面，全部在瀏覽器裡執行，不用登入，內容只存在自己的瀏覽器。

打開來用：<https://tool-jx3.github.io/gym-toolkit/>

| 頁面         | 做什麼                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| 動作         | 找動作、看用到哪些肌肉、怎麼做、哪裡容易做錯；點哪裡緊，看怎麼按；停在任何一格、轉到任何角度；存成 PNG、GIF、MP4、GLB、BVH |
| 菜單         | 排一次要做的（重訓配暖身與收操、瑜珈、皮拉提斯、伸展、溫和活動、按摩），立體示範帶著做：倒數、換邊、休息，做完記下來 |
| 訓練表與紀錄 | 排一週的訓練（徒手、有啞鈴、健身房），說明為什麼這樣排與依據的研究、估第一次拿多重、記下每一組、看進步的圖；印成 A4                  |

做法、份量與注意事項，能對照公開資料的對照過（見[來源與授權](docs/attribution.md)），其他照一般常識寫；都沒有請教練、物理治療師看過，不是教練或醫師的建議。

## 執行

需要 Node.js 22.18 以上。

```bash
npm ci
npm run dev        # 開發
npm run build      # 建置到 dist/
npm run preview    # 看建置好的網站，http://localhost:8123
```

`dist/` 是純靜態網站，放在網域根目錄或子路徑都可以跑。`main` 有新內容、檢查通過後，GitHub Actions 會自動發布到 GitHub Pages（Settings > Pages 的 Source 選「GitHub Actions」）。

## 檢查

```bash
npm run lint
npm run typecheck
npm test           # 單元測試
npm run e2e        # 先建置，再用瀏覽器測（第一次要 npx playwright install chromium）
```

## 資料夾

| 位置          | 內容                                                 |
| ------------- | ---------------------------------------------------- |
| `src/motion/` | 動作頁；`data/` 是動作、身體、器材，`thumbs/` 是縮圖 |
| `src/menu/`   | 菜單頁：排、跟著做                                   |
| `src/camera/` | 用鏡頭數次數                                         |
| `src/plan/`   | 訓練表與紀錄頁                                       |
| `src/core/`   | 存檔、匯出、編碼、3D、向量圖                         |
| `src/ui/`     | 介面元件                                             |
| `scripts/`    | 重做資料與縮圖；`poses/` 是自己擺的動作                                       |

說明文件：[動作](docs/motion.md)、[菜單與跟著做](docs/menu.md)、[訓練表與紀錄](docs/plan.md)、[來源與授權](docs/attribution.md)、[可以參考的開源專案](docs/open-source.md)。

## 和 tool-jx3/toolkit 的關係

從 [tool-jx3/toolkit](https://github.com/tool-jx3/toolkit) 的「健身與運動動作」抽出來，之後各自維護。

- **專案檔通用**：在 toolkit 存的專案檔可以在這裡打開，反過來也可以。
- **瀏覽器裡的紀錄**：存的位置和 toolkit 相同（`trpg-toolkit:gym-motion`、`trpg-toolkit:gym-plan`）。兩個網站在同一個網域（例如都在 `tool-jx3.github.io`）時是同一份紀錄；網域不同時要用專案檔搬過來。改這兩個名稱會讓舊紀錄讀不到。toolkit 沒有的動作（瑜珈、皮拉提斯、伸展、溫和活動、按摩）在那邊會收在 `kept`，這裡打開時放回去。
- **沒有搬過來的**：把姿勢送到人物姿勢參考、角色提示詞、布料皺褶、立體捏角色，以及換圖上的字型、全站的素材庫與備份頁。

## 授權

程式是 [MIT](LICENSE)。動作、身體、器材的資料來自 MIT 授權的原作，見 [來源與授權](docs/attribution.md)。
