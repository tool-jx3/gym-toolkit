# 來源與授權

| 內容                                                   | 來源                                                                           | 授權                           |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------ |
| 680 個動作、常見的錯誤、肌肉的比重、男女身體、多數器材 | [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) | MIT © 2026 Mustafa Cihat Aykaş |
| 機器與長椅的模型                                       | [gym3d](https://github.com/devteamdrew/gym3d)，隨前者一起取得                  | MIT © 2026 devteamdrew         |
| 每個動作的詳細說明、別名、難度、推或拉、MET | [MoveKit 的動作資料](https://github.com/hasaneyldrm/exercises-dataset)（`data/`） | CC BY 4.0 © MoveKit，已改寫 |
| 瑜珈、皮拉提斯、伸展、溫和活動、按摩 115 個動作的姿勢與說明 | 本專案，內容的依據見 [motion.md](motion.md) 3.14 | MIT © 2026 tool-jx3 |
| 按哪裡、按多久、什麼時候不要按 | [trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas)，改寫，沒有用它的身體模型 | MIT © 2026 aicuc & GuanTong Contributors |
| 滾筒與痠痛有沒有效 | Richard Lebert《[Evidence-Based Massage Therapy](https://ecampusontario.pressbooks.pub/handbookformassagetherapists/)》，改寫 | CC BY 4.0 |
| 溫和活動的做法與份量、什麼時候要看醫生 | Contains public sector information licensed under the Open Government Licence v3.0. | OGL v3.0，改寫、翻譯 |
| 瑜珈的停留時間、哪些情況先不要做 | Ministry of AYUSH《Common Yoga Protocol》 | GODL-India，改寫、翻譯 |
| 腰的動作、訓練的份量 | VA/DoD《Managing Low Back Pain》（2022）、HHS《Physical Activity Guidelines for Americans》第 2 版（2018） | 美國政府的作品 |
| 課表為什麼這樣排的說明 | UGA PEDB Program《Weight Training》與 12 篇研究整理，作者、名稱、DOI 列在「為什麼」分頁與 `src/plan/reasons.ts`，用自己的話改寫 | CC BY 4.0 |
| 從鏡頭找出人的關節（`src/camera/model/` 的模型與 `@mediapipe/tasks-vision`） | [MediaPipe](https://github.com/google-ai-edge/mediapipe) 的 Pose Landmarker lite | Apache-2.0 © Google |
| 程式、中文名稱、做法文字、課表、縮圖                   | 本專案                                                                         | MIT © 2026 tool-jx3            |

- 授權在 `src/motion/UPSTREAM_LICENSE`、`src/motion/relief/UPSTREAM_LICENSE` 與 `src/camera/UPSTREAM_LICENSE`，建置時連同 npm 套件的授權一起寫進 `dist/assets/THIRD_PARTY_NOTICES.md`。**這些檔要留著**，是授權的條件。
- MoveKit 的標示另外寫在畫面上（詳細說明的下面，純文字）。它的**影片與圖片只准評估用**，不可以拿。重做：`node scripts/guides.mjs <exercises-dataset 的資料夾>`。
- OGL 的那一句要照原文放，不可以寫成來源是 NHS 或它們推薦；它們的圖片與影片不在授權內。
- **TalktoFit 的名稱與標誌不在授權內**，不可以拿來當自己的名稱或標誌。
- 「訓練表與紀錄」的功能參考 [Free Trainer](https://github.com/genneel/free-trainer)。它沒有寫授權，所以只看有哪些功能，沒有使用它的程式、文字、資料、圖片與影片連結。
