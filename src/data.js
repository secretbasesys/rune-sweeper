/* ============================================================
   RUNE SWEEPER — data.js
   유적·몬스터·기믹·업적·문구 데이터
   ============================================================ */
(function () {
  const D = {};

  /* ---------- 팔레트 (따뜻하고 밝은 16비트 유적) ---------- */
  D.PALETTES = {
    sand: {
      name: "사암", sky: "#8ed8e8", sky2: "#d8f2e6",
      stone: "#f0d29a", stoneHi: "#ffeec6", stoneLo: "#d2a666", stoneDeep: "#8a5c33",
      floor: "#c99a5e", floorHi: "#e0b073", floorLo: "#96652f",
      line: "#7d522c", rune: "#7b4a2a", accent: "#39b3a6", glow: "#ffe07a",
      ui: "#fff4d8", uiInk: "#5c3a1e"
    },
    moss: {
      name: "이끼", sky: "#a8dcc0", sky2: "#e6f5c8",
      stone: "#d7e2a8", stoneHi: "#f0f7c8", stoneLo: "#adc078", stoneDeep: "#5c7a3c",
      floor: "#a3b96f", floorHi: "#c2d48d", floorLo: "#738a48",
      line: "#435c2c", rune: "#4a6a30", accent: "#f0c94a", glow: "#d6ff8a",
      ui: "#f8fbe4", uiInk: "#3d5227"
    },
    crystal: {
      name: "수정", sky: "#a9e3ee", sky2: "#e4fbff",
      stone: "#d6edf0", stoneHi: "#f6ffff", stoneLo: "#a3ccd6", stoneDeep: "#4c8398",
      floor: "#a9cdd2", floorHi: "#c8e7ea", floorLo: "#76a3ac",
      line: "#3a6c7e", rune: "#3d7a92", accent: "#64e0f0", glow: "#c8ffff",
      ui: "#f0feff", uiInk: "#2b5566"
    },
    sky: {
      name: "하늘", sky: "#9fd0f2", sky2: "#e8f5ff",
      stone: "#e8f1fa", stoneHi: "#ffffff", stoneLo: "#c2d5e6", stoneDeep: "#6d8aa8",
      floor: "#b9cfe2", floorHi: "#dbeaf7", floorLo: "#8ba6bf",
      line: "#4f6f8e", rune: "#557ea2", accent: "#4fc7c0", glow: "#ffe08a",
      ui: "#f6fbff", uiInk: "#33516e"
    },
    sun: {
      name: "태양", sky: "#ffb27a", sky2: "#ffe2b0",
      stone: "#f6cf96", stoneHi: "#ffe9bf", stoneLo: "#dba46a", stoneDeep: "#96552f",
      floor: "#d5a260", floorHi: "#eec07e", floorLo: "#a26c33",
      line: "#7c431f", rune: "#8a4a24", accent: "#e6563e", glow: "#ffe15c",
      ui: "#fff5da", uiInk: "#63351a"
    }
  };

  /* ---------- 몬스터 ---------- */
  /* p = 전투력(피해·XP), spr = 스프라이트 키 */
  D.MONSTERS = {
    sandmole: { name: "모래 두더지", p: 1, spr: "mon_mole", tag: "잡몹",
      desc: "모래를 파고 다니는 작은 두더지. 사암 유적 어디에나 있다.",
      hint: "전투력 1 — 첫 레벨업을 만드는 가장 안전한 먹잇감입니다." },
    beetle: { name: "사암 딱정벌레", p: 2, spr: "mon_beetle", tag: "갑충",
      desc: "돌가루를 등에 이고 다니는 딱정벌레. 등딱지가 단단하다.",
      hint: "전투력 2. 숫자 2가 몰린 구간은 딱정벌레 무리일 가능성이 큽니다." },
    mossling: { name: "이끼 슬라임", p: 1, spr: "mon_slime", tag: "점액",
      desc: "축축한 이끼가 뭉쳐 움직인다. 밟으면 미끄럽다.",
      hint: "전투력 1. 이끼 신전에서는 1이 유난히 많아 레벨업이 빠릅니다." },
    bat: { name: "동굴 박쥐", p: 1, spr: "mon_bat", tag: "비행",
      desc: "천장에 거꾸로 매달려 있다가 숫자 틈으로 내려온다.",
      hint: "전투력 1. 좁은 틈의 숫자 1은 대개 박쥐 한 마리입니다." },
    tortoise: { name: "수정 거북", p: 3, spr: "mon_tortoise", tag: "중갑",
      desc: "수정이 자라난 등딱지. 느리지만 한 번 물면 아프다.",
      hint: "전투력 3. 숫자 3이 하나뿐인 구간이면 거북 한 마리를 의심하세요." },
    shaman: { name: "안개 주술사", p: 2, spr: "mon_shaman", tag: "안개",
      desc: "살아 있는 동안 주변 숫자를 안개로 덮는다. 먼저 잡아야 숫자가 보인다.",
      hint: "숫자가 ?로 덮인 칸은 이 주술사가 바로 옆에 있다는 표시입니다. 안개가 낀 칸을 따라가면 주술사를 찾습니다." },
    mimic: { name: "미믹", p: 3, spr: "mon_mimic", tag: "위장",
      desc: "보물상자인 척한다. 한 번 열면 상자, 한 번 더 누르면 이빨이 나온다.",
      hint: "인접 숫자에 전투력 3이 잡히는데 상자만 보인다면 미믹입니다. 첫 탭은 상자, 두 번째 탭에 이빨이 나옵니다." },
    twin: { name: "쌍둥이 석상", p: 2, spr: "mon_twin", tag: "쌍",
      desc: "하나를 깨우면 다른 하나도 함께 깨어난다. 피해도 두 배.",
      hint: "한 칸을 깨우면 다른 한 칸도 함께 깨어납니다. 피해가 두 배라 HP를 넉넉히 남기고 건드리세요." },
    scorpion: { name: "모래 전갈", p: 2, spr: "mon_scorpion", tag: "독",
      desc: "모래색 꼬리를 세우고 기다린다. 사막 유적의 단골.",
      hint: "전투력 2. 태양의 심장에서 2가 촘촘히 깔린 곳은 전갈 밀집 구간입니다." },
    lizard: { name: "룬 도마뱀", p: 1, spr: "mon_lizard", tag: "도마뱀",
      desc: "룬 조각을 먹고 자란다. 재빨라서 잡기 쉽다.",
      hint: "전투력 1. 룬 도마뱀은 약하지만 수가 많아 연쇄 레벨업의 재료가 됩니다." },
    golem: { name: "바위 골렘", p: 4, spr: "mon_golem", tag: "중갑",
      desc: "깨진 벽돌이 스스로 모여 만든 골렘. 한 방이 무겁다.",
      hint: "전투력 4. 이 유적에서 가장 무거운 한 방이니 HP 4 이상일 때만 엽니다." },
    wisp: { name: "서리 정령", p: 2, spr: "mon_wisp", tag: "정령",
      desc: "차가운 숨결로 손끝을 얼린다. 수정 회랑의 경비.",
      hint: "전투력 2. 수정 회랑의 2는 대부분 서리 정령입니다." },
    falcon: { name: "태양 매", p: 3, spr: "mon_falcon", tag: "비행",
      desc: "눈부신 날개로 급강하한다. 하늘 성채의 사냥꾼.",
      hint: "전투력 3. 하늘 성채의 3은 태양 매 — 보스 전에 HP를 정리해 두세요." },
    scarab: { name: "황금 풍뎅이", p: 1, spr: "mon_scarab", tag: "보물",
      desc: "등딱지가 금빛인 풍뎅이. 잡으면 점수가 조금 더 붙는다.",
      hint: "전투력 1인데 점수를 더 줍니다. 숫자 1 틈에서 만나면 이득입니다." }
  };

  /* ---------- 보스 ---------- */
  D.BOSSES = {
    warden: { name: "사암의 수호자", p: 11, spr: "boss", art: "boss1",
      desc: "사암의 문턱을 지키는 거대 석상. 가슴의 태양 원판이 약점이다." },
    druid: { name: "이끼의 대정령", p: 14, spr: "boss", art: "boss2",
      desc: "이끼 신전의 석판과 덩굴이 하나로 깨어난 모습. 초록 눈이 빛난다." },
    eye: { name: "수정의 눈", p: 16, spr: "boss", art: "boss3",
      desc: "수정 회랑 깊은 곳의 거대한 눈. 마주 보면 몸이 굳는다." },
    cloudwing: { name: "구름날개 성수", p: 20, spr: "boss", art: "boss4",
      desc: "하늘 성채 위를 도는 성스러운 짐승. 날개짓이 폭풍을 부른다." },
    sunking: { name: "태양을 삼킨 왕", p: 22, spr: "boss", art: "boss5",
      desc: "태양의 심장에 잠든 마지막 왕. 금이 간 가면 뒤로 불꽃이 샌다." }
  };

  /* ---------- 유적 ---------- */
  D.STAGES = [
    { id: "sand", name: "사암의 문턱", short: "숫자를 읽고 첫 몬스터를 넘어뜨려라", en: "SANDSTONE THRESHOLD", pal: "sand", cols: 9, rows: 9,
      hp: 10, boss: "warden", monsters: 12, back: "bg_stage1",
      gim: { chest: 2, spring: 2, brick: 2 },
      intro: "모래에 반쯤 묻힌 첫 유적. 숫자를 읽고 첫 몬스터를 넘어뜨려라.",
      bossHint: "가슴의 태양 원판이 약점이라고 전해진다." },
    { id: "moss", name: "이끼 신전", short: "안개 주술사의 숫자 가림을 뚫어라", en: "MOSSWROWN TEMPLE", pal: "moss", cols: 9, rows: 10,
      hp: 10, boss: "druid", monsters: 17, back: "bg_stage2",
      gim: { chest: 3, spring: 1, brick: 4, shaman: 2 },
      intro: "덩굴이 삼킨 신전. 안개 주술사가 숫자를 가리면 먼저 잡아야 한다.",
      bossHint: "덩굴을 베면 석판 사이의 초록 눈이 드러난다." },
    { id: "crystal", name: "수정 회랑", short: "쌍둥이 석상과 수정의 눈", en: "CRYSTAL GALLERY", pal: "crystal", cols: 10, rows: 10,
      hp: 11, boss: "eye", monsters: 19, back: "bg_stage3",
      gim: { chest: 3, spring: 1, brick: 3, twin: 2, mimic: 1, orb: 1, lizard: 4 },
      intro: "수정이 빛을 되돌리는 회랑. 쌍둥이 석상은 함께 깨어난다.",
      bossHint: "수정의 눈은 빛을 따라 움직인다. 등 뒤로 돌아가라." },
    { id: "sky", name: "하늘 성채", short: "룬 지뢰는 숫자에 잡히지 않는다", en: "SKY CITADEL", pal: "sky", cols: 10, rows: 11,
      hp: 12, boss: "cloudwing", monsters: 26, back: "bg_stage4",
      gim: { chest: 3, spring: 2, brick: 3, twin: 2, mimic: 2, orb: 1, shaman: 2, mine: 4, guardian: 1 },
      intro: "구름 위 성채. 룬 지뢰는 숫자에 잡히지 않으니 해제 수호자를 찾아라.",
      bossHint: "성수는 성채 꼭대기에서 날개를 편다." },
    { id: "sun", name: "태양의 심장", short: "태양을 삼킨 왕이 잠들어 있다", en: "SUNHEART SANCTUM", pal: "sun", cols: 11, rows: 11,
      hp: 13, boss: "sunking", monsters: 30, back: "bg_stage5",
      gim: { chest: 3, spring: 2, brick: 4, twin: 4, mimic: 2, orb: 1, shaman: 2, mine: 5, guardian: 1, falcon: 3 },
      intro: "마지막 유적. 태양을 삼킨 왕이 잠들어 있다.",
      bossHint: "가면의 금이 간 틈으로 불꽃이 샌다." }
  ];

  /* ---------- 기믹 도감 ---------- */
  D.GIMMICKS = [
    { id: "number", name: "숫자 룬", icon: "num",
      desc: "열린 칸의 숫자는 인접 8칸 활성 몬스터의 전투력 합입니다. 0이면 주변이 모두 안전." },
    { id: "flag", name: "메모 깃발", icon: "flag",
      desc: "길게 누르기·메모 모드·우클릭으로 위험한 칸에 깃발을 꽂습니다. 숫자 키 1~3으로 메모.",
      hint: "길게 누르면 메모 팔레트가 열립니다 — ✕는 위험, 1~9는 이 칸의 예상 전투력입니다." },
    { id: "wave", name: "0의 파문", icon: "wave",
      desc: "숫자가 0인 칸을 열면 주변 빈 칸이 물결처럼 연쇄로 열립니다." },
    { id: "levelup", name: "레벨업", icon: "heart",
      desc: "XP가 차면 즉시 레벨업. 최대 HP +1과 전체 회복, 남은 XP는 다음 레벨로 이월됩니다." },
    { id: "boss", name: "보스와 승천의 문", icon: "crown",
      desc: "보스를 쓰러뜨리면 승천의 문이 열립니다. 문을 밟으면 유적 클리어." },
    { id: "chest", name: "보물상자", icon: "chest",
      desc: "점수와 XP를 줍니다. 미믹은 상자인 척하니 숫자를 믿으세요." },
    { id: "spring", name: "회복 샘", icon: "spring",
      desc: "HP를 3 회복합니다. 레벨업 직전에 아껴 두면 좋습니다." },
    { id: "orb", name: "투시 수정구", icon: "orb",
      desc: "3×3 영역을 안전하게 드러냅니다. 몬스터는 드러나기만 하고 전투는 직접.",
      hint: "3×3의 속을 드러냅니다. 미믹은 물음표 상자, 쌍둥이는 두 눈 표시로 드러납니다." },
    { id: "brick", name: "3타 벽돌", icon: "brick",
      desc: "세 번 두드리면 부서집니다. 피해는 없지만 손이 한 번 더 갑니다." },
    { id: "mine", name: "룬 지뢰", icon: "mine",
      desc: "숫자에 잡히지 않는 함정. 열면 HP 2를 잃습니다. 해제 수호자가 지우면 XP가 됩니다.",
      hint: "숫자에 잡히지 않으니 숫자만 믿지 마세요. 해제 수호자를 먼저 찾으면 지뢰가 XP로 바뀝니다." },
    { id: "guardian", name: "해제 수호자", icon: "guardian",
      desc: "열면 인접한 룬 지뢰를 모두 해제합니다. 지뢰가 많은 유적의 구원.",
      hint: "열면 인접 지뢰가 보랏빛에서 금빛 XP로 변합니다. 지뢰가 많은 유적일수록 먼저 노리세요." },
    { id: "shaman", name: "안개 주술사", icon: "shaman",
      desc: "살아 있는 동안 주변 숫자를 ?로 가립니다. 잡으면 안개가 걷힙니다.",
      hint: "주술사가 살아 있는 동안 그 주변 숫자는 ?가 됩니다. 보라 안개가 범위를 알려 줍니다." },
    { id: "twin", name: "쌍둥이 석상", icon: "twin",
      desc: "하나를 깨우면 다른 하나도 함께 깨어나 피해와 XP가 두 배가 됩니다.",
      hint: "한쪽을 깨우면 다른 쪽도 함께 — 피해와 XP가 두 배입니다." },
    { id: "mimic", name: "미믹", icon: "mimic",
      desc: "첫 번째 탭은 상자, 두 번째 탭에 이빨이 나옵니다. 인접 숫자에 전투력이 포함됩니다.",
      hint: "첫 탭은 상자, 두 번째 탭에 이빨. 상자 위 물음표가 의심 표시입니다." }
  ];

  /* ---------- 업적 (metric, goal) ---------- */
  D.ACHIEVEMENTS = [
    { id: "first_clear", name: "첫 발걸음", desc: "첫 유적을 클리어", metric: "clears", goal: 1 },
    { id: "clear_all", name: "유적 순례자", desc: "5개 유적을 모두 클리어", metric: "clears", goal: 5 },
    { id: "kills_20", name: "몬스터 사냥꾼", desc: "몬스터 20마리 처치", metric: "kills", goal: 20 },
    { id: "kills_100", name: "유적의 청소부", desc: "몬스터 100마리 처치", metric: "kills", goal: 100 },
    { id: "kill_300", name: "전설의 탐사자", desc: "몬스터 300마리 처치", metric: "kills", goal: 300 },
    { id: "boss_1", name: "수호자를 넘어", desc: "보스 첫 처치", metric: "bossKills", goal: 1 },
    { id: "boss_5", name: "왕관 사냥", desc: "보스 5회 처치", metric: "bossKills", goal: 5 },
    { id: "level_5", name: "튼튼한 탐사자", desc: "한 판에서 레벨 5 달성", metric: "maxLevel", goal: 5 },
    { id: "level_10", name: "유적의 영웅", desc: "한 판에서 레벨 10 달성", metric: "maxLevel", goal: 10 },
    { id: "level_15", name: "태양을 이긴 자", desc: "한 판에서 레벨 15 달성", metric: "maxLevel", goal: 15 },
    { id: "hp_15", name: "든든한 심장", desc: "최대 HP 15 달성", metric: "maxHp", goal: 15 },
    { id: "hp_20", name: "심장이 두 개", desc: "최대 HP 20 달성", metric: "maxHp", goal: 20 },
    { id: "flag_50", name: "꼼꼼한 메모", desc: "깃발 50개 꽂기", metric: "flags", goal: 50 },
    { id: "chord_10", name: "한 번에 싹", desc: "자동 펼침 10회", metric: "chords", goal: 10 },
    { id: "orb_5", name: "수정구 애호가", desc: "투시 수정구 5회 사용", metric: "orbs", goal: 5 },
    { id: "spring_10", name: "샘물 마시기", desc: "회복 샘 10회", metric: "springs", goal: 10 },
    { id: "perfect_1", name: "무결점 탐사", desc: "HP 만피로 유적 클리어", metric: "perfect", goal: 1 },
    { id: "perfect_5", name: "흠집 없는 방패", desc: "HP 만피 클리어 5회", metric: "perfect", goal: 5 },
    { id: "daily_1", name: "오늘의 탐사", desc: "오늘의 유적 클리어", metric: "daily", goal: 1 },
    { id: "daily_7", name: "매일의 유적", desc: "오늘의 유적 7회 클리어", metric: "daily", goal: 7 },
    { id: "endless_5", name: "끝없는 발굴", desc: "무한 유적 5층 도달", metric: "endless", goal: 5 },
    { id: "endless_10", name: "심연의 발굴자", desc: "무한 유적 10층 도달", metric: "endless", goal: 10 },
    { id: "mimic_3", name: "미믹 감별사", desc: "미믹 3마리 처치", metric: "mimics", goal: 3 },
    { id: "twin_5", name: "쌍둥이 사냥", desc: "쌍둥이 석상 5회 처치", metric: "twins", goal: 5 }
  ];

  /* ---------- 오늘의 유적 모디파이어 ---------- */
  D.MODS = [
    { id: "power", name: "거친 유적", desc: "몬스터 전투력 +1" },
    { id: "nospring", name: "메마른 샘", desc: "회복 샘 없음" },
    { id: "lowhp", name: "가벼운 상처", desc: "시작 HP -1" },
    { id: "fog", name: "짙은 안개", desc: "안개 주술사 +1" },
    { id: "mines", name: "지뢰밭", desc: "룬 지뢰 +2" },
    { id: "twins", name: "쌍둥이 유적", desc: "쌍둥이 석상 +1쌍" },
    { id: "exp", name: "굶주린 유적", desc: "획득 XP -10%" },
    { id: "mimic", name: "의심 많은 유적", desc: "미믹 +2" }
  ];

  /* ---------- 축복 (무한 유적 층 사이) ---------- */
  D.BLESSINGS = [
    { id: "maxhp", name: "석상의 심장", desc: "영구 — 최대 HP +2 (즉시 회복)", icon: "mon_twin" },
    { id: "orb", name: "수정구의 눈", desc: "이번 층 — 투시 수정구 +1", icon: "it_orb" },
    { id: "shield", name: "룬 방패", desc: "이번 층 — 첫 피해 3 감소", icon: "it_flag" },
    { id: "xp", name: "선조의 지혜", desc: "이번 층 — XP +4", icon: "mon_scarab" },
    { id: "score", name: "유적의 보물", desc: "즉시 — 점수 +300", icon: "it_chest" }
  ];

  D.TIPS = [
    "숫자는 인접 몬스터의 전투력 합입니다.",
    "HP가 0이어도 살아 있습니다. 0 미만일 때만 패배합니다.",
    "레벨업하면 최대 HP +1과 전체 회복이 함께 옵니다.",
    "남은 위협이 0인 숫자를 탭하면 주변이 한 번에 열립니다.",
    "안개 주술사를 잡으면 가려진 숫자가 돌아옵니다.",
    "룬 지뢰는 숫자에 포함되지 않습니다.",
    "보스는 HP가 전투력 이상일 때 안전하게 잡을 수 있습니다.",
    "미믹은 두 번째 탭에서 이빨을 드러냅니다."
  ];

  window.RS_DATA = D;
})();
