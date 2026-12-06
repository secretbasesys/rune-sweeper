/* ============================================================
   RUNE SWEEPER — render.js
   32px 보드 캔버스 렌더러 · 코드 타일 + 생성 스프라이트 + 연출
   ============================================================ */
window.RS = window.RS || {};
(function () {
  const D = window.RS_DATA, SP = window.RS_SPRITES, G = window.RS.G;
  const R = window.RS.R = {};
  const T = 32;
  let cv = null, ctx = null, run = null, S = 2, cssW = 0, cssH = 0;
  let parts = [], rings = [], floats = [], beams = [], orbs = [], flashes = [];
  let links = [], converts = [];
  let last = 0, raf = null, running = false, press = null, shakes = 0, shakeT = 0;

  const NUM_COLORS = ["#5c3a1e", "#1f55b8", "#1f7a3a", "#c03020", "#6a2f9e", "#a85412", "#177a7a", "#a02a5e", "#3a3a3a", "#7a4a00", "#7a4a00"];

  R.init = function (canvas) {
    cv = canvas; ctx = cv.getContext("2d");
    last = performance.now();
    if (!running) { running = true; raf = requestAnimationFrame(loop); }
  };

  R.setRun = function (r) {
    run = r; parts = []; rings = []; floats = []; beams = []; orbs = []; flashes = []; shakes = 0;
    links = []; converts = [];
    R.resize();
  };

  R.resize = function () {
    if (!cv || !run) return;
    const wrap = document.getElementById("boardWrap");
    const box = wrap ? wrap.getBoundingClientRect() : { width: 360, height: 480 };
    const availW = Math.max(160, box.width - 12);
    const art = document.getElementById("stageArt");
    const artH = (art && !art.classList.contains("hidden") && art.offsetHeight) ? art.offsetHeight + 8 : 0;
    const availH = Math.max(160, box.height - 12 - artH);
    const bw = run.cols * T, bh = run.rows * T;
    const fit = Math.min(availW / bw, availH / bh);
    S = Math.max(1, Math.min(4, Math.round(fit * (window.devicePixelRatio > 1.5 ? 1.5 : 2))));
    cssW = Math.min(availW, bw * fit * 0.999);
    cssH = cssW * bh / bw;
    if (cssH > availH) { cssH = availH; cssW = cssH * bw / bh; }
    cv.width = bw * S; cv.height = bh * S;
    cv.style.width = Math.round(cssW) + "px"; cv.style.height = Math.round(cssH) + "px";
    if (ctx) ctx.imageSmoothingEnabled = false;
  };

  R.picURL = function (key) { return (window.RS_ASSETS && window.RS_ASSETS[key]) || ""; };
  R.spriteURL = R.picURL;
  R.bossArt = function (art) { return R.picURL(art); };
  R.info = function () { return { S, cssW, cssH, cols: run && run.cols, rows: run && run.rows, tile: T }; };

  function sprKey(c) {
    if (c.kind === "boss") return "mon_boss";
    if (c.monId && D.MONSTERS[c.monId]) return D.MONSTERS[c.monId].spr;
    return "";
  }
  const ITEM_SPR = { chest: "it_chest", spring: "it_spring", orb: "it_orb", brick: "it_brick", mine: "it_mine", guardian: "it_guardian", portal: "it_portal", gem: "it_scarab" };

  function drawPic(key, dx, dy, dw, dh, alpha) {
    const im = SP.img(key);
    if (!im || !im.complete || !im.naturalWidth) return false;
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.drawImage(im, dx, dy, dw, dh);
    if (alpha != null) ctx.globalAlpha = 1;
    return true;
  }

  /* ---------------- 이벤트 → 연출 ---------------- */
  R.pushEvents = function (events, now) {
    if (!run || !events) return;
    now = now || performance.now();
    let oi = 0;
    for (const ev of events) {
      const cx = (ev.x + 0.5) * T, cy = (ev.y + 0.5) * T;
      switch (ev.type) {
        case "open": {
          const c = run.cells[ev.y * run.cols + ev.x];
          if (c) c.animAt = now + (ev.wave ? oi * 16 : 0);
          if (ev.wave) oi++;
          if ((ev.num || 0) === 0) addRing(cx, cy, 8, 52, "#fff3c8");
          else addDust(cx, cy, 4, run.pal);
          break;
        }
        case "wave": addRing(cx, cy, 10, 78, "#ffe9a8"); break;
        case "kill": {
          addDust(cx, cy, 10, run.pal);
          addSlash(ev.x, ev.y);
          addFloat(cx, Math.max(18, cy - 10), "-" + ev.power, "#c8301c", 1);
          addFloat(cx + 10, cy + 10, "+" + ev.power, "#1478b8", 0.8);
          shakes = Math.max(shakes, 1.6);
          for (let i = 0; i < 3; i++) addOrb(cx, cy, cx + (Math.random() * 40 - 20), -20, "#8ff0ff", 320 + i * 60);
          break;
        }
        case "damage": {
          addFloat(cx, Math.max(20, cy - 12), "-" + ev.amount, "#c8301c", 1.15);
          addFlash(ev.x, ev.y, "rgba(224,68,44,.5)");
          shakes = Math.max(shakes, 2.6);
          break;
        }
        case "levelup": {
          const px = run.cols * T / 2, py = run.rows * T / 2;
          for (let i = 0; i < 30; i++) {
            const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 80;
            parts.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.9 + Math.random() * 0.5, max: 1.4, col: i % 2 ? "#ffe066" : "#fff6c8", sz: 3 });
          }
          addRing(px, py, 10, 150, "#ffe066");
          addRing(px, py, 4, 70, "#fffbe0");
          beams.push({ x: px, y: py, life: 0, max: 0.7, col: "#ffe066" });
          floats.push({ x: px, y: py - 26, text: "레벨 업", big: true, life: 0, max: 1.25, col: "#ffe066" });
          flashes.push({ t: 0, life: 0.5, col: "rgba(255,224,102,.45)" });
          shakes = Math.max(shakes, 3);
          break;
        }
        case "spring": {
          addFloat(cx, cy - 10, "+" + ev.amount, "#1f8a4c", 1.05);
          for (let i = 0; i < 10; i++) addOrb(cx, cy, cx + (Math.random() * 30 - 15), -10, "#9fe8ff", 420 + i * 30);
          break;
        }
        case "chest": { addFloat(cx, cy - 10, "+50", "#b87a12", 1); addDust(cx, cy, 8, "sun"); break; }
        case "orb": {
          addRing(cx, cy, 8, 86, "#8ff0ff");
          for (const c of (ev.cells || [])) addDust((c.x + 0.5) * T, (c.y + 0.5) * T, 3, "crystal");
          break;
        }
        case "mine": {
          addFloat(cx, cy - 10, "-2", "#c8301c", 1);
          addRing(cx, cy, 6, 40, "#ff7a4a");
          addDust(cx, cy, 10, "sun");
          shakes = Math.max(shakes, 2.4);
          break;
        }
        case "guardian": {
          addRing(cx, cy, 10, 78, "#66e6d6");
          for (const c of (ev.cleared || [])) {
            const px = (c.x + 0.5) * T, py = (c.y + 0.5) * T;
            addRing(px, py, 15, 5, "#b27ae0");
            converts.push({ x: px, y: py, life: 0, max: 0.95 });
            for (let i = 0; i < 4; i++) addOrb(px, py, px + (Math.random() * 26 - 13), py - 34, "#ffe066", 280 + i * 55);
            addFloat(px, py - 6, "+2", "#a06a20", 0.95);
          }
          break;
        }
        case "twin": {
          addSlash(ev.x, ev.y); addSlash(ev.x2, ev.y2);
          addFloat(cx, cy - 10, "-" + ev.power, "#c8301c", 1.1);
          links.push({ x1: cx, y1: cy, x2: (ev.x2 + 0.5) * T, y2: (ev.y2 + 0.5) * T, life: 0, max: 0.6 });
          addRing((ev.x2 + 0.5) * T, (ev.y2 + 0.5) * T, 4, 22, "#e0644a");
          shakes = Math.max(shakes, 2.4);
          break;
        }
        case "fogClear": addRing(run.cols * T / 2, run.rows * T / 2, 12, 100, "#d8f2ff"); break;
        case "bossDown": {
          addRing(cx, cy, 12, 160, "#fff3c8");
          addRing(cx, cy, 4, 70, "#ffffff");
          for (let i = 0; i < 36; i++) {
            const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 110;
            parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, max: 1.2, col: i % 2 ? "#ffcf5c" : "#ff8a5c", sz: 3 });
          }
          flashes.push({ t: 0, life: 0.7, col: "rgba(255,240,190,.7)" });
          shakes = Math.max(shakes, 4);
          break;
        }
        case "threat": {
          addRing(cx, cy, 4, 30, "#e6a93a");
          addFloat(cx, Math.max(18, cy - 10), "!" + ev.power, "#a06a20", 0.9);
          break;
        }
        case "mark": {
          addRing(cx, cy, 3, 22, ev.mark ? "#ffe9a8" : "#c8b89a");
          break;
        }
        case "brick": { addDust(cx, cy, 5, "sand"); shakes = Math.max(shakes, 1); break; }
        case "clear": {
          flashes.push({ t: 0, life: 0.8, col: "rgba(255,250,220,.85)" });
          for (let i = 0; i < 48; i++) {
            const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 120;
            parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 1.2, max: 1.4, col: i % 3 ? "#ffe066" : "#ffffff", sz: 3 });
          }
          break;
        }
      }
    }
  };

  function addDust(x, y, n, pal) {
    const p = typeof pal === "string" ? D.PALETTES[pal] : (pal || D.PALETTES.sand);
    const cols = [p.stoneLo, p.stone, p.floorLo, p.stoneHi];
    for (let i = 0; i < n; i++) {
      parts.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 60, life: 0.4 + Math.random() * 0.4, max: 0.8, col: cols[i % cols.length], sz: 2 + Math.random() * 2 });
    }
  }
  function addRing(x, y, r0, r1, col) { rings.push({ x, y, r0, r1, life: 0, max: 0.6, col, w: 3 }); }
  function addFloat(x, y, text, col, size) { floats.push({ x, y, text, col, size: size || 1, life: 0, max: 1.05 }); }
  function addSlash(x, y) { for (let i = 0; i < 2; i++) floats.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, slash: true, life: -i * 0.06, max: 0.3, col: "#fff6d8" }); }
  function addBeam(x, y, col) { beams.push({ x, y, life: 0, max: 1.1, col }); }
  function addOrb(x, y, tx, ty, col, delay) { orbs.push({ x, y, tx, ty, life: -(delay || 0) / 1000, max: 0.6, col }); }
  function addFlash(x, y, col) { flashes.push({ x, y, t: 0, life: 0.3, col, tile: true }); }

  R.shake = function (n) { shakes = Math.max(shakes, n || 2); };
  R.nowPress = function (x, y) { press = { x, y, t: performance.now() }; };

  /* ---------------- 루프 ---------------- */
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!run || !ctx) return;
    update(dt);
    draw(t);
  }

  function update(dt) {
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt; p.life += dt; }
    parts = parts.filter(p => p.life < p.max);
    for (const r of rings) r.life += dt;
    rings = rings.filter(r => r.life < r.max);
    for (const f of floats) f.life += dt;
    floats = floats.filter(f => f.life < f.max);
    for (const b of beams) b.life += dt;
    beams = beams.filter(b => b.life < b.max);
    for (const o of orbs) { o.life += dt; const k = Math.max(0, Math.min(1, o.life / o.max)); o.cx = o.x + (o.tx - o.x) * k; o.cy = o.y + (o.ty - o.y) * k - Math.sin(k * Math.PI) * 18; }
    orbs = orbs.filter(o => o.life < o.max);
    for (const f of flashes) f.t += dt;
    flashes = flashes.filter(f => f.t < f.life);
    for (const l of links) l.life += dt;
    links = links.filter(l => l.life < l.max);
    for (const c of converts) c.life += dt;
    converts = converts.filter(c => c.life < c.max);
    if (shakes > 0) shakes = Math.max(0, shakes - dt * 16);
    if (press && performance.now() - press.t > 260) press = null;
  }

  function draw(t) {
    const W = run.cols * T, H = run.rows * T;
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    if (shakes > 0.2) ctx.translate((Math.random() - 0.5) * shakes * 2, (Math.random() - 0.5) * shakes * 2);
    ctx.fillStyle = "rgba(90,58,30,.2)";
    ctx.fillRect(2, 4, W - 4, H - 4);
    ctx.fillStyle = "#5c3a1e";
    ctx.fillRect(0, 0, W, H);

    const pal = D.PALETTES[run.pal] || D.PALETTES.sand;
    const now = performance.now();
    for (const c of run.cells) {
      const px = c.x * T, py = c.y * T;
      const anim = c.animAt ? Math.min(1, (now - c.animAt) / 170) : 1;
      drawTile(c, px, py, anim, pal);
    }

    for (const p of parts) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y, p.sz, p.sz);
    }
    ctx.globalAlpha = 1;
    for (const r of rings) {
      const k = r.life / r.max;
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = r.col; ctx.lineWidth = r.w || 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * easeOut(k), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const b of beams) {
      const k = b.life / b.max;
      ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k)) * 0.8;
      const g = ctx.createLinearGradient(b.x, 0, b.x, H);
      g.addColorStop(0, "rgba(255,255,220,0)"); g.addColorStop(0.5, b.col); g.addColorStop(1, "rgba(255,240,150,0)");
      ctx.fillStyle = g;
      ctx.fillRect(b.x - 16 - k * 10, 0, 32 + k * 20, H);
    }
    ctx.globalAlpha = 1;
    for (const o of orbs) {
      if (o.life < 0) continue;
      const a = Math.min(1, 1 - o.life / o.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = o.col;
      ctx.fillRect(o.cx - 2, o.cy - 2, 4, 4);
      ctx.globalAlpha = a * 0.35;
      ctx.fillRect(o.cx - 4, o.cy - 4, 8, 8);
    }
    ctx.globalAlpha = 1;
    for (const f of floats) {
      if (f.life < 0) continue;
      const k = f.life / f.max;
      ctx.globalAlpha = Math.max(0, 1 - k * k);
      if (f.slash) {
        ctx.strokeStyle = f.col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(f.x - 15, f.y - 15); ctx.lineTo(f.x + 15, f.y + 15); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(f.x + 10, f.y - 14); ctx.lineTo(f.x + 15, f.y - 9); ctx.stroke();
      } else if (f.big) {
        ctx.font = "700 12px Galmuri11, monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(110,60,10,.9)";
        ctx.strokeText(f.text, f.x, f.y - k * 8);
        ctx.fillStyle = f.col;
        ctx.fillText(f.text, f.x, f.y - k * 8);
        ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      } else {
        const w = SP.digitWidth(f.text, 2);
        SP.drawDigits(ctx, f.text, Math.round(f.x - w / 2), Math.round(f.y - k * 20), 2, f.col, "rgba(60,30,10,.35)", "#fff8ea");
      }
    }
    ctx.globalAlpha = 1;
    for (const l of links) {
      const k = l.life / l.max;
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.strokeStyle = "#e0644a"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
      ctx.setLineDash([]);
      for (const [px, py] of [[l.x1, l.y1], [l.x2, l.y2]]) {
        ctx.fillStyle = "#fff4e0"; ctx.fillRect(px - 8, py - 8, 16, 16);
        ctx.fillStyle = "#c8301c"; ctx.fillRect(px - 5, py - 3, 3, 3); ctx.fillRect(px + 2, py - 3, 3, 3);
      }
    }
    ctx.globalAlpha = 1;
    for (const c of converts) {
      const k = c.life / c.max;
      const s = Math.max(3, 22 * (1 - k));
      ctx.globalAlpha = Math.max(0, 0.9 * (1 - k * 0.55));
      const r = Math.round(150 + 105 * k), g2 = Math.round(110 + 110 * k), b2 = Math.round(220 - 150 * k);
      ctx.fillStyle = "rgb(" + r + "," + g2 + "," + b2 + ")";
      ctx.fillRect(c.x - s / 2, c.y - s / 2, s, s);
      if (k > 0.35) {
        ctx.globalAlpha = (k - 0.35) * 1.2;
        ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(c.x, c.y, 6 + 16 * (k - 0.35) / 0.65, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    for (const f of flashes) {
      const k = f.t / f.life;
      ctx.globalAlpha = (1 - k) * (f.tile ? 0.85 : 1);
      ctx.fillStyle = f.col;
      if (f.tile) ctx.fillRect(f.x * T, f.y * T, T, T);
      else ctx.fillRect(0, 0, W, H);
    }
    ctx.globalAlpha = 1;
    if (press) {
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2;
      ctx.strokeRect(press.x * T + 2, press.y * T + 2, T - 4, T - 4);
    }
  }

  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }

  function drawTile(c, px, py, anim, pal) {
    const scale = anim < 1 ? 0.72 + 0.28 * easeOut(anim) : 1;
    const a = anim < 1 ? 0.4 + 0.6 * anim : 1;
    ctx.save();
    ctx.globalAlpha = a;
    if (scale < 1) {
      const off = (1 - scale) * (T / 2);
      ctx.translate(px + off, py + off);
      ctx.scale(scale, scale);
    } else ctx.translate(px, py);

    const openTex = c.opened || c.kind === "portal";
    const tex = openTex ? SP.tile(pal, c.kind === "portal" ? "bossfloor" : "open", hashVar(c)) : SP.tile(pal, "hidden", c.kind === "brick" ? 2 : hashVar(c));
    ctx.drawImage(tex, 0, 0);
    if ((c.x + c.y) % 2 === 0) { ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(2, 2, T - 4, T - 4); }

    if (!openTex) {
      if (c.kind === "boss") { ctx.fillStyle = "rgba(255,224,102,.95)"; ctx.fillRect(T - 8, 7, 2, 2); ctx.fillRect(7, 9, 2, 2); }
      if (c.exposed) drawExposed(c, pal);
      const mk = c.mark || 0;
      if (mk === 10) {
        drawPic("it_flag", 1, 1, T - 2, T - 2);
      } else if (mk >= 1) {
        const txt = String(mk), sc = 2, w = SP.digitWidth(txt, sc);
        const bx = Math.round((T - w) / 2), by = Math.round(T / 2 - 7);
        ctx.fillStyle = "rgba(255,248,232,.95)";
        ctx.fillRect(bx - 3, by - 2, w + 6, 18);
        ctx.strokeStyle = "rgba(150,100,52,.85)"; ctx.lineWidth = 1.5;
        ctx.strokeRect(bx - 3, by - 2, w + 6, 18);
        SP.drawDigits(ctx, txt, bx, by, sc, NUM_COLORS[Math.min(10, mk)] || "#7a4a00", null);
      }
      if (c.known > 9 && mk !== 10) {
        ctx.fillStyle = "#fff8e8"; ctx.fillRect(T - 11, 1, 10, 12);
        ctx.fillStyle = "#d8402a"; ctx.fillRect(T - 8, 3, 4, 6); ctx.fillRect(T - 8, 10, 4, 2);
      }
      if (c.kind === "brick" && c.brick > 0) {
        ctx.strokeStyle = "rgba(80,45,20,.8)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(13, 15); ctx.lineTo(9, 23); ctx.stroke();
        if (c.brick > 1) { ctx.beginPath(); ctx.moveTo(22, 7); ctx.lineTo(17, 15); ctx.lineTo(23, 25); ctx.stroke(); }
      }
    } else {
      drawOpen(c, pal);
    }
    /* 안개 주술사의 가림 범위 — 보라 안개가 천천히 떠다닌다 */
    if (G.fogged(run, c.x, c.y)) {
      const tt = performance.now() / 620 + (c.x * 0.7 + c.y * 1.3);
      ctx.fillStyle = "rgba(124,108,200,.34)";
      ctx.fillRect(0, 0, T, T);
      for (let i = 0; i < 2; i++) {
        const ox = ((tt * 14 + i * 19) % (T + 10)) - 5;
        ctx.fillStyle = "rgba(208,200,248,.30)";
        ctx.fillRect(Math.round(ox), 6 + i * 15, 11, 3);
      }
      ctx.strokeStyle = "rgba(108,96,178,.55)"; ctx.lineWidth = 1;
      ctx.strokeRect(1, 1, T - 2, T - 2);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function hashVar(c) { return (c.x * 7 + c.y * 13 + 3) % 3; }

  function drawOpen(c, pal) {
    if (c.kind === "portal") {
      const t = performance.now() / 450;
      drawPic("it_portal", 0, 0, T, T);
      ctx.globalAlpha = 0.3 + 0.25 * Math.sin(t * 2);
      ctx.fillStyle = "#e8ffff"; ctx.fillRect(T / 2 - 5, T / 2 - 5, 10, 10);
      ctx.globalAlpha = 1;
      return;
    }
    if (c.kind === "mimic") {
      drawPic("it_chest", 0, 0, T, T);
      ctx.fillStyle = "#ffe066"; ctx.fillRect(T - 9, 4, 3, 6); ctx.fillRect(T - 8, 4, 2, 2);
      return;
    }
    if (G.isThreat(c) && c.monId) {
      const key = sprKey(c);
      drawPic(key, 0, 0, T, T, 0.3);
      const p = G.powerOf(c) || 0;
      if (p) {
        ctx.fillStyle = "rgba(255,247,228,.86)"; ctx.fillRect(T - 13, T - 14, 12, 12);
        SP.drawDigits(ctx, String(p), T - 12, T - 12, 1, "#7a5530", null);
        ctx.strokeStyle = "rgba(70,40,18,.35)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(8, 8); ctx.moveTo(8, 3); ctx.lineTo(3, 8); ctx.stroke();
      }
      return;
    }
    const isp = ITEM_SPR[c.kind];
    if (isp) {
      drawPic(isp, 0, 0, T, T);
      if (c.kind === "gem") { ctx.fillStyle = "#fff6c8"; ctx.fillRect(4, 4, 3, 3); }
      return;
    }
    const num = G.numberAt(run, c.x, c.y);
    if (num > 0) {
      const fog = G.fogged(run, c.x, c.y);
      const txt = fog ? "?" : String(num);
      const col = fog ? "#6c56a8" : (NUM_COLORS[Math.min(10, num)] || "#7a4a00");
      const sc = txt.length > 1 ? 1.7 : 2;
      const w = SP.digitWidth(txt, sc);
      SP.drawDigits(ctx, txt, Math.round((T - w) / 2), Math.round(T / 2 - 7 * sc / 2), sc, col, null, fog ? "#eaf6ff" : "rgba(255,248,234,.9)");
      if (!fog && canChord(c)) { ctx.fillStyle = "#2f9e6a"; ctx.fillRect(T - 6, T - 8, 4, 4); }
      if (!fog && chordDeduct(c)) { ctx.fillStyle = "#e6a93a"; ctx.fillRect(T - 6, T - 8, 4, 4); }
    } else {
      ctx.fillStyle = "rgba(90,58,30,.3)"; ctx.fillRect(10, 12, 2, 2); ctx.fillRect(20, 20, 2, 2);
    }
  }

  function canChord(c) {
    const info = G.chordInfo(run, c.x, c.y);
    return info.num > 0 && info.rem === 0 && info.unknown.some(n => n.kind !== "mine");
  }
  function chordDeduct(c) {
    const info = G.chordInfo(run, c.x, c.y);
    return info.num > 0 && info.rem > 0 && info.unknown.length === 1;
  }

  function drawExposed(c, pal) {
    if (c.kind === "mimic") {
      drawPic("it_chest", 0, 0, T, T, 0.95);
      ctx.fillStyle = "#fff8e8"; ctx.fillRect(T - 13, 1, 12, 12);
      SP.drawDigits(ctx, "?", T - 10, 3, 1, "#c03020", null);
    } else if (c.kind === "twin") {
      drawPic("mon_twin", 0, 0, T, T, 0.95);
      ctx.strokeStyle = "rgba(200,60,40,.75)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(T - 6, T - 6); ctx.stroke();
      ctx.fillStyle = "#c03020";
      ctx.fillRect(4, 4, 3, 3); ctx.fillRect(T - 7, T - 7, 3, 3);
    }
    else if (G.isThreat(c) && c.monId) drawPic(sprKey(c), 0, 0, T, T, 0.95);
    else if (c.kind === "boss") drawPic("mon_boss", 0, 0, T, T, 0.95);
    else if (ITEM_SPR[c.kind]) drawPic(ITEM_SPR[c.kind], 0, 0, T, T, 0.95);
    else {
      const num = G.numberAt(run, c.x, c.y);
      if (num > 0) SP.drawDigits(ctx, String(num), 12, 9, 1, "#2f7a92", "#e8ffff");
    }
    ctx.strokeStyle = "rgba(90,220,240,.95)"; ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, T - 2, T - 2);
    ctx.fillStyle = "rgba(180,250,255,.95)";
    ctx.fillRect(0, 0, 5, 2); ctx.fillRect(0, 0, 2, 5);
    ctx.fillRect(T - 5, T - 2, 5, 2); ctx.fillRect(T - 2, T - 5, 2, 5);
  }

  R.drawStatic = function () { if (run) draw(performance.now()); };
})();
