import { MEDIA_BASE_URL } from './levels/levelsData';

export type RoomId = 'grand_hall' | 'wing_grade3' | 'wing_grade4' | 'wing_grade56';

export interface SceneHotspot {
  id: string;
  label: string;
  subtitle: string;
  /** 畫面百分比座標（0–100），貼合 16:9 全螢幕場景物件 */
  x: number;
  y: number;
  kind: 'level' | 'navigate' | 'giftbox' | 'clue';
  levelId?: string;
  targetRoom?: RoomId;
  clueText?: string;
  icon: string;
}

export interface RoomDefinition {
  id: RoomId;
  title: string;
  subtitle: string;
  bgImage: string;
  /** 若該房間已備妥 16:9 商業級全景圖，啟用 2.5D 視差引擎；否則退回即時 3D 場景 */
  useParallaxIllustration?: boolean;
  narration: string;
  nav: {
    forward?: { target: RoomId; label: string };
    backward?: { target: RoomId; label: string };
    left?: { target: RoomId; label: string };
    right?: { target: RoomId; label: string };
  };
  hotspots: SceneHotspot[];
}

export const ROOMS: Record<RoomId, RoomDefinition> = {
  grand_hall: {
    id: 'grand_hall',
    title: '星光科學工坊・中央大廳',
    subtitle: '平安夜 23:40｜核心禮盒處於安全鎖定狀態',
    bgImage: `${MEDIA_BASE_URL}/scenes/grand_hall.jpg`,
    useParallaxIllustration: true,
    narration:
      '暖黃串燈在挑高木樑間閃爍，中央底座上的神祕紅金禮盒正透出冰晶青微光……左右兩側與正前方的拱門通往各年級科學實驗室。',
    nav: {
      left: { target: 'wing_grade3', label: '左轉：三年級磁力溫室' },
      forward: { target: 'wing_grade56', label: '前進：五六年級魔藥核心室' },
      right: { target: 'wing_grade4', label: '右轉：四年級配電天文台' },
    },
    hotspots: [
      {
        id: 'hs_giftbox',
        label: '神祕聖誕禮盒底座',
        subtitle: '需要 12 道星光科學能量環解鎖',
        x: 50,
        y: 60,
        kind: 'giftbox',
        icon: '🎁',
      },
      {
        id: 'hs_door_g3',
        label: '磁力雪橇走廊拱門',
        subtitle: '前往第一章（三年級 3 關）',
        x: 16,
        y: 54,
        kind: 'navigate',
        targetRoom: 'wing_grade3',
        icon: '🚪',
      },
      {
        id: 'hs_door_g4',
        label: '薑餅配電室拱門',
        subtitle: '前往第二章（四年級 3 關）',
        x: 84,
        y: 54,
        kind: 'navigate',
        targetRoom: 'wing_grade4',
        icon: '🚪',
      },
      {
        id: 'hs_door_g56',
        label: '極地核心實驗室階梯',
        subtitle: '前往第三／四章（五六年級 6 關）',
        x: 50,
        y: 38,
        kind: 'navigate',
        targetRoom: 'wing_grade56',
        icon: '🧭',
      },
      {
        id: 'hs_elf_note',
        label: '雪精靈的急件紙條',
        subtitle: '點擊檢視現場線索',
        x: 29,
        y: 76,
        kind: 'clue',
        clueText:
          '「救命呀小小探員！我只是想擦亮科技水晶球，結果不小心碰到了總開關……請依序走進各個實驗室，先看每個機關旁的提示微動畫，再動手修復 12 個自然科學穩定模組！」—— 慌張的小雪精靈',
        icon: '📜',
      },
    ],
  },

  wing_grade3: {
    id: 'wing_grade3',
    title: '第一章・磁力雪橇走廊與聖誕溫室',
    subtitle: '三年級自然科學領域｜共 3 組穩定模組',
    bgImage: `${MEDIA_BASE_URL}/scenes/wing_grade3.jpg`,
    useParallaxIllustration: true,
    narration:
      '左側工作台上的冰道磁力雪橇停擺了，右側溫室的熱可可氣壓壺正冒著白煙，玻璃罩裡的聖誕種子還在沉睡……',
    nav: {
      forward: { target: 'wing_grade4', label: '前進：四年級配電天文台' },
      backward: { target: 'grand_hall', label: '後退：返回中央大廳' },
    },
    hotspots: [
      {
        id: 'hs_g3_1',
        label: 'G3-1 雪橇磁力導航門',
        subtitle: '磁鐵的祕密（INe-Ⅱ-7）',
        x: 19,
        y: 69,
        kind: 'level',
        levelId: 'G3-1',
        icon: '🧲',
      },
      {
        id: 'hs_door_to_g4',
        label: '前往四年級配電天文台',
        subtitle: '穿過結霜拱門繼續深入工坊',
        x: 50,
        y: 50,
        kind: 'navigate',
        targetRoom: 'wing_grade4',
        icon: '🚪',
      },
      {
        id: 'hs_g3_2',
        label: 'G3-2 雪屋氣壓艙與熱可可爐',
        subtitle: '奇妙的空氣與溶解',
        x: 84,
        y: 69,
        kind: 'level',
        levelId: 'G3-2',
        icon: '🫧',
      },
      {
        id: 'hs_g3_3',
        label: 'G3-3 聖誕溫室魔法種子艙',
        subtitle: '植物的身體與生長',
        x: 71,
        y: 58,
        kind: 'level',
        levelId: 'G3-3',
        icon: '🌱',
      },
    ],
  },

  wing_grade4: {
    id: 'wing_grade4',
    title: '第二章・薑餅配電室與北極天文台',
    subtitle: '四年級自然科學領域｜共 3 組穩定模組',
    bgImage: `${MEDIA_BASE_URL}/scenes/wing_grade4.jpg`,
    useParallaxIllustration: true,
    narration:
      '中央高聳的聖誕樹彩燈配電箱主迴路異常，需要改接獨立並聯支路；左側薑餅糖漿虹吸管線一滴不流，右側圓頂天文台的黃銅星盤鎖正映著銀白月光。',
    nav: {
      forward: { target: 'wing_grade56', label: '前進：五六年級魔藥核心室' },
      backward: { target: 'wing_grade3', label: '後退：三年級磁力溫室' },
      left: { target: 'grand_hall', label: '左轉：返回中央大廳' },
    },
    hotspots: [
      {
        id: 'hs_g4_1',
        label: 'G4-1 薑餅屋彩色糖漿管線',
        subtitle: '毛細、虹吸與連通管',
        x: 21,
        y: 55,
        kind: 'level',
        levelId: 'G4-1',
        icon: '🧪',
      },
      {
        id: 'hs_g4_2',
        label: 'G4-2 聖誕樹彩燈配電箱',
        subtitle: '燈泡亮了：通路與串並聯',
        x: 56,
        y: 74,
        kind: 'level',
        levelId: 'G4-2',
        icon: '💡',
      },
      {
        id: 'hs_g4_3',
        label: 'G4-3 北極天文台星盤鎖',
        subtitle: '月相變化與農曆規律',
        x: 80,
        y: 63,
        kind: 'level',
        levelId: 'G4-3',
        icon: '🌙',
      },
    ],
  },

  wing_grade56: {
    id: 'wing_grade56',
    title: '第三／四章・精靈魔藥壁爐與極地核心室',
    subtitle: '五至六年級自然科學領域｜共 6 組穩定模組',
    bgImage: `${MEDIA_BASE_URL}/scenes/wing_grade56.jpg`,
    useParallaxIllustration: true,
    narration:
      '這裡是工坊最深處的核心實驗室！魔藥燒杯、壁爐火苗、生態氧氣艙、極地保溫室、電磁吊車與重物升降台正等待修復。',
    nav: {
      backward: { target: 'wing_grade4', label: '後退：四年級配電天文台' },
      left: { target: 'grand_hall', label: '返回中央大廳' },
    },
    hotspots: [
      {
        id: 'hs_g5_1',
        label: 'G5-1 精靈魔藥調配台',
        subtitle: '水溶液與酸鹼指示劑',
        x: 18,
        y: 72,
        kind: 'level',
        levelId: 'G5-1',
        icon: '⚗️',
      },
      {
        id: 'hs_g5_2',
        label: 'G5-2 聖誕壁爐與防鏽金庫',
        subtitle: '空氣與燃燒、鐵生鏽',
        x: 32,
        y: 60,
        kind: 'level',
        levelId: 'G5-2',
        icon: '🔥',
      },
      {
        id: 'hs_g5_3',
        label: 'G5-3 北極光植物生態艙',
        subtitle: '植物的運輸與光合作用',
        x: 80,
        y: 46,
        kind: 'level',
        levelId: 'G5-3',
        icon: '🌿',
      },
      {
        id: 'hs_g6_1',
        label: 'G6-1 熱可可極地保溫室',
        subtitle: '熱的傳播與保溫',
        x: 84,
        y: 66,
        kind: 'level',
        levelId: 'G6-1',
        icon: '🌡️',
      },
      {
        id: 'hs_g6_2',
        label: 'G6-2 聖誕禮物電磁吊車',
        subtitle: '電磁鐵與地磁',
        x: 45,
        y: 23,
        kind: 'level',
        levelId: 'G6-2',
        icon: '⚡',
      },
      {
        id: 'hs_g6_3',
        label: 'G6-3 聖誕老人重物升降台',
        subtitle: '簡單機械：槓桿與滑輪',
        x: 61,
        y: 71,
        kind: 'level',
        levelId: 'G6-3',
        icon: '⚙️',
      },
    ],
  },
};
