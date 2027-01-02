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
| [bananakiu/rep](https://github.com/bananakiu/rep) | 程式與文字 MIT，骨架 CC BY 4.0 | 兩種做法並排比較，附 50 篇論文。**「比較」分頁參考它的功能**，程式自己寫 |
| [Jsplice/MuscleMap](https://github.com/Jsplice/MuscleMap)（24★） | MIT | 正面與背面、男女的肌肉熱度圖。**「練到哪裡」參考它的呈現**，用自己的立體身體畫 |
| [giavinh79/react-body-highlighter](https://github.com/giavinh79/react-body-highlighter)（58★） | MIT | React 的平面肌肉圖 |

### 訓練工具

| 專案 | 授權 | 有什麼 |
|---|---|---|
| [SAMARTHJAISWAL/repcount](https://github.com/SAMARTHJAISWAL/repcount)（0★） | MIT，用到的 MediaPipe 是 Apache-2.0 | 用鏡頭數深蹲、伏地挺身、彎舉、開合跳幾下，影像不離開裝置。**「用鏡頭數次數」參考它的功能**，程式自己寫：每個動作要看哪個關節從立體動作量出來 |
| [gymcoach-app/gymcoach](https://github.com/gymcoach-app/gymcoach)（220★） | MIT | 組間休息計時、槓片計算、暖身重量、A4 訓練表；要自己架伺服器。**前三項參考它的功能**，程式自己寫 |
| [reiganarmstrong/workouts-pwa](https://github.com/reiganarmstrong/workouts-pwa)（0★） | MIT | 離線紀錄、休息計時、槓片計算、讀 Strong 的 CSV。**搬紀錄參考它的功能**，程式自己寫 |
| [Snouzy/workout-cool](https://github.com/Snouzy/workout-cool)（8.8k★） | MIT | 依器材與肌肉排課；動作影片的授權沒有寫，不要用 |
| [Vincenius/workout-lol](https://github.com/Vincenius/workout-lol)（1.6k★） | MIT | 依器材與肌肉排課；動作影片的授權沒有寫，不要用 |

### 復健、按摩放鬆、穴位（2027-01-02）

| 專案 | 授權 | 有什麼 | 注意 |
|---|---|---|---|
| [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas)（2★） | MIT | 44 個容易緊繃的點：在哪裡、會痛到哪裡、用網球或花生球放鬆 60 秒的做法、哪些情況不可以按，中英文 | **「哪裡緊」與按摩的文字參考它改寫**。沒有用身體模型（改自 MakeHuman，標 CC0）；內容依據一本醫學教科書，沒有寫誰審過 |
| [HUANGCHIHHUNGLeo/RehabMate](https://github.com/HUANGCHIHHUNGLeo/RehabMate)（10★） | 程式 MIT，模型 CC BY 4.0（CharacterZone） | 在立體身體上標哪裡痛、哪種痛，約 40 組肌肉 | 只記錄，不判斷原因 |
| [xiaolu-liu73/rehab-exercise-intervention-workbench](https://github.com/xiaolu-liu73/rehab-exercise-intervention-workbench)（4★） | MIT | 下背痛、膝關節炎、肩旋轉肌、跟腱、腳踝扭傷等運動處方，每項標臨床指引的出處，25 組以上動作圖（簡體中文） | 給專業人員用的；動作圖的來源沒有寫，不要用 |
| [CDC 的起立坐下運動單張](https://stacks.cdc.gov/view/cdc/59195) | 公有領域 | 從椅子站起來、坐下的練習，英文與西班牙文 | 只有一個動作，**坐下再站起來對照過** |
| [Elwyn921/Acu361](https://github.com/Elwyn921/Acu361)（69★） | 資料 CC BY-SA 4.0，程式 MIT | 361 個穴位的立體位置，照 WHO 2008 的標準 | 改過的資料要用同樣的授權放出來，不能混進 MIT 的部分；位置對的是另一個身體 |
| [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas)（45★） | MIT | 363 個穴位，152 個有立體位置 | 取穴文字出自《人紀》，權利不清楚，不要用 |
| [JICio/tcm-3d](https://github.com/JICio/tcm-3d)（24★） | 程式 MIT，身體 CC BY 4.0 | 362 個穴位，按壓、刮痧、拔罐的示範 | 自己寫明沒有經過專業審查 |

### 書與手冊（2027-01-02）

| 書 | 授權 | 怎麼用 |
|---|---|---|
| 英國政府的衛教資料（椅子上、平衡、肌力、伸展） | OGL v3.0 | 溫和活動、伸展停幾秒、什麼時候看醫生。不可以寫成來源是 NHS |
| 《Common Yoga Protocol》（印度 AYUSH 部） | GODL-India | 瑜珈停幾秒、先不要做的情況 |
| 《Evidence-Based Massage Therapy》（Richard Lebert） | CC BY 4.0 | 滾筒與痠痛有沒有效 |
| 《Managing Low Back Pain》（VA/DoD，2022）、《Physical Activity Guidelines for Americans》第 2 版 | 美國政府的作品 | 腰的動作、訓練的份量 |
| 《Weight Training》（UGA PEDB Program，喬治亞大學） | CC BY 4.0 | 課表的說明：目標與次數、推和拉、大動作 |
| 訓練的研究整理 12 篇：Iversen 2021、Schoenfeld 2021、Tsartsapakis 2026、Singer 2024、Refalo 2023、Plotkin 2022、Schumann 2022、Chaabene 2019、Afonso 2021、Van Hooren 2018、Jemni 2026、Bell 2023（名稱與 DOI 在 `src/plan/reasons.ts`） | CC BY 4.0 | 課表的說明，用自己的話寫 |
| Currier 2023（BY-NC）、Baz-Valle 2022（BY-NC-ND）、ACSM 2026 的建議（BY-NC-ND） | 不能和 MIT 混用 | **不用**，只確認方向一致 |
| 《Return to Life Through Contrology》（1945） | HathiTrust 列為公有領域 | **沒有用**：拿不到內文 |
| 《Introduction to Exercise Science》 | CC BY 4.0 | **沒有用**：打不開內文 |
| Otago 防跌運動手冊、NC State 瑜珈、《Physiotherapeutic Massage》（BY-ND）、LibreTexts《Concepts of Fitness》（NC-ND）、Lumen 與 Fanshawe 的課本（NC-SA） | 不能改寫，或不能和 MIT 混用 | **不用** |

沒有找到可以改寫的物理治療課本。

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
- **按摩、滾筒的動作資料**：2027-01-02 沒有找到標了開放授權的滾筒動作庫，只有上面 trigger-point-atlas 的文字。
- **復健動作的動作捕捉**：REHAB24-6 只准學術、非商業研究用；KIMORE 沒有查到授權。UI-PRMD 查到是公有領域（PDDL），但官方頁面 2027-01-02 打不開，沒有確認到原文。
