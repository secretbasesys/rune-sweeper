/* ============================================================
   RUNE SWEEPER — sprites.js
   16×16 코드 픽셀 스프라이트 · 타일 텍스처 · 숫자 픽셀 폰트
   ============================================================ */
window.RS = window.RS || {};
(function () {
  const S = {};

  const PAL = {
    mole:    { o: "#4a2e18", m: "#a9743f", l: "#d9a868", d: "#6e4526", a: "#ffb4a0", w: "#ffffff" },
    beetle:  { o: "#17332e", m: "#3f7d6a", l: "#93d8b4", d: "#1c4a3c", a: "#ffd166", w: "#ffffff" },
    slime:   { o: "#2f5a20", m: "#6fae3a", l: "#b7e07a", d: "#477a28", a: "#243018", w: "#ffffff" },
    bat:     { o: "#2c2142", m: "#7b5aa6", l: "#b79bdc", d: "#513a78", a: "#ffd166", w: "#ffffff" },
    tortoise:{ o: "#1d4f4d", m: "#3fa39a", l: "#9ff0e4", d: "#23706a", a: "#8ce8ff", w: "#ffffff" },
    shaman:  { o: "#3a2a52", m: "#6f5a8f", l: "#a992cc", d: "#4a3868", a: "#b9ffd0", w: "#ffffff" },
    mimic:   { o: "#5a3416", m: "#b5762f", l: "#e8b45c", d: "#7d4a1e", a: "#e9e3d0", w: "#ffffff" },
    twin:    { o: "#5e4a33", m: "#b49a72", l: "#e4d3ae", d: "#7d6647", a: "#59d6c8", w: "#ffffff" },
    scorpion:{ o: "#5c3a12", m: "#c99a3f", l: "#f0cd7a", d: "#8a6222", a: "#e0563c", w: "#ffffff" },
    lizard:  { o: "#2b4a1e", m: "#6fa03a", l: "#b3d96a", d: "#41692a", a: "#ffe066", w: "#ffffff" },
    golem:   { o: "#3c4048", m: "#7c8590", l: "#b9c2cb", d: "#535a64", a: "#ffcf5c", w: "#ffffff" },
    wisp:    { o: "#2f5c72", m: "#7fd2e8", l: "#d8f8ff", d: "#4a9cba", a: "#ffffff", w: "#ffffff" },
    falcon:  { o: "#6b3410", m: "#e08a34", l: "#ffc96a", d: "#a35a1c", a: "#fff0b0", w: "#ffffff" },
    scarab:  { o: "#6b4a0a", m: "#d8a72c", l: "#ffe27a", d: "#a47a12", a: "#5ad0c0", w: "#ffffff" },
    guardian:{ o: "#3c4a56", m: "#8aa6b4", l: "#cfe6ee", d: "#5c7686", a: "#66e6d6", w: "#ffffff" },
    mine:    { o: "#4a3a3a", m: "#8c6d63", l: "#c2a596", d: "#63483f", a: "#ff6a4a", w: "#ffffff" },
    boss:    { o: "#4a2412", m: "#b8663a", l: "#ffb066", d: "#7d3c1c", a: "#ffe066", w: "#ffffff" },
    chest:   { o: "#5a3416", m: "#b5762f", l: "#e8b45c", d: "#7d4a1e", a: "#ffe9a8", w: "#ffffff" },
    spring:  { o: "#1e5a66", m: "#41b8c8", l: "#bdf6ff", d: "#2c8798", a: "#ffffff", w: "#ffffff" },
    orb:     { o: "#2c4a6a", m: "#7cc6f0", l: "#e0f8ff", d: "#3c7aa8", a: "#ffffff", w: "#ffffff" },
    brick:   { o: "#6b4426", m: "#c08a54", l: "#e8b97a", d: "#8d5c30", a: "#f3d29a", w: "#ffffff" },
    portal:  { o: "#3a2a52", m: "#7ad8d0", l: "#f0ffff", d: "#3f9a94", a: "#ffe066", w: "#ffffff" },
    flag:    { o: "#5a2a18", m: "#e0563c", l: "#ff9a7a", d: "#a83824", a: "#fff2c8", w: "#ffffff" }
  };

  const GRIDS = {
    mole: [
      "................",
      ".....oooooo.....",
      "....ommmmmmo....",
      "...omllllllmo...",
      "..omllllllllmo..",
      "..omlaawaaalmo..",
      "..omlaawaaalmo..",
      "..omllllllllmo..",
      "..omlddlllddmo..",
      "..omllmmmmllmo..",
      "..omllllllllmo..",
      "...omllllllmo...",
      "....ommmmmmo....",
      "...oa.o..o.ao...",
      "..oa..o..o..ao..",
      "................"
    ],
    beetle: [
      "................",
      "......oooo......",
      ".....ommmmo.....",
      "....omllllmo....",
      "...omllllllmo...",
      "...omlaaaalmo...",
      "...omlaaaalmo...",
      "...omllllllmo...",
      "..ommllddllmmo..",
      ".om..mlddlm..mo.",
      ".o...mllllm...o.",
      "......mllm......",
      ".....omllmo.....",
      "....o.o..o.o....",
      "...o..o..o..o...",
      "................"
    ],
    slime: [
      "................",
      "................",
      "......oooo......",
      "....oommmmoo....",
      "...omllllllmo...",
      "..omllllllllmo..",
      "..omlaalllaamo..",
      "..omlaalllaamo..",
      "..omllllllllmo..",
      "..omlllaalllmo..",
      "..omllllllllmo..",
      "...omllllllmo...",
      "....ommmmmmo....",
      "...ommmmmmmmo...",
      "..oo.oooooo.oo..",
      "................"
    ],
    bat: [
      "................",
      "................",
      "..o..........o..",
      ".omo........omo.",
      ".ommo..oo..ommo.",
      "ommmmo om om mmo",
      "ommmmommmommmmо.",
      "ommmmoaaaommmmo.",
      "ommmmoaaaommmmo.",
      ".ommmommmommmo..",
      "..ommm.om.ommo..",
      "...omo..o..omo..",
      "....o.......o...",
      "................",
      "................",
      "................"
    ],
    tortoise: [
      "................",
      "......oooo......",
      ".....ommmmo.....",
      "....omllllmo....",
      "...omlaaaalmo...",
      "..omllllllllmo..",
      "..omlalllaalmo..",
      "..omllllllllmo..",
      "..omlalllaalmo..",
      "..omllllllllmo..",
      "...omllllllmo...",
      "....ommmmmmo....",
      "...om.o..o.mo...",
      "...o..o..o..o...",
      "................",
      "................"
    ],
    shaman: [
      "................",
      "......oooo......",
      ".....ommmmo.....",
      "....omllllmo....",
      "...omllllllmo...",
      "...omlaaaalmo...",
      "...omlaaaalmo...",
      "..omllllllllmo..",
      "..omllmmmmllmo..",
      "..omllmmmmllmo..",
      "..omllmmmmllmo..",
      "...omllllllmo...",
      "....ommmmmmo....",
      "....om.oo.mo....",
      "...oo.o..o.oo...",
      "................"
    ],
    mimic: [
      "................",
      "................",
      "...oooooooooo...",
      "..ommmmmmmmmmo..",
      "..omllllllllmo..",
      "..omlaaaaaalmo..",
      "..omllllllllmo..",
      "..oooooooooooo..",
      "..omllllllllmo..",
      "..omlaaaaaalmo..",
      "..omllllllllmo..",
      "..omlaaaaaalmo..",
      "..omllllllllmo..",
      "..ommmmmmmmmmo..",
      "...oooooooooo...",
      "................"
    ],
    twin: [
      "................",
      "....oooooooo....",
      "...omllllllmo...",
      "..omllllllllmo..",
      "..omlaaaaaalmo..",
      "..omlaaaaaalmo..",
      "..omllllllllmo..",
      "..omllaaaaalamo.",
      "..omllaaaaalmo..",
      "..omllllllllmo..",
      "..omllmmmmllmo..",
      "..omllmmmmllmo..",
      "...omllllllmo...",
      "....oooooooo....",
      "................",
      "................"
    ],
    scorpion: [
      "................",
      "...........ooo..",
      "..........ommmo.",
      "..........omlmo.",
      "...........omo..",
      "......oooo.omo..",
      ".....ommmmoomo..",
      "..ooomlllllmo...",
      ".ommmllllllmmo..",
      "omllllllmmmmmo..",
      "omllaaaaaammo...",
      ".omllllllmmo....",
      "..om.mm.mmo.....",
      ".o..o..o..o.....",
      "................",
      "................"
    ],
    lizard: [
      "................",
      "................",
      "...........ooo..",
      "..........omlmo.",
      "..oo......omamo.",
      ".ommo.....omllmo",
      "omllmoooooomllmo",
      "omlaaaallllllmo.",
      "omllllllllllmo..",
      ".omllllmmmmmo...",
      "..omlllmo.omo...",
      "...oooo...o.....",
      "................",
      "................",
      "................",
      "................"
    ],
    golem: [
      "................",
      "......oooo......",
      ".....ommmmo.....",
      "....omllllmo....",
      "....omlaalmo....",
      "....omllllmo....",
      "..oooommmmoooo..",
      ".ommmllllllmmmo.",
      ".omllllaaalllmo.",
      ".omllllllllllmo.",
      ".omllllllllllmo.",
      "..omllllllllmo..",
      "...ommmoommmo...",
      "...omo....omo...",
      "..oo.o....o.oo..",
      "................"
    ],
    wisp: [
      "................",
      ".......oo.......",
      "......ommo......",
      ".....omllmo.....",
      "....omllllmo....",
      "....omlaalmo....",
      "....omllllmo....",
      "...omllllllmo...",
      "...omllllllmo...",
      "....omllllmo....",
      "....omllllmo....",
      ".....omllmo.....",
      "......ommo......",
      ".......oo.......",
      "................",
      "................"
    ],
    falcon: [
      "................",
      ".......oo.......",
      "......ommo......",
      "..o...olmo...o..",
      ".omo..olmo..omo.",
      "ommmo.olmo.ommmo",
      "omllmoolmoomllmo",
      ".omllllllllllmo.",
      "..omllaaalllmo..",
      "...omlaaaalmo...",
      "....omllllmo....",
      ".....oooooo.....",
      "....oo....oo....",
      "...o........o...",
      "................",
      "................"
    ],
    scarab: [
      "................",
      "......oooo......",
      "....oommmmoo....",
      "...omllllllmo...",
      "..omlaaaaaalmo..",
      "..omlaaaaaalmo..",
      "..omlllaalllmo..",
      "..omlllaalllmo..",
      "..omlaaaaaalmo..",
      "...omllllllmo...",
      "....oommmmoo....",
      "......oooo......",
      ".....o....o.....",
      "................",
      "................",
      "................"
    ],
    guardian: [
      "................",
      "......oooo......",
      ".....omllmo.....",
      "....omlaalmo....",
      "....omllllmo....",
      "...omllllllmo...",
      "..omllmmmmllmo..",
      "..omlmaaamllmo..",
      "..omllmmmmllmo..",
      "..omllllllllmo..",
      "...omllllllmo...",
      "....omllllmo....",
      "....om.oo.mo....",
      "...oo.o..o.oo...",
      "................",
      "................"
    ],
    mine: [
      "................",
      "................",
      "......oooo......",
      "....oommmmoo....",
      "...omllllllmo...",
      "..omllaaaaallmo.",
      "..omlaaooaaalmo.",
      "..omlaaoaaaalmo.",
      "..omlaaooaaalmo.",
      "..omllaaaaallmo.",
      "...omllllllmo...",
      "....oommmmoo....",
      "......oooo......",
      "................",
      "................",
      "................"
    ],
    boss: [
      "................",
      "....o.o..o.o....",
      "....oooooooo....",
      "...oaaaaaaaaao..",
      "...omlllllllmo..",
      "...omlaallaalmo.",
      "...omlaallaalmo.",
      "...omlllllllmo..",
      "...omlaaaaaalmo.",
      "...omlallllalmo.",
      "..oomllllllllmoo",
      ".ommmlllllllmmmo",
      ".omlllllllllllmo",
      "..omlllllllllmo.",
      "...oooooooooo...",
      "................"
    ],
    chest: [
      "................",
      "................",
      "...oooooooooo...",
      "..omllllllllmo..",
      "..omlaaaaaalmo..",
      "..omllllllllmo..",
      "..oooooooooooo..",
      "..omlllaalllmo..",
      "..omlllaalllmo..",
      "..omllllllllmo..",
      "..omllllllllmo..",
      "..omllllllllmo..",
      "..ommmmmmmmmmo..",
      "...oooooooooo...",
      "................",
      "................"
    ],
    spring: [
      "................",
      "................",
      "....oooooooo....",
      "..oomllllllmoo..",
      ".omllllllllllmo.",
      ".omlaalllllllmo.",
      "omlllllaalllllmo",
      "omllllllllllllmo",
      "omlallllllllllmo",
      "omlllllllaalllmo",
      ".omllllllllllmo.",
      "..oomllllllmoo..",
      "....oooooooo....",
      "................",
      "................",
      "................"
    ],
    orb: [
      "................",
      ".......oo.......",
      "......ommo......",
      ".....omllmo.....",
      "....omlaalmo....",
      "....omlaalmo....",
      "....omllllmo....",
      ".....omllmo.....",
      "......ommo......",
      ".......oo.......",
      "....oooooooo....",
      "...omllllllmo...",
      "..omllllllllmo..",
      "...oooooooooo...",
      "................",
      "................"
    ],
    brick: [
      "................",
      "................",
      "..oooooooooooo..",
      "..omllllllllmo..",
      "..omllooooooom..",
      "..oooooooooooo..",
      "..omllllllllmo..",
      "..omlllloommoo..",
      "..oooooooooooo..",
      "..omllllllllmo..",
      "..omllllllllmo..",
      "..ommoolloommo..",
      "..oooooooooooo..",
      "................",
      "................",
      "................"
    ],
    portal: [
      "................",
      "..oooooooooooo..",
      "..omllllllllmo..",
      "..omlaaaaaaamo..",
      "..omlaaaaaaamo..",
      "..omlaaaaaaamo..",
      "..omlaaaaaaamo..",
      "..omlaaaaaaamo..",
      "..omlaaaaaaamo..",
      "..omlaaaaaaamo..",
      "..omllllllllmo..",
      "..omllllllllmo..",
      "..oooooooooooo..",
      "................",
      "................",
      "................"
    ],
    flag: [
      "................",
      "..........oo....",
      "........oommo...",
      "......oommmmoo..",
      "....oommmmmmoo..",
      "..oommmmmmmmo...",
      "...oommmmmmo....",
      "......oooo......",
      "......oo........",
      "......oo........",
      "......oo........",
      "......oo........",
      ".....oooo.......",
      "................",
      "................",
      "................"
    ]
  };

  /* 길이 보정 */
  function padRows(rows) {
    return rows.map(r => (r.length >= 16 ? r.slice(0, 16) : r + ".".repeat(16 - r.length)));
  }

  const cache = {};
  S.spriteCanvas = function (key, scale) {
    scale = scale || 1;
    const ck = key + "@" + scale;
    if (cache[ck]) return cache[ck];
    const pal = PAL[key] || PAL.mole;
    const rows = padRows(GRIDS[key] || GRIDS.mole);
    const c = document.createElement("canvas");
    c.width = 16 * scale; c.height = 16 * scale;
    const g = c.getContext("2d");
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const ch = rows[y][x];
        if (ch === ".") continue;
        let col = pal[ch];
        if (!col) {
          if (ch === "о") col = pal.o; // 오타 보정
          else continue;
        }
        g.fillStyle = col;
        g.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    cache[ck] = c;
    return c;
  };

  /* ---------- 픽셀 숫자 (5×7) ---------- */
  const DIG = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
    "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"]
  };
  S.digitWidth = function (text, scale) {
    scale = scale || 1;
    const n = String(text).length;
    return (n * 6 - 1) * scale;
  };
  S.drawDigits = function (ctx, text, px, py, scale, color, shadow, outline) {
    text = String(text);
    let x = px;
    for (const ch of text) {
      const g = DIG[ch];
      if (g) {
        if (outline) {
          ctx.fillStyle = outline;
          for (let y = 0; y < 7; y++) for (let xx = 0; xx < 5; xx++) {
            if (g[y][xx] !== "1") continue;
            const bx = x + xx * scale, by = py + y * scale;
            ctx.fillRect(bx - scale, by, scale, scale);
            ctx.fillRect(bx + scale, by, scale, scale);
            ctx.fillRect(bx, by - scale, scale, scale);
            ctx.fillRect(bx, by + scale, scale, scale);
          }
        }
        if (shadow) {
          ctx.fillStyle = shadow;
          for (let y = 0; y < 7; y++) for (let xx = 0; xx < 5; xx++) if (g[y][xx] === "1") ctx.fillRect(x + xx * scale + scale, py + y * scale + scale, scale, scale);
        }
        ctx.fillStyle = color;
        for (let y = 0; y < 7; y++) for (let xx = 0; xx < 5; xx++) if (g[y][xx] === "1") ctx.fillRect(x + xx * scale, py + y * scale, scale, scale);
      }
      x += 6 * scale;
    }
    return x;
  };

  /* ---------- 타일 텍스처 (팔레트별 32×32 오프스크린) ---------- */
  const tileCache = {};
  S.tile = function (pal, kind, variant) {
    const key = pal.name + "|" + kind + "|" + (variant || 0);
    if (tileCache[key]) return tileCache[key];
    const P = pal;
    const c = document.createElement("canvas");
    c.width = 32; c.height = 32;
    const g = c.getContext("2d");
    variant = variant || 0;
    if (kind === "hidden") {
      g.fillStyle = P.line; g.fillRect(0, 0, 32, 32);
      g.fillStyle = P.stoneDeep; g.fillRect(1, 3, 30, 28);
      g.fillStyle = P.stoneLo; g.fillRect(2, 2, 28, 27);
      g.fillStyle = P.stone; g.fillRect(2, 2, 27, 24);
      g.fillStyle = P.stoneHi; g.fillRect(2, 2, 27, 3); g.fillRect(2, 5, 3, 17);
      g.fillStyle = P.stoneLo; g.fillRect(6, 25, 23, 3);
      g.fillStyle = P.stoneDeep; g.fillRect(29, 5, 1, 20); g.fillRect(6, 29, 22, 1);
      // 이끼·모래 알갱이
      g.fillStyle = P.floorLo;
      for (let i = 0; i < 14; i++) {
        const x = 4 + ((i * 11 + variant * 7) % 23), y = 4 + ((i * 7 + variant * 5) % 20);
        g.fillRect(x, y, 2, 2);
      }
      g.fillStyle = P.stoneHi;
      g.fillRect(4 + variant, 4 + variant, 2, 2);
      // 룬 무늬 (기하학)
      g.fillStyle = P.rune;
      g.globalAlpha = 0.75;
      if (variant === 0) {
        g.fillRect(14, 7, 2, 2); g.fillRect(12, 9, 2, 2); g.fillRect(16, 9, 2, 2);
        g.fillRect(10, 11, 2, 2); g.fillRect(18, 11, 2, 2); g.fillRect(12, 13, 2, 2); g.fillRect(16, 13, 2, 2);
        g.fillRect(14, 15, 2, 2); g.fillRect(14, 19, 2, 2); g.fillRect(14, 22, 2, 2);
      } else if (variant === 1) {
        g.fillRect(9, 20, 2, 2); g.fillRect(11, 18, 2, 2); g.fillRect(13, 16, 2, 2);
        g.fillRect(15, 14, 2, 2); g.fillRect(17, 12, 2, 2); g.fillRect(19, 10, 2, 2);
        g.fillRect(11, 10, 2, 2); g.fillRect(13, 12, 2, 2); g.fillRect(15, 14, 2, 2);
        g.fillRect(17, 16, 2, 2); g.fillRect(19, 18, 2, 2);
      } else {
        g.fillRect(12, 10, 8, 2); g.fillRect(10, 12, 2, 8); g.fillRect(20, 12, 2, 8); g.fillRect(12, 20, 8, 2);
        g.fillRect(14, 14, 4, 4);
      }
      g.globalAlpha = 1;
      g.fillStyle = P.stoneHi;
      g.fillRect(14, 10, 2, 2);
    } else if (kind === "open") {
      g.fillStyle = P.line; g.fillRect(0, 0, 32, 32);
      g.fillStyle = P.floorLo; g.fillRect(2, 2, 28, 28);
      g.fillStyle = P.floor; g.fillRect(2, 2, 28, 27);
      g.fillStyle = "rgba(80,48,22,.13)"; g.fillRect(2, 2, 28, 3); g.fillRect(2, 5, 2, 24);
      g.fillStyle = "rgba(255,255,255,.13)"; g.fillRect(4, 29, 26, 1);
      g.fillStyle = P.floorLo;
      for (let i = 0; i < 10; i++) {
        const x = 5 + ((i * 9 + variant * 5) % 21), y = 7 + ((i * 5 + variant * 3) % 18);
        g.fillRect(x, y, 2, 2);
      }
      g.fillStyle = P.floorHi; g.fillRect(6 + variant * 2, 8, 2, 2);
    } else if (kind === "bossfloor") {
      g.fillStyle = P.line; g.fillRect(0, 0, 32, 32);
      g.fillStyle = P.floorLo; g.fillRect(2, 2, 28, 28);
      g.fillStyle = P.floor; g.fillRect(4, 4, 24, 24);
      g.fillStyle = P.accent; g.fillRect(6, 6, 20, 2); g.fillRect(6, 24, 20, 2); g.fillRect(6, 6, 2, 20); g.fillRect(24, 6, 2, 20);
      g.fillStyle = P.glow; g.fillRect(14, 14, 4, 4);
    }
    tileCache[key] = c;
    return c;
  };

  /* ---------- 생성 스프라이트 이미지 ---------- */
  S.images = {};
  S.preload = function (map) {
    for (const k in map) {
      if (!/^(mon_|it_|boss\d)/.test(k)) continue;
      const im = new Image();
      im.src = map[k];
      S.images[k] = im;
    }
  };
  S.img = function (key) { return S.images[key]; };

  /* ---------- 깃발 (팔레트 무관) ---------- */
  S.flagCanvas = function () {
    if (cache["flagTile"]) return cache["flagTile"];
    const c = document.createElement("canvas"); c.width = 16; c.height = 16;
    const g = c.getContext("2d");
    // 깃대
    g.fillStyle = "#5a3a22"; g.fillRect(7, 4, 2, 9);
    g.fillRect(6, 12, 4, 1);
    // 깃발
    g.fillStyle = "#e0563c";
    g.fillRect(9, 4, 4, 1); g.fillRect(9, 5, 5, 1); g.fillRect(9, 6, 4, 1); g.fillRect(9, 7, 3, 1);
    g.fillStyle = "#ff9a7a"; g.fillRect(9, 4, 4, 1);
    g.fillStyle = "#fff2c8"; g.fillRect(10, 5, 1, 1);
    cache["flagTile"] = c;
    return c;
  };

  S.memoCanvas = function (num, color) {
    const key = "memo" + num + color;
    if (cache[key]) return cache[key];
    const c = document.createElement("canvas"); c.width = 16; c.height = 16;
    const g = c.getContext("2d");
    g.font = "700 11px Galmuri11, monospace";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "rgba(0,0,0,.35)";
    g.fillText(String(num), 8.5, 9.5);
    g.fillStyle = color;
    g.fillText(String(num), 8, 9);
    cache[key] = c;
    return c;
  };

  S.validate = function () {
    const bad = [];
    for (const k in GRIDS) GRIDS[k].forEach((r, i) => { if (r.length > 16 || r.length < 0) bad.push(k + ":" + i + ":" + r.length); });
    return bad;
  };

  window.RS_SPRITES = S;
})();
