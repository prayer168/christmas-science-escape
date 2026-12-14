export type ScienceDomain = '物理' | '化學與物質' | '生物' | '地球與天文';

export interface StoryboardFrame {
  timeRange: string;
  caption: string;
  visualCue: string;
  emoji: string;
}

export interface LevelDefinition {
  id: string;
  order: number;
  grade: 3 | 4 | 5 | 6;
  chapterTitle: string;
  domain: ScienceDomain;
  unitTitle: string;
  curriculumCodes: string[];
  roomTitle: string;
  roomEmoji: string;
  mysteryHook: string;
  observationQuestion: string;
  videoSlug: string;
  storyboard: StoryboardFrame[];
  hints: [string, string, string];
  debrief: {
    principle: string;
    misconceptionCleared: string;
  };
  /** 用於非專屬互動元件之 POE 科學驗證題組（Phase 1 全 12 關可玩） */
  prototypeChallenge?: {
    prompt: string;
    options: { id: string; label: string; badge: string; feedback: string; correct?: boolean }[];
  };
}

export const MEDIA_BASE_URL =
  (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/media`;

export const LEVELS: LevelDefinition[] = [
  {
    id: 'G3-1',
    order: 1,
    grade: 3,
    chapterTitle: '第一章：三年級・星光工坊入口',
    domain: '物理',
    unitTitle: '磁鐵的祕密',
    curriculumCodes: ['INe-Ⅱ-7'],
    roomTitle: '雪橇磁力導航門',
    roomEmoji: '🧲',
    mysteryHook: '導航門鎖在冰道深處，手伸不進去，桌上散落著金幣、鋁鈴鐺、鐵鑰匙與兩塊標有 N／S 的磁鐵！',
    observationQuestion: '觀察動畫裡，磁鐵靠近哪些物品會產生反應？兩個紅色 N 極靠近時發生了什麼事？',
    videoSlug: 'clue_g3_1_magnet',
    storyboard: [
      { timeRange: '0–6s', caption: '小雪精靈拿磁鐵靠近閃亮金幣與鋁鈴鐺，完全吸不起來。', visualCue: '非鐵金屬無反應', emoji: '🔔' },
      { timeRange: '7–13s', caption: '一靠近生鏽鐵鑰匙，喀噠一聲立刻吸起！', visualCue: '僅吸引含鐵物質', emoji: '🗝️' },
      { timeRange: '14–19s', caption: '兩塊磁鐵的紅色 N 極對準彼此，竟然隔空把冰上的小雪橇推了出去！', visualCue: '同極相斥隔空推力', emoji: '🛷' },
    ],
    hints: [
      '磁鐵並不是「所有亮亮的金屬」都吸得起來喔，想想看哪一種金屬才受磁力影響？',
      '重看影片 14–19 秒：如果想隔空「推開」冰道上的磁力雪橇，要讓哪兩個磁極面對面？',
      '選擇「鐵製零件」作為被吸引目標，並讓「N 極對 N 極（同極相斥）」就能推動雪橇觸動鎖孔！',
    ],
    debrief: {
      principle: '磁鐵僅能吸引含鐵、鈷、鎳的物質，並具有「同極相斥、異極相吸」的隔空磁力。',
      misconceptionCleared: '打破迷思：並非所有金屬都會被磁鐵吸引（金、銀、鋁、銅都不會）。',
    },
    prototypeChallenge: {
      prompt: '冰道上的雪橇後方貼著「紅色 N 極」，你要怎麼讓雪橇隔空向前滑進門鎖？',
      options: [
        { id: 'a', label: '拿鋁鈴鐺靠近雪橇吸引它', badge: '鋁金屬', feedback: '鋁不含鐵，磁鐵對它沒有作用喔！' },
        { id: 'b', label: '用手中磁鐵的紅色 N 極對準雪橇 N 極', badge: 'N ↔ N', feedback: '太棒了！同極相斥產生穩定推力，雪橇精準滑入鎖孔！', correct: true },
        { id: 'c', label: '用手中磁鐵的藍色 S 極對準雪橇 N 極', badge: 'S ↔ N', feedback: '異極相吸反而會把雪橇拉回來，進不了門鎖喔！' },
      ],
    },
  },
  {
    id: 'G3-2',
    order: 2,
    grade: 3,
    chapterTitle: '第一章：三年級・星光工坊入口',
    domain: '化學與物質',
    unitTitle: '奇妙的空氣與溶解',
    curriculumCodes: ['INa-Ⅱ-2', 'INc-Ⅱ-5', 'INe-Ⅱ-2', 'INe-Ⅱ-3'],
    roomTitle: '雪屋氣壓艙與熱可可爐',
    roomEmoji: '🫧',
    mysteryHook: '水箱倒扣的透明罩裡藏著一張沾滿糖霜的密碼卡，水卻怎麼也流不進去！',
    observationQuestion: '為什麼杯子垂直壓入水底時卡片還是乾的？哪一杯水把方糖溶解得最快？',
    videoSlug: 'clue_g3_2_air_dissolve',
    storyboard: [
      { timeRange: '0–7s', caption: '精靈把塞著卡片的透明杯垂直壓入水中，卡片竟然完全乾燥！', visualCue: '空氣佔有空間阻擋水流', emoji: '🥛' },
      { timeRange: '8–14s', caption: '把杯子微微傾斜，咕嚕咕嚕冒出氣泡後，水立刻湧進杯裡。', visualCue: '排出空氣水才能進入', emoji: '🫧' },
      { timeRange: '15–20s', caption: '同框對比冰水與熱可可水，熱水裡的白色糖霜瞬間溶解現出圖案。', visualCue: '升高水溫加快溶解', emoji: '☕' },
    ],
    hints: [
      '杯子看起來是「空的」，但裡面其實裝滿了看不見的物質，佔住了空間！',
      '想讓水流進去洗掉密碼卡上的糖霜，得先幫空氣開一條逃生通道，再挑能加快溶解的水溫。',
      '先「打開排氣閥（傾斜排出氣泡）」讓水進入，再將水溫調至「溫熱水」即可快速溶出密碼！',
    ],
    debrief: {
      principle: '空氣雖然看不見，但確實佔有空間；提高水溫能加快糖、鹽等物質的溶解速率，物質溶解後並未消失。',
      misconceptionCleared: '打破迷思：糖溶解在水中後並不是不見了，而是均勻分散在水中，總重量不變。',
    },
    prototypeChallenge: {
      prompt: '要讓水進入氣壓罩並以最快速度溶掉密碼卡上的糖霜，正確步驟是？',
      options: [
        { id: 'a', label: '緊閉排氣閥，直接灌入冰水', badge: '密閉＋冰水', feedback: '空氣出不去水就進不來，而且冰水溶解糖霜非常慢。' },
        { id: 'b', label: '打開排氣閥排出空氣，並注入溫熱水', badge: '排氣＋熱水', feedback: '完全正確！氣泡排出後熱水迅速湧入，糖霜立刻溶解顯現密碼！', correct: true },
        { id: 'c', label: '打開排氣閥排出空氣，注入冰塊水', badge: '排氣＋冰水', feedback: '水進去了，但冰水溫度太低，糖霜遲遲溶不開！' },
      ],
    },
  },
  {
    id: 'G3-3',
    order: 3,
    grade: 3,
    chapterTitle: '第一章：三年級・星光工坊入口',
    domain: '生物',
    unitTitle: '植物的身體與生長',
    curriculumCodes: ['INb-Ⅱ-4', 'INa-Ⅱ-7'],
    roomTitle: '聖誕溫室魔法種子艙',
    roomEmoji: '🌱',
    mysteryHook: '溫室的休眠聖誕種子必須順利發芽，才能推開通往第二章的木門！',
    observationQuestion: '觀察三盆種子的環境差異：哪一盆順利發芽了？發芽一定要土壤或烈日嗎？',
    videoSlug: 'clue_g3_3_plants',
    storyboard: [
      { timeRange: '0–7s', caption: '放大鏡特寫聖誕紅的葉子：紅色其實是苞葉，上面有交錯的網狀脈。', visualCue: '網狀脈 vs 平行脈', emoji: '🔍' },
      { timeRange: '8–14s', caption: '乾棉花組與冰塊組的種子毫無動靜；完全泡水淹沒組也悶壞了。', visualCue: '缺水／低溫／缺空氣皆不發芽', emoji: '🧊' },
      { timeRange: '15–20s', caption: '放在濕潤棉花上、透氣且溫暖的種子，冒出了嫩綠小芽！', visualCue: '水＋空氣＋適溫＝發芽', emoji: '🌱' },
    ],
    hints: [
      '種子發芽像小朋友起床一樣，需要喝水、呼吸，還不能冷到結冰！',
      '重看 8–20 秒：把種子整個淹在水底會缺少什麼？沒有土壤也能發芽嗎？',
      '選擇「濕潤棉花（有水）＋通風（有空氣）＋溫暖室溫（適溫）」就能喚醒種子！',
    ],
    debrief: {
      principle: '植物葉脈可分為網狀脈與平行脈；種子發芽的三個必要條件是「適當的水分、空氣與適宜的溫度」。',
      misconceptionCleared: '打破迷思：種子發芽不一定需要土壤或陽光，但不能整顆淹沒在水中以免缺氧。',
    },
    prototypeChallenge: {
      prompt: '請為休眠中的魔法種子挑選能順利發芽的環境設定：',
      options: [
        { id: 'a', label: '滿滿的乾燥土壤 ＋ 強光照射', badge: '乾土＋強光', feedback: '沒有水分，種子無法啟動發芽喔！' },
        { id: 'b', label: '濕潤透氣棉花 ＋ 22°C 溫暖環境', badge: '水＋空氣＋適溫', feedback: '嫩芽破殼而出！種子順利頂開了溫室門鎖！', correct: true },
        { id: 'c', label: '完全浸沒在冰水杯中 ＋ 0°C', badge: '淹水＋低溫', feedback: '太冷而且淹沒在水中會缺乏空氣喔！' },
      ],
    },
  },
  {
    id: 'G4-1',
    order: 4,
    grade: 4,
    chapterTitle: '第二章：四年級・薑餅工坊與配電室',
    domain: '化學與物質',
    unitTitle: '水的移動：毛細、虹吸與連通管',
    curriculumCodes: ['INc-Ⅱ-5', 'INc-Ⅱ-6'],
    roomTitle: '薑餅屋彩色糖漿管線',
    roomEmoji: '🧪',
    mysteryHook: '高處的紅色糖漿槽需要跨過薑餅牆流進低處量杯，精靈插了一根乾吸管卻一滴都沒流！',
    observationQuestion: '細管與粗管哪一根糖漿爬得高？虹吸管為什麼一開始不會自動流動？',
    videoSlug: 'clue_g4_1_water_move',
    storyboard: [
      { timeRange: '0–7s', caption: '粗細兩根玻璃管同時插入紅糖漿，細管裡的糖漿爬得明顯更高！', visualCue: '細縫越細毛細越明顯', emoji: '📏' },
      { timeRange: '8–14s', caption: '精靈插上空吸管苦等無效；改把軟管先灌滿水再架上，糖漿瞬間奔流！', visualCue: '虹吸必先管內裝滿水', emoji: '🌊' },
      { timeRange: '15–20s', caption: '出水口低於液面才會流出，當兩杯液面一樣高時水流就停止了。', visualCue: '出水口低於液面／連通管等高', emoji: '⚖️' },
    ],
    hints: [
      '虹吸現象靠的是管內水柱的重力拉動，如果管子裡全是空氣就拉不動喔！',
      '檢查兩個條件：(1) 管內有沒有先裝滿液體？(2) 出水口有沒有比來源液面更低？',
      '點選「先將軟管注滿糖漿」並「將出水口降到低於來源液面」，糖漿就會順利流入解鎖！',
    ],
    debrief: {
      principle: '細縫越細毛細現象越明顯；虹吸現象必須「管內充滿液體」且「出水口低於來源液面」；靜止連通管液面必等高。',
      misconceptionCleared: '打破迷思：乾吸管不會自動虹吸，且毛細現象是細管比粗管爬得更高。',
    },
    prototypeChallenge: {
      prompt: '如何啟動虹吸管線，讓高槽糖漿跨過薑餅牆流入低槽？',
      options: [
        { id: 'a', label: '用乾吸管跨過牆壁，出水口放高於來源液面', badge: '空管＋高出口', feedback: '管內沒水且出口太高，完全無法產生虹吸！' },
        { id: 'b', label: '先將管內注滿糖漿，出水口放低於來源液面', badge: '滿管＋低出口', feedback: '糖漿順利翻牆奔流，精準注滿解鎖刻度！', correct: true },
        { id: 'c', label: '先將管內注滿糖漿，但兩端液面保持完全等高', badge: '滿管＋等高', feedback: '兩端等高時符合連通管平衡，水流會靜止不動喔！' },
      ],
    },
  },
  {
    id: 'G4-2',
    order: 5,
    grade: 4,
    chapterTitle: '第二章：四年級・薑餅工坊與配電室',
    domain: '物理',
    unitTitle: '燈泡亮了：通路與串並聯',
    curriculumCodes: ['INe-Ⅱ-8', 'INe-Ⅱ-9'],
    roomTitle: '聖誕樹彩燈配電箱',
    roomEmoji: '💡',
    mysteryHook: '聖誕樹配電箱主迴路異常！聖誕老人要求改接獨立支路：萬一其中一顆燈泡燒壞，另一顆依然要保持發亮！',
    observationQuestion: '導線要接到燈泡的哪兩個位置才會亮？拆掉一顆燈泡時，哪種接法能讓另一顆繼續亮？',
    videoSlug: 'clue_g4_2_circuit',
    storyboard: [
      { timeRange: '0–7s', caption: '精靈只接一條電線到燈泡底部，燈泡毫無反應。', visualCue: '單線無法形成通路', emoji: '🔌' },
      { timeRange: '8–14s', caption: '兩條線分別接上「金屬螺紋側」與「底部灰色接點」，瞬間亮起！', visualCue: '正確接點形成通路', emoji: '💡' },
      { timeRange: '15–20s', caption: '左邊串聯拆一顆全滅；右邊並聯拆一顆，另一顆依然明亮如初！', visualCue: '並聯各支路獨立不互滅', emoji: '🎄' },
    ],
    hints: [
      '電流必須從電池正極出發，經過燈泡的「兩個不同接點」再回到負極才算通路喔！',
      '記得聖誕老人的要求：拔掉一顆燈泡時另一顆不能熄滅，這需要「各自獨立的路徑」。',
      '請將接線模式切換為「並聯通路」，並確認沒有把電池正負極直接短接！',
    ],
    debrief: {
      principle: '形成通路須連接電池正負極與燈泡的金屬螺紋及底部接點；並聯電路的各支路互不干擾，單一燈泡故障不影響其他燈泡。',
      misconceptionCleared: '打破迷思：導線不可直接將電池正負極相連（短路會導致電池發熱危險），且並非單接一條線就能亮。',
    },
  },
  {
    id: 'G4-3',
    order: 6,
    grade: 4,
    chapterTitle: '第二章：四年級・薑餅工坊與配電室',
    domain: '地球與天文',
    unitTitle: '月相變化與農曆規律',
    curriculumCodes: ['INc-Ⅱ-10'],
    roomTitle: '北極天文台星盤鎖',
    roomEmoji: '🌙',
    mysteryHook: '天文台星盤鎖上刻著「農曆初八」與「農曆十五」，必須轉出正確的月相才能開啟通往五年級實驗室的門！',
    observationQuestion: '在北半球觀察，農曆初七八（上弦月）是左邊亮還是右邊亮？月相是因為地球影子擋住嗎？',
    videoSlug: 'clue_g4_3_moon',
    storyboard: [
      { timeRange: '0–8s', caption: '精靈用手電筒照白雪球模擬太陽照月亮：亮面變化來自我們看的角度，不是地球影子！', visualCue: '反射太陽光＋日地月相對位置', emoji: '🔦' },
      { timeRange: '9–15s', caption: '日曆翻到農曆初八，夜空出現「右半邊亮」的上弦月。', visualCue: '上弦月＝右亮（上半月）', emoji: '🌓' },
      { timeRange: '16–20s', caption: '農曆十五滿月圓亮；農曆廿三則是「左半邊亮」的下弦月。', visualCue: '十五望／下弦左亮', emoji: '🌕' },
    ],
    hints: [
      '口訣小幫手：在臺灣（北半球），農曆上半月（初一到十五）月亮是從「右邊」開始慢慢亮起來的！',
      '農曆初八是上弦月（右半圓亮），農曆十五是滿月（整顆圓亮）。',
      '將星盤對應農曆初八調為「右半亮 🌓」、農曆十五調為「滿月 🌕」即可解鎖！',
    ],
    debrief: {
      principle: '月球本身不發光而是反射太陽光，因日、地、月相對位置週期性變化，在北半球呈現初一朔→初七八上弦（右亮）→十五望→廿二三下弦（左亮）。',
      misconceptionCleared: '打破迷思：日常月相變化並不是地球影子遮住月球（地球影子遮住是罕見的月食）。',
    },
    prototypeChallenge: {
      prompt: '星盤鎖要求輸入「農曆初八（上弦月）」在臺灣夜空看到的樣子，應選擇哪一個？',
      options: [
        { id: 'a', label: '🌓 右半邊亮的半圓月', badge: '右亮・上弦', feedback: '星盤咔嗒一聲對齊！北半球上弦月正是右半邊明亮！', correct: true },
        { id: 'b', label: '🌗 左半邊亮的半圓月', badge: '左亮・下弦', feedback: '左半邊亮是農曆廿二、廿三的下弦月喔！' },
        { id: 'c', label: '🌑 整顆暗掉的新月', badge: '朔月・初一', feedback: '那是農曆初一的新月（朔）喔！' },
      ],
    },
  },
  {
    id: 'G5-1',
    order: 7,
    grade: 5,
    chapterTitle: '第三章：五年級・魔藥與生態實驗室',
    domain: '化學與物質',
    unitTitle: '水溶液與酸鹼指示劑',
    curriculumCodes: ['INe-Ⅲ-4', 'INe-Ⅲ-5'],
    roomTitle: '精靈魔藥調配台',
    roomEmoji: '⚗️',
    mysteryHook: '三瓶無色聖誕魔藥的標籤全脫落了！必須找出哪一瓶是酸性、中性、鹼性，並安全歸位才能啟動淨化閥！',
    observationQuestion: '檢測未知液體可以偷喝嗎？紫色高麗菜汁滴入酸、中、鹼水溶液分別會變成什麼顏色？',
    videoSlug: 'clue_g5_1_acid_base',
    storyboard: [
      { timeRange: '0–7s', caption: '小精靈差點偷喝未知魔藥，被聖誕老人緊急制止並示範「用手輕輕搧聞」！', visualCue: '嚴禁品嚐，改用指示劑檢驗', emoji: '✋' },
      { timeRange: '8–14s', caption: '滴入紫色高麗菜汁：檸檬汁變粉紅色、食鹽水維持原本的紫色。', visualCue: '酸→粉紅／中→紫', emoji: '🟣' },
      { timeRange: '15–20s', caption: '小蘇打水立刻變成藍綠色！標籤旁還貼心印上符號方便辨識。', visualCue: '鹼→藍綠', emoji: '🧪' },
    ],
    hints: [
      '紫色高麗菜汁是天然酸鹼指示劑：遇酸偏紅粉、遇中性不變色（紫）、遇鹼偏藍綠。',
      '先點擊「紫色高麗菜汁滴管」為 A、B、C 三瓶魔藥做測試，再觀察顏色與文字標籤！',
      '粉紅色（▲ 酸）放進酸性槽、紫色（● 中）放進中性槽、藍綠色（■ 鹼）放進鹼性槽即可通關！',
    ],
    debrief: {
      principle: '水溶液可依酸鹼性分為酸性、中性與鹼性；紫色高麗菜汁遇酸變粉紅、中性呈紫、遇鹼變藍綠，石蕊試紙亦可雙向驗證。',
      misconceptionCleared: '打破迷思：水溶液不是「非酸即鹼」，還有中性（如純水、糖水、食鹽水）；且指示劑變色是化學性質反應而非單純染色。',
    },
  },
  {
    id: 'G5-2',
    order: 8,
    grade: 5,
    chapterTitle: '第三章：五年級・魔藥與生態實驗室',
    domain: '化學與物質',
    unitTitle: '空氣與燃燒、鐵生鏽',
    curriculumCodes: ['INe-Ⅲ-2', 'INe-Ⅲ-3'],
    roomTitle: '聖誕壁爐與防鏽金庫',
    roomEmoji: '🔥',
    mysteryHook: '壁爐裡的小油火突然竄高，旁邊的鐵製雪橇零件又正被融雪弄濕快要生鏽，雙重危機同時爆發！',
    observationQuestion: '小蘇打加醋產生的無形氣體為什麼能「倒出來」滅火？哪一顆鐵鈴鐺沒有生鏽？',
    videoSlug: 'clue_g5_2_combustion_rust',
    storyboard: [
      { timeRange: '0–8s', caption: '小蘇打＋醋冒出大量氣泡（CO₂），精靈沿著杯口往下倒，燭火瞬間熄滅！', visualCue: 'CO₂ 比空氣重、不可燃不助燃', emoji: '🫧' },
      { timeRange: '9–14s', caption: '另一邊的實驗盒：沾水又接觸空氣的鐵鈴鐺長滿紅褐色鐵鏽。', visualCue: '生鏽需要水＋氧氣', emoji: '🔔' },
      { timeRange: '15–20s', caption: '均勻塗上一層保護油的鐵鈴鐺，放進雪地裡依然金光閃閃！', visualCue: '隔絕水與氧即可防鏽', emoji: '🛡️' },
    ],
    hints: [
      '滅火只要移除燃燒三要素之一（可燃物、助燃物氧氣、燃點）；油火切記不可直接潑水！',
      '小蘇打加醋產生的二氧化碳比空氣重，能像棉被一樣覆蓋火源隔絕氧氣；防鏽則要隔絕水與空氣。',
      '選擇「用小蘇打＋醋傾倒二氧化碳滅火，並為鐵零件塗油防鏽」即可解除危機！',
    ],
    debrief: {
      principle: '燃燒需具備可燃物、氧氣與達到燃點；二氧化碳密度比空氣大且不助燃可隔氧滅火；鐵生鏽是鐵與水、氧氣作用產生的新物質。',
      misconceptionCleared: '打破迷思：滅火時氧氣並非 100% 耗盡，而是濃度降到不足以維持燃燒；鐵鏽是化學變化產生的新物質而非單純髒污。',
    },
    prototypeChallenge: {
      prompt: '面對壁爐小油火與潮濕的鐵製雪橇零件，最安全且科學的雙重處置是？',
      options: [
        { id: 'a', label: '直接潑大量冷水滅油火，並把鐵件泡水降溫', badge: '潑水＋泡水', feedback: '危險！油比水輕，潑水會讓油火噴濺，泡水更會讓鐵件加速生鏽！' },
        { id: 'b', label: '傾倒小蘇打＋醋產生的 CO₂ 隔氧滅火，鐵件擦乾塗油', badge: 'CO₂ 隔氧＋塗油', feedback: '完美處置！火苗安全撲滅，鐵件也獲得防鏽保護！', correct: true },
        { id: 'c', label: '拿電風扇狂吹火苗，再把鐵件放在濕毛巾上', badge: '吹風＋濕放', feedback: '吹風反而補充更多氧氣讓火更旺，濕毛巾會讓鐵件迅速生鏽！' },
      ],
    },
  },
  {
    id: 'G5-3',
    order: 9,
    grade: 5,
    chapterTitle: '第三章：五年級・魔藥與生態實驗室',
    domain: '生物',
    unitTitle: '植物的運輸與光合作用',
    curriculumCodes: ['INb-Ⅲ-7', 'INa-Ⅱ-7'],
    roomTitle: '北極光植物生態艙',
    roomEmoji: '🌿',
    mysteryHook: '生態艙的氧氣計量表跌到紅區！必須讓艙內的聖誕綠植全力進行光合作用，產出足夠氧氣才能解開氣密門！',
    observationQuestion: '葉片製造養分並釋放出閃亮氧氣泡泡時，需要哪三樣原料與能量？',
    videoSlug: 'clue_g5_3_photosynthesis',
    storyboard: [
      { timeRange: '0–7s', caption: '紅墨水沿著芹菜莖內的維管束一路往上輸送到葉脈，葉片套袋內冒出水珠。', visualCue: '莖運水、氣孔蒸散', emoji: '💧' },
      { timeRange: '8–14s', caption: '暗房裡的植物沒有產出氧氣泡泡；一打開植物燈，葉綠體開始發光！', visualCue: '光合作用必須有光能', emoji: '☀️' },
      { timeRange: '15–20s', caption: '陽光＋水＋二氧化碳進入葉片，冒出一串串閃亮氧氣（O₂）泡泡與金色養分！', visualCue: '光＋水＋CO₂ → 養分＋O₂', emoji: '✨' },
    ],
    hints: [
      '植物不是靠「吃土壤」長大的喔！想想看葉片裡的葉綠體需要哪三樣條件才能開工？',
      '檢查生態艙的三個開關：照明光線、水分補給、空氣中的二氧化碳（CO₂）。',
      '同時開啟「植物生長燈（光）＋ 根部補水（水）＋ 適量 CO₂」，氧氣表就會瞬間飆升！',
    ],
    debrief: {
      principle: '植物藉維管束運輸水分，葉片葉綠體利用光能、水分與二氧化碳進行光合作用，製造養分並釋放氧氣。',
      misconceptionCleared: '打破迷思：植物主要養分來自光合作用而非直接吃土；且植物白天與晚上都在進行呼吸作用。',
    },
    prototypeChallenge: {
      prompt: '請啟動能讓生態艙植物進行光合作用、大量釋放氧氣（O₂）的正確組合：',
      options: [
        { id: 'a', label: '全黑環境 ＋ 大量施肥 ＋ 關閉給水', badge: '無光＋缺水', feedback: '沒有光能與水分，葉綠體無法進行光合作用喔！' },
        { id: 'b', label: '開啟植物生長燈 ＋ 適量給水 ＋ 注入二氧化碳（CO₂）', badge: '光＋水＋CO₂', feedback: '氧氣計量表衝上綠區！生態艙氣密門順利開啟！', correct: true },
        { id: 'c', label: '開啟植物生長燈 ＋ 抽成真空（無空氣）', badge: '有光無氣體', feedback: '缺乏二氧化碳（CO₂）原料，光合作用無法進行！' },
      ],
    },
  },
  {
    id: 'G6-1',
    order: 10,
    grade: 6,
    chapterTitle: '第四章：六年級・極地核心控制室',
    domain: '物理',
    unitTitle: '熱的傳播與保溫',
    curriculumCodes: ['INa-Ⅲ-4', 'INa-Ⅱ-5'],
    roomTitle: '熱可可極地保溫室',
    roomEmoji: '🌡️',
    mysteryHook: '要送給雪橇隊的 80°C 熱可可必須在冰風暴中維持 65°C 以上，才能啟動最後一層熱感應門！',
    observationQuestion: '為什麼摸同溫度的鐵湯匙比木湯匙覺得冰？哪三種方式會讓熱可可的熱量溜走？',
    videoSlug: 'clue_g6_1_heat',
    storyboard: [
      { timeRange: '0–7s', caption: '熱影像透視：手上的紅色熱箭頭飛快流進鐵湯匙，流進木湯匙卻非常慢。', visualCue: '熱由高溫流向低溫／傳導快慢', emoji: '🥄' },
      { timeRange: '8–14s', caption: '沒加蓋的熱杯上方冒出上升的紅熱氣與下沉的藍冷氣（熱對流）。', visualCue: '加蓋可阻斷熱對流', emoji: '💨' },
      { timeRange: '15–20s', caption: '加上不良導體外層與亮銀色反射內壁後，熱量被牢牢鎖在杯中！', visualCue: '傳導＋對流＋輻射三重阻斷', emoji: '🧣' },
    ],
    hints: [
      '並不是「冷氣跑進來」，而是熱永遠由高溫流向低溫！保溫的祕訣是阻斷熱傳導、熱對流與熱輻射。',
      '金屬導熱太快容易散熱；杯口敞開會讓熱氣對流散失；暗色粗糙表面容易熱輻射。',
      '選擇「不良導體隔熱層（保麗龍／木質）＋ 緊密杯蓋（防對流）＋ 亮銀反射層（防輻射）」！',
    ],
    debrief: {
      principle: '熱恆由高溫物體傳向低溫物體，傳播途徑包含傳導、對流與輻射；良好保溫須同時阻斷這三種熱散失方式。',
      misconceptionCleared: '打破迷思：羽絨衣與保溫杯本身不會「發熱」，而是利用空氣與不良導體減緩熱量向外散失。',
    },
    prototypeChallenge: {
      prompt: '為極地熱可可挑選保溫效果最佳的容器配置：',
      options: [
        { id: 'a', label: '薄金屬無蓋霧黑杯', badge: '良導體＋無蓋＋霧黑', feedback: '傳導、對流、輻射三重散熱，熱可可瞬間變冰可可了！' },
        { id: 'b', label: '真空／不良導體外層 ＋ 緊密杯蓋 ＋ 亮銀內壁', badge: '三重阻斷保溫', feedback: '溫度穩穩守在 74°C！熱感應門伴隨暖光打開！', correct: true },
        { id: 'c', label: '厚木杯但不加杯蓋', badge: '僅防傳導', feedback: '雖然減緩了傳導，但杯口敞開仍會靠熱對流快速失溫！' },
      ],
    },
  },
  {
    id: 'G6-2',
    order: 11,
    grade: 6,
    chapterTitle: '第四章：六年級・極地核心控制室',
    domain: '物理',
    unitTitle: '電磁鐵與地磁',
    curriculumCodes: ['INe-Ⅲ-9', 'INe-Ⅲ-10'],
    roomTitle: '聖誕禮物電磁吊車',
    roomEmoji: '⚡',
    mysteryHook: '超重禮物鐵箱卡在貨櫃槽裡！吊車的電磁鐵目前磁力太弱吸不起來，而且最後還得反轉磁極推開安全閂！',
    observationQuestion: '怎麼讓通電線圈吸起更多迴紋針？把電池正負極反過來裝時，指北針發生了什麼事？',
    videoSlug: 'clue_g6_2_electromagnet',
    storyboard: [
      { timeRange: '0–7s', caption: '沒通電的鐵釘完全吸不起小鐵箱；通電並繞上更多線圈後，吸力瞬間倍增！', visualCue: '通電生磁／增圈數增磁力', emoji: '🧲' },
      { timeRange: '8–14s', caption: '再串聯第二顆電池，重型鐵箱穩穩被吸離地面！', visualCue: '串聯電池增強磁力', emoji: '🔋' },
      { timeRange: '15–20s', caption: '將電池正負極反轉重裝，旁邊指北針立刻 180 度大轉向！', visualCue: '反接電池反轉磁極', emoji: '🧭' },
    ],
    hints: [
      '電磁鐵不像永久磁鐵，它的磁力強弱與 N/S 磁極方向都是可以被我們自由控制的！',
      '想增強磁力：增加線圈匝數或串聯更多電池；想改變磁極方向：改變電流方向（反接電池）。',
      '選擇「增加線圈圈數＋串聯電池」吊起重箱，並「反接電池正負極」反轉磁極推開安全閂！',
    ],
    debrief: {
      principle: '通電線圈會產生磁場（電磁鐵）；增加線圈圈數、串聯電池或放入鐵棒可增強磁力；改變電池正負極連接方向會反轉磁極。',
      misconceptionCleared: '打破迷思：把電池反過來裝並不會讓電磁鐵失效，而是維持同樣磁力但 N、S 極互換。',
    },
    prototypeChallenge: {
      prompt: '如何先「增強磁力」吊起超重鐵箱，再「切換磁極」推開同極排斥安全閂？',
      options: [
        { id: 'a', label: '減少線圈數，並在鐵釘內改插木棒', badge: '弱化配置', feedback: '木棒不會被磁化且圈數變少，磁力反而更弱喔！' },
        { id: 'b', label: '增加線圈圈數＋串聯電池增強磁力，最後反接電池反轉磁極', badge: '增圈串聯＋反接極性', feedback: '電磁吊車精準完成吊掛與反極解鎖，只剩最後一關！', correct: true },
        { id: 'c', label: '反接電池就能讓磁力變成兩倍強', badge: '反接增力？', feedback: '反接電池只會改變 N/S 極方向，並不會增加磁力大小喔！' },
      ],
    },
  },
  {
    id: 'G6-3',
    order: 12,
    grade: 6,
    chapterTitle: '第四章：六年級・極地核心控制室',
    domain: '物理',
    unitTitle: '簡單機械：槓桿、滑輪與輪軸',
    curriculumCodes: ['INb-Ⅲ-4', 'INb-Ⅲ-3'],
    roomTitle: '聖誕老人重物升降台',
    roomEmoji: '⚙️',
    mysteryHook: '壓在終極禮盒機關上的「100 公斤禮物巨石」太重了！小精靈最大力氣只有 30 公斤，必須靠簡單機械四兩撥千斤！',
    observationQuestion: '槓桿支點靠近重物還是靠近雙手比較省力？定滑輪與動滑輪哪一個能省一半力氣？',
    videoSlug: 'clue_g6_3_machines',
    storyboard: [
      { timeRange: '0–8s', caption: '精靈把支點放在離雙手很近的地方，壓到臉紅也撬不動巨箱。', visualCue: '施力臂短＝費力', emoji: '😣' },
      { timeRange: '9–14s', caption: '把支點移近重物（加長施力臂），輕輕一壓巨箱就翹起來了，但手下壓距離變長！', visualCue: '施力臂＞抗力臂＝省力費時', emoji: '⚖️' },
      { timeRange: '15–20s', caption: '對比定滑輪（只改施力方向）與動滑輪（省一半力、拉兩倍繩長）。', visualCue: '動滑輪省半力', emoji: '🎡' },
    ],
    hints: [
      '槓桿原理告訴我們：支點越靠近重物，施力臂越長、抗力臂越短，就越省力！',
      '定滑輪方便改變拉繩方向但不省力；真正能幫你省下一半力氣的是「會跟著重物一起移動的滑輪」。',
      '將槓桿「支點移近重物（加長施力臂）」並搭配「動滑輪」，就能輕鬆抬起巨箱解開終極禮盒！',
    ],
    debrief: {
      principle: '槓桿施力臂大於抗力臂可省力但較費時（移動距離長）；定滑輪改變施力方向、動滑輪可省一半力但拉繩長度加倍。',
      misconceptionCleared: '打破迷思：世界上沒有「既省力又省距離（省時）」的神奇簡單機械，省力必然伴隨操作距離拉長。',
    },
    prototypeChallenge: {
      prompt: '小精靈力氣有限，要抬起 100 公斤禮物巨箱釋放終極禮盒，應採用哪套機械組合？',
      options: [
        { id: 'a', label: '支點靠近施力端（施力臂短）＋ 單顆定滑輪', badge: '費力槓桿＋定滑輪', feedback: '施力臂比抗力臂短更費力，單顆定滑輪也沒有省力效果喔！' },
        { id: 'b', label: '支點移近重物（施力臂＞抗力臂）＋ 動滑輪省半力', badge: '省力槓桿＋動滑輪', feedback: '轟隆一聲巨箱升起！12 道星光能量環全數點亮，終極聖誕禮盒解鎖了！', correct: true },
        { id: 'c', label: '用動滑輪就能同時「省一半力又少拉一半繩長」', badge: '省力又省時？', feedback: '動滑輪省一半力，但必須拉動「兩倍」的繩長，沒有既省力又省時的機械喔！' },
      ],
    },
  },
];
