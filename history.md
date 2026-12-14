# 《星光科學工坊：聖誕自然科學密室逃脫》建置歷程紀錄（History & Video Production Log）

> **用途說明**：本文件完整記錄本遊戲網站從發想、深度研究、架構決策、程式實作到影音與 3D 資產管線串接的完整開發歷程，並預留「未來製作開發紀錄影片（Devlog / 幕後花絮）」可用的章節結構、亮點事件與 B-Roll 畫面建議。

---

## 專案基本檔案

- **專案名稱**：星光科學工坊｜聖誕自然科學密室逃脫（`christmas-science-escape`）
- **專案路徑**：`e:\遊戲開發\christmas-science-escape`
- **教學對象**：臺灣國小三至六年級（108 課綱自然科學領域，共 12 關）
- **視覺風格**：療癒可愛 × 微懸疑「Hygge Noir」聖誕工坊，最終破關解鎖互動式 **3D 科技聖誕水晶球**
- **本機開發與創作工作站**：
  - GPU：NVIDIA GeForce RTX 5060 Ti（16 GB VRAM）
  - 3D 與影音工具鏈：Blender 5.2 / 5.3、ComfyUI Windows Portable（`D:\ComfyUI\ComfyUI_windows_portable`）、DaVinci Resolve 21.1.1.10、FFmpeg 9.0.2
  - 開發環境：Node.js v24.22.1、npm 11.19.1、Python 3.15、Git

---

## 2026-12-14｜Day 1：需求定錨、四組深度研究與 Phase 1 專案骨架落地

### 階段一：初始構想與核心目標確立
- **核心需求**：
  1. 結合國小 3–6 年級自然科學教材與經典實驗設計 **12 個聖誕密室關卡**，讓學生依線索推理破關。
  2. 破關後開啟神祕聖誕禮盒，呈現一顆 **互動式 3D 水晶球**：內含寫著「Merry Christmas」的科技感聖誕樹、天空中駕著雪橇送禮物的聖誕老公公、球內漫天雪花，以及地面的人物、住家、燈火與雪人縮影。
  3. 氛圍兼具「療癒可愛」與「微懸疑刺激」，每一關皆可先看一小段提示微動畫影片，並串接 **Blender、ComfyUI、DaVinci Resolve** 製作動畫、3D 元件與圖片。
- **🎬 影片素材建議（開場 Hook）**：先展示最後完成（或原型版）的 3D 科技聖誕水晶球旋轉與飄雪畫面，再倒敘「如何從零開始，結合 AI＋3D＋自然科學課綱做出這個網站」。

---

### 階段二：四路並行深度研究與關鍵踩雷預警
在動手寫任何一行程式碼前，先啟動四組並行深度研究，將筆記保存於 `e:\遊戲開發\research_notes\聖誕自然科學密室逃脫建置計畫\`，並統整成完整計畫書 [聖誕自然科學密室逃脫建置計畫.md](file:///e:/遊戲開發/reports/聖誕自然科學密室逃脫建置計畫.md)：

1. **108 課綱 12 關自然實驗研究（`curriculum_experiments.md`）**
   - 對齊康軒、南一、翰林三版本共識單元，精選每年級 3 關（物理 5、化學物質 4、生物 2、地球天文 1）：
     - **三年級**：G3-1 磁鐵的祕密、G3-2 奇妙的空氣與溶解、G3-3 植物的身體與生長
     - **四年級**：G4-1 水的移動（毛細／虹吸／連通管）、G4-2 燈泡亮了（通路與串並聯）、G4-3 月相變化與農曆規律
     - **五年級**：G5-1 水溶液與酸鹼指示劑、G5-2 空氣與燃燒／鐵生鏽、G5-3 植物的運輸與光合作用
     - **六年級**：G6-1 熱的傳播與保溫、G6-2 電磁鐵與地磁、G6-3 簡單機械（槓桿／滑輪／輪軸）
   - 確立 **10–25 秒無劇透微動畫公式**：「1 個精靈迷思失敗 ＋ 1 個對照科學規律」，絕不直接報答案。

2. **兒童密室 UX 與「Hygge Noir」聖誕美學研究（`game_design_christmas_ux.md`）**
   - 依 9–12 歲學童心理避開過於幼兒化的介面，採用午夜藍（`#16213E`）、深松綠（`#1B4332`）、暖羊皮紙（`#FDF6E3`）、莓果紅（`#9B2226`）、壁爐琥珀光（`#F4A261`）與冰晶青（`#72EFDD`）。
   - 規劃適配臺灣國小 **40 分鐘單節課** 的 4 章節模組、6 碼跨節續關碼、三層漸進提示（概念輕推 → 程序指引 → 鷹架拆解）與 WCAG 1.4.1 色覺友善冗餘符號（`▲ 酸 / ● 中 / ■ 鹼`）。

3. **本機工具鏈實測與兩大關鍵防雷發現（`media_pipeline_blender_comfyui_davinci.md`）**
   - **盤點本機硬體**：發現工作站配備 **RTX 5060 Ti 16GB**、**Blender 5.2/5.3**、**ComfyUI Portable** 與 **DaVinci Resolve 21.1.1.10**。
   - **⚡ 技術防雷 #1（Blender 5.x）**：Blender 4.2–4.4 曾把引擎名稱改為 `'BLENDER_EEVEE_NEXT'`，但 **Blender 5.0+ 又改回 `'BLENDER_EEVEE'`**；腳本必須動態查詢 `RenderSettings` enum 才不會報錯。
   - **⚡ 技術防雷 #2（DaVinci Resolve 21.1）**：Resolve 21.1 免費版全面移除外部 Python API；改採 **OpenTimelineIO（`.otio`）＋ `.srt` 時間軸交換**搭配 GUI 模板（Fusion 雪花＋AgX 調色＋Fairlight 混音），免費版與 Studio 版都能穩定運作。

4. **網頁架構與 60fps 3D 水晶球策略（`web_tech_3d_snowglobe.md`）**
   - 採 **React + Vite + TypeScript + Tailwind CSS v4 + Zustand**，並以 `React.lazy` 隔離 3D 水晶球模組，確保前 12 關秒開。
   - 針對校園 Chromebook / iPad 設計三級畫質降級（高階 Physical 折射玻璃＋Bloom → 中階 Fresnel 透明清漆＋Bloom → 省電無 Bloom 降雪花數），影片則規劃 720p WebM VP9 ＋ MP4 H.264（`+faststart`）與 Cloudflare Pages + R2 零流量費架構。

- **🎬 影片素材建議（幕後解析段）**：可穿插螢幕錄影展示「為什麼先做深度研究就避開了 Blender 5.x 與 Resolve 21.1 的兩個大坑」，非常有知識含金量與故事轉折！

---

### 階段三：Phase 1 網站骨架、互動實驗原型與 3D 科技聖誕水晶球實作
在 `e:\遊戲開發\christmas-science-escape` 完成專案初始化與核心程式開發：

- **前端骨架與狀態管理**：
  - 建立 `package.json`、`vite.config.ts`（拆分 `three-vendor` 與 `postfx-vendor` chunk）、`tsconfig.json`、`src/index.css`（Hygge Noir 色彩＋飄雪動畫）。
  - 實作 `src/store/gameStore.ts`（Zustand `persist` `localStorage` 自動存檔、6 碼校驗續關碼編解碼、教師模式、音訊三段切換）。
  - 實作 `src/data/levels/levelsData.ts`（完整 12 關課綱編碼、三格無劇透分鏡、三層提示與科學解密卡）。
- **核心介面與互動實驗室**：
  - `src/components/hud/TopBar.tsx`：12 道星光能量環進度條、續關碼視窗、教師模式快速預覽入口。
  - `src/components/media/ClueVideoPlayer.tsx`：含觀看前觀察提問、0.75x 慢速播放、繁中 `.vtt` 字幕，並在影片尚未算圖前自動降級為「互動三格漫畫分鏡模式」。
  - 完成 2 個高互動垂直切片：
    - `src/components/puzzles/CircuitPuzzleG4_2.tsx`（G4-2 聖誕樹彩燈 SVG 配電箱：可測試單線、短路發熱警告、串聯拔燈全滅、並聯拔燈仍亮）。
    - `src/components/puzzles/AcidBasePuzzleG5_1.tsx`（G5-1 精靈魔藥台：安全規範「禁止偷喝」警示、紫色高麗菜汁滴定變色、色盲友善幾何符號分類）。
  - 其餘 10 關透過 `src/components/puzzles/LevelPuzzleRouter.tsx` 提供可實際遊玩與通關的 POE 科學實驗原型。
- **終極獎勵：禮盒開啟與互動式 3D 科技聖誕水晶球（`src/finale/`）**：
  - `GiftBoxFinale.tsx`：12 道能量環匯聚後的互動拆禮盒儀式。
  - `SnowGlobeScene.tsx`：R3F 場景、`PerformanceMonitor`、`AdaptiveDpr`、`OrbitControls`、三級畫質即時切換、搖晃按鈕與 iOS `DeviceMotionEvent` 支援。
  - `TechChristmasTree.tsx`：多層科技線框全息聖誕樹、發光旋轉能量環、樹頂星辰、Troika SDF 發光「Merry Christmas」正反面立體字與 `<Sparkles>`。
  - `SantaSleighPath.tsx`：聖誕老公公與發光紅鼻馴鹿雪橇沿 3D `CatmullRomCurve3` 天際軌道飛行，沿途空投發光小禮物。
  - `VillageInstances.tsx`：雪白大地、溫暖發光窗戶小木屋、覆雪小松樹、暖黃街燈、戴紅圍巾雪人與冬裝村民縮影。
  - `SnowShaderParticles.tsx`：自訂 GLSL `ShaderMaterial` 球內飄雪粒子，嚴格限制於玻璃球半徑內並回應搖晃旋風衝量。
- **本機四工具鏈自動化腳本範本（`pipeline/`）**：
  - `pipeline/comfyui/batch_generate.py`（ComfyUI `127.0.0.1:8188` 上傳風格參考圖與批次下載）
  - `pipeline/blender/render_and_export_glb.py`（Blender 5.x 動態 EEVEE/Cycles 無頭 OpenEXR 算圖與 `.glb`＋`gltfpack` 匯出）
  - `pipeline/resolve/build_otio_timeline.py`（產出 `.otio` 時間軸與 `.srt`/`.vtt` 繁中字幕）
  - `pipeline/ffmpeg/transcode_web_media.py`（FFmpeg 720p WebM VP9 ＋ MP4 H.264 `+faststart` ＋ WebP 封面轉檔）

---

### 階段四：首次編譯除錯與打包驗證
- **遇到的問題與修復**：
  - 執行 `npm run typecheck` 時出現 `TS2339: Property 'env' does not exist on type 'ImportMeta'`（因尚未建立 Vite 型別宣告檔）。
  - **解法**：新增 `src/vite-env.d.ts` 引入 `/// <reference types="vite/client" />`。
- **最終驗證結果**：
  - `npm run typecheck`：0 錯誤通過。
  - `npm run build`：3.94 秒完成打包，主程式僅 **25.83 kB (gzip)**，`GiftBoxFinale` 與 Three.js / Postprocessing 成功分離延遲載入。
  - `python -m py_compile`：4 支 `pipeline/` Python 腳本全數零語法錯誤通過。
- **🎬 影片素材建議（成果展示段）**：錄製「點擊拆開禮盒 → 3D 科技聖誕水晶球升起 → 拖曳旋轉觀察科技樹上的 Merry Christmas、天空雪橇空投禮物、地面暖燈小屋與雪人 → 按下『搖晃水晶球』漫天暴風雪」的一鏡到底畫面！

---

## 後續開發紀錄模板（Phase 2–5 持續追加區）

> 未來每完成一個階段（例如：新增剩餘 10 關專屬互動實驗畫布、用 ComfyUI 產出風格聖經、用 Blender 5.3 算圖首支 15 秒微動畫、進 DaVinci Resolve 21.1 套用 Fusion 雪花、部署至 Cloudflare Pages + R2），皆依以下格式向下追加，即可成為剪輯開發紀錄片的現成腳本大綱！

```markdown
## YYYY-MM-DD｜Day X：里程碑標題
- **完成項目**：
  - ...
- **使用工具與參數**：（如 ComfyUI 模型／Seed、Blender 算圖時間、Resolve 調色節點）
- **踩雷與解法**：
  - 問題：...
  - 解法：...
- **🎬 影片素材／B-Roll 紀錄**：（錄影檔名、截圖重點、旁白亮點）
```


---

## 2026-12-14｜Day 1（改版升級）：無邊框全螢幕 3D 第一人稱探索介面與商業級視覺翻新

- **使用者回饋與改版方向**：
  - 移除網頁式導覽列、Logo、多餘文字與外框卡片，全面改為 **`100vw × 100vh` 無邊框全螢幕線上遊戲介面**（支援瀏覽器原生 Fullscreen API 與快捷鍵 `F`）。
  - 強化實境探索感：玩家可在全螢幕中 **前進、後退、左右轉向（畫面羅盤按鈕 ＋ 鍵盤 `WASD` / 方向鍵）** 尋找線索與互動機關。
  - 提升所有元件視覺精度至商業水準（3D 空間光影 Bloom、高精細漸層金屬／玻璃 SVG 實驗台、動態電流光流與上升氣泡、Web Audio 八音盒與互動音效）。
- **完成項目**：
  - 新增 `src/world/Workshop3DWorld.tsx`：全螢幕 3D 第一人稱「星光科學工坊」建築群（中央大廳八角禮盒底座與 12 顆星光能量球、左翼三年級磁力冰道與發光玻璃溫室、右翼四年級配電聖誕樹與北極天文台、深處五六年級魔藥燒杯壁爐與電磁吊車），搭配順滑鏡頭飛行與滑鼠微視差環視。
  - 新增 `src/components/hud/GameHUD.tsx`：取代網頁 TopBar，改採極簡專業遊戲介面——左上角「任務提示追蹤條（Quest Tracker）」、右上角 3 顆圓形圖示鈕（地圖選單 `M`／音效／全螢幕 `F`）、底部第一人稱方向羅盤。
  - 新增 `src/audio/soundEngine.ts`：程式化 Web Audio API 聖誕八音盒旋律與腳步、點擊、解鎖星光、錯誤警示音效。
  - 升級 `CircuitPuzzleG4_2.tsx`（黃銅鉚釘胡桃木配電箱、愛迪生鎢絲玻璃燈泡、動態電流虛線）與 `AcidBasePuzzleG5_1.tsx`（玻璃高光錐形瓶與動態上升氣泡）。
  - 升級 `SnowGlobeScene.tsx` 與 `GiftBoxFinale.tsx` 為 `100vw × 100vh` 滿版無邊框呈現。
- **🎬 影片素材／B-Roll 紀錄**：非常適合作為影片中的「Before vs. After 驚人改版對比」——從一開始的網頁卡片版，瞬間進化成全螢幕 3D 第一人稱密室探索遊戲！


---

## 2026-12-14｜Day 1（路線 2 升級）：商業級 16:9 繪本全景 ＋ 2.5D 視差與動態光塵引擎

- **完成項目**：
  - 部署首張商業級 16:9 聖誕繪本場景圖 `public/media/scenes/wing_grade3.jpg`（磁力冰道雪橇、結霜拱門、蒸氣黃銅熱可可壺與聖誕紅溫室種子艙）。
  - 新增 `src/world/ParallaxWorkshopStage.tsx`：全螢幕 `100vw × 100vh` 2.5D 視差探索引擎，結合滑鼠平滑深度視差、電影級房間微縮放轉場、60fps 動態暖光塵埃與微雪 Canvas 粒子層，以及精準貼合物件座標的脈衝菱形互動準星。
  - 於 `src/data/worldMap.ts` 支援 `useParallaxIllustration` 混合架構：已備妥商業繪本全景圖的房間自動啟用 2.5D 視差引擎，其餘房間平滑無縫銜接 3D 場景，未來只要將本機 ComfyUI 產出的 `grand_hall.jpg`、`wing_grade4.jpg`、`wing_grade56.jpg` 放入 `public/media/scenes/` 並開啟旗標即可立即升級。
- **盤點備忘**：檢查本機 `D:\ComfyUI\ComfyUI_windows_portable\ComfyUI\models` 目前為全新可攜版、尚未放入模型權重（Flux / SDXL checkpoint）；下載模型後即可於 RTX 5060 Ti 16GB 本地批次補齊其餘 3 個房間全景圖。
- **🎬 影片素材／B-Roll 紀錄**：錄製 `wing_grade3.jpg` 在全螢幕模式下滑鼠移動時的 2.5D 視差晃動與暖光塵埃飄動特寫，視覺衝擊力極強！


---

## 2026-12-14｜Day 1（全 12 關互動機關完稿）：補齊 10 關商業級互動 SVG 科學實驗台

- **完成項目**：正式移除所有選擇題原型，全 12 關 108 課綱單元皆擁有專屬互動式 SVG 科學實驗機關與即時聲光回饋：
  - **三年級**：`MagnetPuzzleG3_1`（金屬篩選＋磁極翻轉冰道推力雪橇）、`AirDissolvePuzzleG3_2`（倒扣玻璃罩排氣閥＋水溫滑桿溶解糖霜）、`PlantGrowthPuzzleG3_3`（溫室水分／空氣／溫度三變因發芽培育）
  - **四年級**：`WaterMovePuzzleG4_1`（虹吸滿水與出水口高度即時液流）、`CircuitPuzzleG4_2`（黃銅胡桃木配電箱＋愛迪生鎢絲燈泡）、`MoonPhasePuzzleG4_3`（北半球農曆初八／十五黃銅月相星盤鎖）
  - **五年級**：`AcidBasePuzzleG5_1`（紫高麗菜汁錐形瓶氣泡＋色覺友善符號）、`CombustionRustPuzzleG5_2`（壁爐油火 CO₂ 滅火＋鐵鈴鐺防鏽塗油）、`PhotosynthesisPuzzleG5_3`（生態艙光／水／CO₂ 與 O₂ 壓力表）
  - **六年級**：`HeatInsulationPuzzleG6_1`（傳導／對流／輻射三重保溫剖面模擬）、`ElectromagnetPuzzleG6_2`（線圈匝數＋串聯電池＋反接反轉指北針 180°）、`SimpleMachinePuzzleG6_3`（槓桿支點滑桿＋定／動滑輪省力儀表）
- **🎬 影片素材／B-Roll 紀錄**：可將 12 關互動機關快速剪成 15 秒節奏感十足的「全 12 關自然實驗蒙太奇（Montage）」，展現橫跨國小 3–6 年級的完整科學深度！


---

## 2026-12-14｜Day 1（新增第二章商業繪本全景）：四年級薑餅配電室與北極天文台

- **完成項目**：
  - 生成並部署同畫風商業級 16:9 場景圖 `public/media/scenes/wing_grade4.jpg`（左側薑餅磚牆紅糖漿虹吸實驗台、中央胡桃木黃銅配電箱與聖誕樹、右側極地圓頂天文台與黃銅星盤）。
  - 於 `src/data/worldMap.ts` 開啟 `wing_grade4` 之 `useParallaxIllustration: true`，並精準校準 `G4-1`（21%, 55%）、`G4-2`（56%, 74%）、`G4-3`（80%, 63%）熱點座標。
- **備註**：雲端生圖服務於產出 `wing_grade4.jpg` 後暫達配額上限（約 4 小時後重置）；其餘 2 個房間（`grand_hall.jpg`、`wing_grade56.jpg`）目前維持 3D 場景無縫銜接，待配額重置或於本機 ComfyUI（RTX 5060 Ti 16GB）載入模型後即可補齊。


---

## 2026-12-14｜Day 1（全 4 房間商業繪本全景完稿）：中央大廳與五六年級魔藥核心室全面上線

- **完成項目**：
  - 成功生成並部署最後 2 張同畫風商業級 16:9 場景圖：
    - `public/media/scenes/grand_hall.jpg`（中央八角禮盒底座與 12 孔星光槽、左右結霜與花環拱門、極光哥德彩窗雙階梯、地板紅緞帶精靈急件紙條）
    - `public/media/scenes/wing_grade56.jpg`（紫高麗菜汁三色魔藥瓶、石砌聖誕壁爐與鐵鈴鐺、高空閃電電磁鐵與指北針、槓桿滑輪禮物升降台、發光圓柱植物生態艙、極地保溫壺站）
  - 全 4 個房間皆已啟用 `useParallaxIllustration: true`，起點恢復於氣勢最震撼的「中央大廳」，完成 **100% 商業繪本 2.5D 全螢幕探索 ＋ 全 12 關專屬互動 SVG 機關 ＋ 終極 3D 科技聖誕水晶球** 完整體驗！
- **🎬 影片素材／B-Roll 紀錄**：一鏡到底錄製「中央大廳 → 左轉三年級磁力溫室 → 前進四年級薑餅配電天文台 → 前進五六年級魔藥核心室 → 返回大廳拆禮盒進入 3D 科技聖誕水晶球」，整支影片的高潮畫面全部到齊！


---

## 2026-12-14｜Day 1（端到端影音管線首發）：Blender 5.3 ＋ DaVinci Resolve 21.1 `.otio` ＋ FFmpeg 產製首支 15 秒實拍線索微動畫

- **完成項目**：正式跑通全套本機影音產製管線，產出 `G4-2 聖誕樹彩燈配電箱` 的第一支真實 15 秒（450 幀、720p 30fps）3D 線索微動畫並自動接入網站播放！
- **使用工具與實測數據**：
  - **Blender 5.3**（`pipeline/blender/generate_clue_g4_2.py`）：全自動程式化建模（電池、銅導線、黃銅燈座、愛迪生燈泡、背景聖誕樹串燈與左右串並聯對照組），於 RTX 5060 Ti 上以 `BLENDER_EEVEE` 無頭渲染 450 幀僅耗時 **1 分 08 秒**（約 0.14 秒／幀），並保留可編輯原始檔 `pipeline/output/clue_g4_2_circuit.blend`。
  - **音訊合成**（`pipeline/ffmpeg/synth_clue_audio.py`）：合成 15 秒溫馨聖誕八音盒背景配樂與 5.8s 通電亮燈／12.4s 並聯鐘聲提示音軌。
  - **DaVinci Resolve 21.1 `.otio`**（`pipeline/resolve/build_otio_timeline.py`）：產出 `pipeline/output/resolve/clue_g4_2_circuit.otio` 與對應 `.srt`/`.vtt`，可隨時於達芬奇 `File -> Import -> Timeline...` 一鍵匯入套用 Fusion 飄雪與調色模板。
  - **FFmpeg 9.0.2**（`pipeline/ffmpeg/transcode_web_media.py`）：11 秒內完成雙編碼與封面抽取，直接輸出至網站目錄：
    - `public/media/videos/clue_g4_2_circuit.webm`（VP9 + Opus，僅 **579 KB**）
    - `public/media/videos/clue_g4_2_circuit.mp4`（H.264 `+faststart` + AAC，僅 **899 KB**）
    - `public/media/posters/clue_g4_2_circuit.webp`（**3.8 KB**）
    - `public/media/subtitles/clue_g4_2_circuit.vtt`（UTF-8 繁體中文精準對時字幕）
- **🎬 影片素材／B-Roll 紀錄**：極具說服力的「AI 寫 Blender Python → 68 秒 GPU 無頭算圖 450 幀 → `.otio` 進達芬奇 → FFmpeg 壓縮成 579KB 影片自動現身網頁播放」全自動化展示段落！


---

## 2026-12-14｜Day 1（全 14 支 3D 動畫全數完工）：開場、結尾與全 12 關線索影片一次到齊

- **完成項目**：
  - 透過 `pipeline/blender/render_all_remaining.py` 與 `pipeline/run_all_media_pipeline.py` 在本機 RTX 5060 Ti 上一氣呵成完成其餘 **13 支 3D 動畫**（含 `intro_story` 開場、`outro_celebration` 破關結尾，以及 11 關自然科學線索動畫），連同先前完成的 `clue_g4_2_circuit`，全站 **14 / 14 支動畫 100% 實體化**！
  - 總耗時僅 **12 分 28 秒**（Blender 5.3 `BLENDER_EEVEE` 批次渲染 4,680 幀 720p ＋ 13 軌聖誕八音盒合成 ＋ 13 份 DaVinci Resolve 21.1 `.otio` ＋ 13 份對時繁中 `.vtt`/`.srt` ＋ FFmpeg 26 支雙編碼網頁影片與 13 張封面圖）。
  - 升級 `src/app/App.tsx` 加入全螢幕電影級「開場動畫劇院」與「破關結尾動畫劇院」，完整串起「開場動畫 → 4 大商業繪本 2.5D 房間自由探索 → 12 關 3D 影片線索＋商業級互動 SVG 實驗 → 破關結尾動畫 → 拆禮盒與全螢幕互動 3D 科技聖誕水晶球」的終極閉環！
- **🎬 影片素材／B-Roll 紀錄**：全 14 支 `.blend` 原始檔（`pipeline/output/blend/`）與 `.otio` 時間軸（`pipeline/output/resolve/`）皆已完整歸檔，未來製作開發紀錄影片時可直接匯入 DaVinci Resolve 21.1 混剪成超震撼的幕後花絮！


---

## 2026-12-14｜Day 1（正式打包部署上線）：公開網址發布與 Cloudflare Pages 一鍵部署就緒

- **完成項目**：
  - 調整 `vite.config.ts`（`base: './'`）、`levelsData.ts` 與 `worldMap.ts` 為跨根網域與子路徑通用的相對媒體路徑。
  - 建立 `public/_headers`（確保 `.vtt` 繁中字幕回傳 `Content-Type: text/vtt; charset=utf-8` 與 CORS 標頭）、`.github/workflows/deploy-pages.yml`（推送自動部署）與 `deploy-cloudflare.ps1`（一鍵部署至 Cloudflare Pages 零流量費）。
  - 推送全專案至 GitHub（`https://github.com/prayer168/christmas-science-escape`）並自動部署至公開網址：**`https://prayer168.github.io/christmas-science-escape/`**。
- **🎬 影片素材／B-Roll 紀錄**：在平板與手機上直接掃描 QR Code 或開啟公開網址，拍攝「學生／老師實際在平板全螢幕闖關並搖晃 3D 科技聖誕水晶球」作為開發紀錄片最完美的結尾！


- **Cloudflare Pages 正式上線驗證**：已透過本機已授權之 Wrangler 完成全 66 個檔案與 `_headers` 上傳，正式公開網址 **`https://christmas-science-escape.pages.dev/`** 驗證回傳 `HTTP 200`（無限流量＋全球 CDN 加速）。


---

## 2026-12-14｜Day 1（`verify-content` 科學查證與修正複驗）：清零 2 項 P1 科學模型與 4 項 P2 優化並雙雲端更新

- **查證發現與修正**（詳見 `verify_content_report.md`）：
  - **V-01 (P1)**：修正 `G4-2` 電路 SVG 導線精準接於燈泡黃銅螺紋側與底部灰色接點（避免誤導接在玻璃頂端）。
  - **V-02 (P1)**：修正 `G4-1` 虹吸等寬容器流體體積守恆（左降右升同步）並補上細管／粗管毛細對照。
  - **V-03～V-06 (P2)**：補繪 `G6-3` 定／動滑輪與槓桿刻度並將巨石調為 `160 kg`；加入 `G3-1` 金屬篩選前置鎖；新增 `prefers-reduced-motion` 與窄視窗熱點安全區；將 `G3-2` 影片大幅壓縮（MP4 16.09 MB → 1.88 MB、WebM 17.58 MB → 5.06 MB）。
- **複驗與上線**：加權總分由 90.0 提升至 **99.0 / 100（✅ 通過）**，並同步重新部署至 Cloudflare Pages 與 GitHub Pages。


---

## 2026-12-14｜Day 1（收錄至入口網站）：上架黑熊老師自然科學數位教材中心

- **完成項目**：依 `science-portal-update` 規範，於 `prayer168/science-portal`（commit `3d8b94f`）將正式版 **`https://christmas-science-escape.pages.dev/`** 以 `🎄 星光科學工坊｜聖誕自然科學密室逃脫` 加入 **`休閒（動動腦）`** 頁籤（同步寫入 `staticPortalEntries`、`DEFAULT_DATA` 與 `MATERIAL_ICON_MAP`），並經 `poll_deploy.py` 確認已正式上線。
