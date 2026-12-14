# 星光科學工坊｜聖誕自然科學密室逃脫（108 課綱 3–6 年級）

結合臺灣 108 課綱國小三至六年級 12 個自然科學核心實驗、療癒可愛又帶微懸疑的「Hygge Noir」聖誕故事、互動式 3D 科技聖誕水晶球，以及本機 **ComfyUI ＋ Blender 5.x ＋ DaVinci Resolve 21.1 ＋ FFmpeg** 影音產製管線。

## 快速啟動開發伺服器

```powershell
cd e:\遊戲開發\christmas-science-escape
npm install
npm run dev
```

開啟瀏覽器進入 `http://localhost:5173` 即可體驗：
- **開場動畫頁**（含「直接預覽 3D 科技聖誕水晶球」展示按鈕）
- **工坊大廳與 12 關卡**（含教師模式、6 碼教室跨節續關碼、三層漸進提示與科學解密卡）
- **2 個完整互動實驗垂直切片**：`G4-2` 聖誕樹彩燈配電箱（SVG 通路與串並聯）與 `G5-1` 精靈魔藥調配台（紫色高麗菜汁＋色覺友善標籤）
- **終極禮盒開啟與 3D 科技聖誕水晶球**（`React.lazy` 延遲載入、3 級效能畫質切換、360° 旋轉與搖晃飄雪）

## 本機影音與 3D 資產管線（`pipeline/`）

1. **ComfyUI（`D:\ComfyUI\ComfyUI_windows_portable`）**：啟動 ComfyUI 後執行 `pipeline/comfyui/batch_generate.py` 批次生成風格一致的聖誕場景、PBR 貼圖或短動態素材。
2. **Blender 5.2 / 5.3**：執行 `pipeline/blender/render_and_export_glb.py` 無頭輸出 OpenEXR 序列或 `.glb` 模型（已自動相容 Blender 5.0+ `BLENDER_EEVEE` 引擎名稱）。
3. **DaVinci Resolve 21.1**：執行 `pipeline/resolve/build_otio_timeline.py` 產出 `.otio` 時間軸與 `.srt`/`.vtt` 字幕，於 Resolve `File -> Import -> Timeline...` 一鍵匯入套用調色、Fusion 飄雪與混音模板。
4. **FFmpeg 9.x**：執行 `pipeline/ffmpeg/transcode_web_media.py` 轉檔 720p WebM VP9 + MP4 H.264（`+faststart`）與 WebP 封面至 `public/media/`，網頁將自動升級播放真實影片。
