# 可以參考的開源專案

2027-01-01 整理。授權照各專案頁面上寫的記錄，星數是當天看到的。要拿東西進來之前，先打開它的授權檔再確認一次。

這個 repo 是 MIT，所以分成兩類：**可以引用**（標示來源後可以拿進來）與**只能參考**（只看功能與做法）。

## 可以引用

### 動作資料

| 專案 | 授權 | 有什麼 | 注意 |
|---|---|---|---|
| [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db)（2.3k★） | 資料 Unlicense（公有領域） | 800 多個動作的英文步驟、難度、推或拉、主要與次要肌肉 | **圖片的來源不清楚，不要用** |
| [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)（24.7k★） | 資料 CC BY 4.0，要標「© MoveKit (https://movekit.com)」 | 849 個動作、13 種語言（有簡體中文） | **已加入**：說明、難度、推或拉、MET。影片與圖片只准評估用，不要用 |
| [exercemus/exercises](https://github.com/exercemus/exercises)（56★） | 程式 MIT，每個動作各自標授權 | 別名、步驟、提示、節奏 | **不用**：872 個裡有 871 個沒有標授權 |

### 立體人體與肌肉圖

| 專案 | 授權 | 有什麼 |
|---|---|---|
| [cadenburleson/fitnit-anatomy](https://github.com/cadenburleson/fitnit-anatomy)（1★） | 程式 MIT，模型與資料 CC BY 4.0 | 162 塊肌肉，每個動作分主要、次要、穩定三種角色 |
| [MarosMacko/human-muscle-rig](https://github.com/MarosMacko/human-muscle-rig) | 程式 MIT，模型 CC BY 4.0 | 男女身體、328 個部位、118 個關節、GLB |
| [bananakiu/rep](https://github.com/bananakiu/rep) | 程式與文字 MIT，骨架 CC BY 4.0 | 兩種做法並排比較，附 50 篇論文 |
| [Jsplice/MuscleMap](https://github.com/Jsplice/MuscleMap)（24★） | MIT | 正面與背面、男女的肌肉熱度圖 |
| [giavinh79/react-body-highlighter](https://github.com/giavinh79/react-body-highlighter)（58★） | MIT | React 的平面肌肉圖 |

### 訓練工具

| 專案 | 授權 | 有什麼 |
|---|---|---|
| [SAMARTHJAISWAL/repcount](https://github.com/SAMARTHJAISWAL/repcount)（0★） | MIT，用到的 MediaPipe 是 Apache-2.0 | 用鏡頭數深蹲、伏地挺身、彎舉、開合跳幾下，影像不離開裝置 |
| [gymcoach-app/gymcoach](https://github.com/gymcoach-app/gymcoach)（220★） | MIT | 組間休息計時、槓片計算、暖身重量、A4 訓練表；要自己架伺服器 |
| [reiganarmstrong/workouts-pwa](https://github.com/reiganarmstrong/workouts-pwa)（0★） | MIT | 離線紀錄、休息計時、槓片計算、讀 Strong 的 CSV |
| [Snouzy/workout-cool](https://github.com/Snouzy/workout-cool)（8.8k★） | MIT | 依器材與肌肉排課；動作影片的授權沒有寫，不要用 |
| [Vincenius/workout-lol](https://github.com/Vincenius/workout-lol)（1.6k★） | MIT | 依器材與肌肉排課；動作影片的授權沒有寫，不要用 |

## 只能參考

授權是 AGPL-3.0。把程式搬進來，這個 repo 就要跟著改成 AGPL，所以只看功能。

| 專案 | 有什麼可以學 |
|---|---|
| [wger-project/wger](https://github.com/wger-project/wger)（7.5k★） | 訓練、飲食、體重整合；動作資料另外是 CC 授權，逐筆標示 |
| [alexpcosta/opengym](https://github.com/alexpcosta/opengym)（1.1k★） | 每週課表、一步步帶著做、體重變化 |
| [astashov/liftosaur](https://github.com/astashov/liftosaur)（828★） | 用規則描述怎麼自動加重、減量；內建 5/3/1、GZCLP |
| [LiamMorrow/LiftLog](https://github.com/LiamMorrow/LiftLog)（636★） | 很快記一組的手機介面 |

沒有寫授權的：[genneel/free-trainer](https://github.com/genneel/free-trainer)，「訓練表與紀錄」已經參考過它的功能。

## 找過但沒有的

- **瑜珈、皮拉提斯的動作說明或立體動作**：2027-01-01 沒有找到標了開放授權的。Yoga_Poses-Dataset 沒有寫授權；Roboflow 上的是照片；Posecode 是雙授權；mannequin.js 是 GPL。所以自己擺姿勢、自己寫說明（[motion.md](motion.md) 3.13）。

## 最適合先做的

1. **組間休息計時與槓片計算**：不需要新資料，參考 gymcoach 與 workouts-pwa。
2. **一週練到哪裡的肌肉熱度圖**：用現有的立體身體就能畫，參考 MuscleMap 的呈現方式。
3. ~~補上難度、推或拉的篩選~~：已經用 MoveKit 的資料做好。
4. **用鏡頭數次數**：參考 repcount；要另外下載偵測姿勢的模型。
