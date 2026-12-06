/* ============================================================
   RUNE SWEEPER — game.js
   보드 생성 · 전투 · 레벨업 · 기믹 · 저장 · 업적
   ============================================================ */
window.RS = window.RS || {};
(function () {
  const D = window.RS_DATA;
  const G = window.RS.G = window.RS.G || {};
  const MON = D.MONSTERS, BOSS = D.BOSSES;
  const NB = [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
  const ix = (r,x,y) => y * r.cols + x;
  const inb = (r,x,y) => x >= 0 && y >= 0 && x < r.cols && y < r.rows;

  G.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  G.hashStr = function (s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  G.todayKey = function (d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  G.needFor = lv => 3 + lv;

  const POOLS = {
    sand: [["sandmole", 5], ["beetle", 3], ["bat", 2]],
    moss: [["mossling", 4], ["lizard", 3], ["bat", 2], ["beetle", 1]],
    crystal: [["tortoise", 3], ["wisp", 3], ["lizard", 2], ["bat", 1]],
    sky: [["falcon", 3], ["wisp", 2], ["golem", 2], ["bat", 1]],
    sun: [["scorpion", 3], ["falcon", 2], ["golem", 2], ["tortoise", 2], ["lizard", 1]]
  };

  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function pickWeighted(rng, pool) {
    let total = 0; for (const p of pool) total += p[1];
    let v = rng() * total;
    for (const p of pool) { v -= p[1]; if (v <= 0) return p[0]; }
    return pool[0][0];
  }

  G.stageDef = function (idx) { return D.STAGES[idx]; };
  /* 무한 유적 보스 전투력 — 층당 1.9 (11 → 20층 49 → 30층 68). 20층 부근이 벽이고 잘 푸는 판은 30~40층까지 */
  G.endlessBossPower = function (floor) { return Math.round(11 + floor * 1.9); };
  G.dailyMods = function (key) {
    const h = G.hashStr("daily" + key);
    const rng = G.rng(h);
    const a = Math.floor(rng() * D.MODS.length);
    let b = Math.floor(rng() * D.MODS.length);
    if (b === a) b = (b + 3) % D.MODS.length;
    return [D.MODS[a], D.MODS[b]];
  };
  G.dailyStageIndex = function (key) { return G.hashStr("stage" + key) % D.STAGES.length; };

  function cell(run, x, y) { return run.cells[ix(run, x, y)]; }
  G.cell = cell;

  function neighbors(run, x, y, fn) {
    for (const d of NB) {
      const nx = x + d[0], ny = y + d[1];
      if (inb(run, nx, ny)) fn(cell(run, nx, ny), nx, ny);
    }
  }

  function powerOf(c) {
    if (c.kind === "monster") return c.power;
    if (c.kind === "mimic") return c.power;
    if (c.kind === "twin") return c.power;
    if (c.kind === "shaman") return c.power;
    if (c.kind === "boss") return c.power;
    return 0;
  }
  G.powerOf = powerOf;

  G.computeNumbers = function (run) {
    run.numbers = new Array(run.cols * run.rows).fill(0);
    for (const c of run.cells) {
      const p = powerOf(c);
      if (!p) continue;
      neighbors(run, c.x, c.y, (n, nx, ny) => { run.numbers[ny * run.cols + nx] += p; });
    }
  };

  G.fogged = function (run, x, y) {
    let fog = false;
    neighbors(run, x, y, (n) => { if (n.kind === "shaman" && !n.opened) fog = true; });
    return fog;
  };
  G.numberAt = function (run, x, y) {
    return run.numbers[y * run.cols + x] || 0;
  };

  /* ================= 보드 생성 ================= */
  G.newRun = function (opts) {
    opts = opts || {};
    const mode = opts.mode || "campaign";
    let stageIndex = opts.stageIndex != null ? opts.stageIndex : 0;
    let mods = [];
    let seed = opts.seed != null ? opts.seed : (Math.random() * 0xffffffff) >>> 0;
    let dateKey = null;
    if (mode === "daily") {
      dateKey = opts.dateKey || G.todayKey();
      stageIndex = G.dailyStageIndex(dateKey);
      mods = G.dailyMods(dateKey);
      seed = G.hashStr("run" + dateKey);
    }
    const def = D.STAGES[stageIndex];
    const floor = opts.floor || 0;
    const rng = G.rng(seed ^ Math.imul(floor + 1, 2654435761));
    const modIds = mods.map(m => m.id);
    const has = id => modIds.includes(id);

    const cols = def.cols, rows = def.rows;
    const run = {
      v: 1, mode, stageIndex, stageId: def.id, floor, dateKey, seed,
      cols, rows, pal: def.pal, defId: def.id,
      cells: [], numbers: [], player: null, boss: null,
      score: 0, kills: 0, bossKills: 0, moves: 0, flags: 0, chords: 0,
      orbs: 0, springs: 0, mines: 0, mimics: 0, twins: 0,
      mods: modIds, modNames: mods.map(m => m.name),
      elapsed: 0, startTs: Date.now(), over: false, cleared: false,
      blessings: [], shield: 0, log: []
    };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      run.cells.push({ x, y, kind: "empty", opened: false, exposed: false, flagged: 0, mark: 0, brick: 0, maxBrick: 0, twinPair: -1, power: 0, monId: "", known: 0, mimicSeen: false });
    }

    const sx = Math.floor(cols / 2), sy = rows - 3;
    const bossX = Math.floor(cols / 2), bossY = 2;
    const startZone = [];
    const protectedCell = (x, y) => (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1) || (x === bossX && y === bossY);

    const free = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!protectedCell(x, y)) free.push([x, y]);
    }
    function take() {
      if (!free.length) return null;
      const i = Math.floor(rng() * free.length);
      const p = free.splice(i, 1)[0];
      return p;
    }
    function put(x, y, obj) { Object.assign(cell(run, x, y), obj); }
    function place(kind, extra) { const p = take(); if (p) put(p[0], p[1], Object.assign({ kind }, extra || {})); return p; }

    /* 보스 */
    const bossBonus = (has("boss") ? 1 : 0);
    const bossPower = (mode === "endless" ? G.endlessBossPower(floor) : BOSS[def.boss].p) + bossBonus;
    put(bossX, bossY, { kind: "boss", monId: def.boss, power: bossPower, exposed: true });
    run.boss = { x: bossX, y: bossY, power: bossPower, defeated: false };

    /* 몬스터 수 */
    const g = def.gim || {};
    const shamanN = (g.shaman || 0) + (has("fog") ? 1 : 0);
    const twinPairs = (g.twin || 0) + (has("twins") ? 1 : 0);
    const mimicN = (g.mimic || 0) + (has("mimic") ? 2 : 0);
    const extraScale = floor ? Math.min(8, floor * 2) : 0;
    let regular = Math.max(6, def.monsters + extraScale - shamanN - twinPairs * 2 - mimicN + (mode === "daily" ? 2 : 0));
    const powerBonus = (has("power") ? 1 : 0) + Math.min(5, Math.floor(floor / 2));
    const pool = POOLS[def.id] || POOLS.sand;

    for (let i = 0; i < regular; i++) {
      const id = pickWeighted(rng, pool);
      const p = MON[id].p + powerBonus;
      place("monster", { monId: id, power: p });
    }
    for (let i = 0; i < shamanN; i++) place("shaman", { power: 2 + powerBonus, monId: "shaman" });
    for (let i = 0; i < mimicN; i++) place("mimic", { power: 3 + powerBonus, monId: "mimic" });
    /* 쌍둥이: 서로 먼 두 칸을 짝으로 */
    for (let i = 0; i < twinPairs; i++) {
      const a = take(), b = take();
      if (!a || !b) break;
      put(a[0], a[1], { kind: "twin", power: 2 + powerBonus, monId: "twin", twinPair: i });
      put(b[0], b[1], { kind: "twin", power: 2 + powerBonus, monId: "twin", twinPair: i });
    }
    /* 기믹 */
    for (let i = 0; i < (g.chest || 0); i++) place("chest");
    if (!has("nospring")) for (let i = 0; i < (g.spring || 0); i++) place("spring");
    for (let i = 0; i < (g.brick || 0); i++) { const p = place("brick"); if (p) cell(run, p[0], p[1]).maxBrick = 3; }
    for (let i = 0; i < (g.orb || 0); i++) place("orb");
    const mineN = (g.mine || 0) + (has("mines") ? 2 : 0);
    const mines = [];
    for (let i = 0; i < mineN; i++) { const p = place("mine"); if (p) mines.push(p); }
    /* 해제 수호자: 지뢰 가까이 */
    if (mines.length) {
      let gp = null;
      for (let tries = 0; tries < 60 && !gp; tries++) {
        const m = pick(rng, mines);
        const nx = m[0] + Math.floor(rng() * 3) - 1, ny = m[1] + Math.floor(rng() * 3) - 1;
        if (inb(run, nx, ny) && cell(run, nx, ny).kind === "empty") gp = [nx, ny];
      }
      if (gp) put(gp[0], gp[1], { kind: "guardian" });
    }

    G.computeNumbers(run);

    /* 시작 지대: 다이아몬드 5칸 열기 + 0의 파문 */
    run.player = {
      hp: def.hp - (has("lowhp") ? 1 : 0),
      maxHp: def.hp,
      level: 1, exp: 0, need: G.needFor(1)
    };
    if (run.player.hp < 1) run.player.hp = 1;
    const diamond = [[sx, sy], [sx - 1, sy], [sx + 1, sy], [sx, sy - 1], [sx, sy + 1]];
    for (const [x, y] of diamond) if (inb(run, x, y)) { const c = cell(run, x, y); c.opened = true; c.openT = 0; }
    floodZeros(run, diamond.map(([x, y]) => cell(run, x, y)));
    return run;
  };

  function floodZeros(run, seeds, events) {
    const queue = seeds.filter(c => c && c.kind === "empty" && G.numberAt(run, c.x, c.y) === 0 && c.opened);
    const seen = new Set();
    for (const c of queue) seen.add(ix(run, c.x, c.y));
    let guard = 0;
    while (queue.length && guard++ < 4000) {
      const c = queue.shift();
      neighbors(run, c.x, c.y, (n) => {
        if (n.opened || n.kind !== "empty") return;
        const k = ix(run, n.x, n.y);
        if (seen.has(k)) return;
        seen.add(k);
        n.opened = true;
        n.openT = events ? (events.length + 1) : 0;
        if (events) events.push({ type: "open", x: n.x, y: n.y, wave: true });
        if (G.numberAt(run, n.x, n.y) === 0) queue.push(n);
      });
    }
  }

  /* ================= 열기 ================= */
  G.isThreat = function (c) {
    return c.kind === "monster" || c.kind === "mimic" || c.kind === "twin" || c.kind === "shaman" || c.kind === "boss";
  };

  function gainExp(run, amount, events) {
    run.player.exp += amount;
    let leveled = 0;
    while (run.player.exp >= run.player.need) {
      run.player.exp -= run.player.need;
      run.player.level++;
      run.player.maxHp++;
      run.player.need = G.needFor(run.player.level);
      run.player.hp = run.player.maxHp;
      leveled++;
    }
    if (leveled) events.push({ type: "levelup", level: run.player.level, count: leveled });
  }

  function damage(run, amount, x, y, events) {
    if (run.shield > 0) {
      const use = Math.min(run.shield, amount);
      run.shield -= use; amount -= use;
      events.push({ type: "shield", amount: use, x, y });
    }
    run.player.hp -= amount;
    events.push({ type: "damage", amount, x, y, hp: run.player.hp });
    if (run.player.hp < 0) { run.over = true; events.push({ type: "fail", x, y }); return false; }
    return true;
  }

  function killMonster(run, c, events, extraPower) {
    const power = (extraPower || 0) + powerOf(c);
    c.opened = true; c.openT = events.length;
    run.kills++;
    run.score += power * 10 + (c.monId === "scarab" ? 20 : 0);
    events.push({ type: "kill", x: c.x, y: c.y, mon: c.monId, power, kind: c.kind });
    if (c.kind === "shaman") events.push({ type: "fogClear" });
    if (c.monId === "mimic") run.mimics++;
    if (c.monId === "twin") run.twins++;
    gainExp(run, Math.round(power * (run.mods.includes("exp") ? 0.9 : 1)), events);
    
    return power;
  }

  /* 자동 펼침: 남은 위협이 0인 숫자 탭 — 메모한 숫자를 합계에 넣는다 */
  G.chordInfo = function (run, x, y) {
    const num = G.numberAt(run, x, y);
    let known = 0, markSum = 0, marked = 0;
    const unknown = [];
    neighbors(run, x, y, (n) => {
      if (n.opened) { if (G.isThreat(n)) known += powerOf(n); return; }
      const m = n.mark || 0;
      if (m >= 1 && m <= 9) { markSum += m; marked++; }
      else if (m === 10) marked++;
      else unknown.push(n);
    });
    return { num, known, markSum, rem: num - known - markSum, unknown, marked };
  };

  G.tryChord = function (run, x, y) {
    const events = [];
    const c = cell(run, x, y);
    if (!c.opened || c.kind !== "empty") return { ok: false, events };
    if (G.fogged(run, x, y)) return { ok: false, events };
    const info = G.chordInfo(run, x, y);
    if (info.num <= 0) return { ok: false, events };
    if (info.rem < 0) { events.push({ type: "chordBad", x, y, over: -info.rem }); return { ok: false, events }; }
    if (info.rem === 0 && info.unknown.length) {
      let opened = 0;
      for (const n of info.unknown) {
        if (n.kind === "mine") continue;   /* 지뢰는 숫자에 안 잡히므로 자동 펼침에서 건너뛴다 */
        const r = G.tryOpen(run, n.x, n.y, true);
        if (r.events) events.push(...r.events);
        opened++;
      }
      if (opened) { run.chords++; events.push({ type: "chord", x, y, count: opened }); return { ok: true, events }; }
      return { ok: false, events };
    }
    if (info.rem > 0 && info.unknown.length === 1) {
      const n = info.unknown[0];
      n.known = info.rem;
      n.mark = Math.min(9, info.rem);
      n.flagged = 0;
      events.push({ type: "threat", x: n.x, y: n.y, power: info.rem });
      return { ok: true, events };
    }
    events.push({ type: "shake", x, y });
    return { ok: false, events };
  };

  G.tryOpen = function (run, x, y, chained) {
    if (run.over || run.cleared) return { ok: false, events: [] };
    if (!inb(run, x, y)) return { ok: false, events: [] };
    const c = cell(run, x, y);
    const events = [];
    const unlocked = !c.opened;
    if (unlocked && (c.mark || 0) === 10 && !chained) return { ok: false, events: [] };

    if (c.opened) {
      if (c.kind === "portal") { return G.clearStage(run); }
      if (c.kind === "empty") {
        const num = G.numberAt(run, x, y);
        if (num > 0 && !G.fogged(run, x, y)) return G.tryChord(run, x, y);
        return { ok: false, events };
      }
      if (c.kind === "mimic") return { ok: true, events: fight(run, c, events) };
      if (c.kind === "brick") { return { ok: true, events }; }
      return { ok: false, events };
    }

    run.moves++;
    switch (c.kind) {
      case "empty": {
        c.opened = true; c.openT = events.length;
        run.score += 1;
        const num = G.numberAt(run, x, y);
        events.push({ type: "open", x, y, num });
        if (num === 0) { floodZeros(run, [c], events); events.push({ type: "wave", x, y }); }
        break;
      }
      case "monster": case "shaman": fight(run, c, events); break;
      case "twin": {
        /* 쌍둥이: 짝이 살아 있으면 함께 */
        const partner = run.cells.find(o => o.kind === "twin" && o.twinPair === c.twinPair && o !== c && !o.opened);
        if (partner) {
          const total = powerOf(c) + powerOf(partner);
          c.opened = true; partner.opened = true;
          c.openT = partner.openT = events.length;
          run.kills += 2; run.twins += 2;
          run.score += total * 10;
          events.push({ type: "twin", x: c.x, y: c.y, x2: partner.x, y2: partner.y, power: total });
          if (!damage(run, total, c.x, c.y, events)) break;
          gainExp(run, total, events);
        } else {
          fight(run, c, events);
        }
        break;
      }
      case "mimic": {
        if (!c.mimicSeen) {
          c.mimicSeen = true; c.exposed = true;
          events.push({ type: "mimicTease", x, y });
          break;
        }
        c.opened = true; c.mimicSeen = false;
        fight(run, c, events);
        break;
      }
      case "boss": {
        const survived = damage(run, c.power, x, y, events);
        events.push({ type: "bossFight", x, y, power: c.power, survived });
        if (!survived) break;
        c.opened = true; c.kind = "portal"; c.openT = events.length;
        run.boss.defeated = true; run.bossKills++;
        run.score += 30 * c.power;
        events.push({ type: "bossDown", x, y, power: c.power });
        gainExp(run, c.power * 2, events);
        break;
      }
      case "chest": {
        c.opened = true; c.openT = events.length;
        run.score += 50;
        events.push({ type: "chest", x, y });
        gainExp(run, 1, events);
        break;
      }
      case "spring": {
        c.opened = true; c.openT = events.length;
        const before = run.player.hp;
        run.player.hp = Math.min(run.player.maxHp, run.player.hp + 3);
        run.springs++;
        events.push({ type: "spring", x, y, amount: run.player.hp - before });
        break;
      }
      case "orb": {
        c.opened = true; c.openT = events.length;
        run.orbs++;
        const cells = [];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (!inb(run, nx, ny)) continue;
          const n = cell(run, nx, ny);
          if (!n.opened && !n.exposed) { n.exposed = true; cells.push({ x: nx, y: ny, kind: n.kind, mon: n.monId, power: n.power }); }
        }
        events.push({ type: "orb", x, y, cells });
        break;
      }
      case "brick": {
        c.brick++;
        events.push({ type: "brick", x, y, hits: c.brick });
        if (c.brick >= 3) {
          c.opened = true; c.openT = events.length;
          const num = G.numberAt(run, x, y);
          events.push({ type: "open", x, y, num });
          if (num === 0) { floodZeros(run, [c], events); events.push({ type: "wave", x, y }); }
        }
        break;
      }
      case "mine": {
        c.opened = true; c.openT = events.length;
        run.mines++;
        events.push({ type: "mine", x, y });
        damage(run, 2, x, y, events);
        break;
      }
      case "guardian": {
        c.opened = true; c.openT = events.length;
        const cleared = [];
        neighbors(run, x, y, (n) => {
          if (n.kind === "mine" && !n.opened) { n.kind = "gem"; n.exposed = true; cleared.push({ x: n.x, y: n.y }); }
        });
        events.push({ type: "guardian", x, y, cleared });
        break;
      }
      case "gem": {
        c.opened = true; c.openT = events.length;
        run.score += 20;
        events.push({ type: "gem", x, y });
        gainExp(run, 2, events);
        break;
      }
      case "portal": {
        break;
      }
    }
    return { ok: true, events };
  };

  function fight(run, c, events) {
    const power = powerOf(c);
    if (!damage(run, power, c.x, c.y, events)) return events;
    killMonster(run, c, events);
    return events;
  }

  /* 메모 표시: 0 없음 · 1~9 숫자 · 10 위험(깃발) */
  G.setMark = function (run, x, y, mark) {
    if (run.over || run.cleared) return { ok: false };
    const c = cell(run, x, y);
    if (c.opened) return { ok: false };
    const prev = c.mark || 0;
    const next = (mark === 0 || (mark >= 1 && mark <= 10)) ? mark : 0;
    c.mark = next;
    c.flagged = next === 10 ? 1 : 0;
    if (next === 10 && prev !== 10) run.flags = (run.flags || 0) + 1;
    if (next === 0) c.known = 0;
    return { ok: true, mark: next, prev };
  };

  G.toggleFlag = function (run, x, y, setTo) {
    const c = cell(run, x, y);
    const cur = c.mark || 0;
    const next = setTo != null ? setTo : (cur === 10 ? 0 : 10);
    return G.setMark(run, x, y, next);
  };

  /* ================= 종료 ================= */
  G.clearStage = function (run) {
    const events = [];
    if (run.cleared) return { ok: false, events };
    run.cleared = true; run.over = true;
    const perfect = run.player.hp === run.player.maxHp;
    const bonus = run.player.hp * 25 + run.player.level * 30 + (perfect ? 150 : 0);
    run.score += bonus;
    run.perfect = perfect;
    run.clearBonus = bonus;
    events.push({ type: "clear", x: run.boss.x, y: run.boss.y, perfect, bonus });
    return { ok: true, events };
  };

  G.applyBlessing = function (run, id) {
    const p = run.player;
    if (id === "maxhp") { p.maxHp += 2; p.hp = p.maxHp; run.perks = run.perks || {}; run.perks.maxhp = (run.perks.maxhp || 0) + 1; }
    else if (id === "orb") {
      run.bonusOrbs = (run.bonusOrbs || 0) + 1;
      const cands = run.cells.filter(c => c.kind === "empty" && !c.opened && !(c.x === run.boss.x && c.y === run.boss.y));
      if (cands.length) { const c = pick(G.rng(run.seed + 17 + (run.bonusOrbs || 0)), cands); c.kind = "orb"; }
    }
    else if (id === "shield") run.shield = 3;
    else if (id === "xp") gainExp(run, 4, []);
    else if (id === "score") run.score += 300;
    run.blessings.push(id);
    return run;
  };

  G.nextFloorRun = function (prev) {
    const floor = prev.floor + 1;
    const next = G.newRun({ mode: "endless", stageIndex: (prev.stageIndex + 1) % D.STAGES.length, seed: prev.seed + floor * 7919, floor });
    next.score = prev.score || 0;
    next.kills = prev.kills || 0; next.bossKills = prev.bossKills || 0;
    next.orbs = prev.orbs || 0; next.springs = prev.springs || 0;
    next.flags = prev.flags || 0; next.chords = prev.chords || 0;
    next.mines = prev.mines || 0; next.mimics = prev.mimics || 0; next.twins = prev.twins || 0;
    next.blessings = (prev.blessings || []).slice();
    next.perks = Object.assign({}, prev.perks || {});
    next.shield = prev.shield || 0;
    next.elapsed = prev.elapsed || 0;
    next.bonusOrbs = prev.bonusOrbs || 0;
    if (next.perks.maxhp) { next.player.maxHp += 2 * next.perks.maxhp; next.player.hp = next.player.maxHp; }
    for (let i = 0; i < (next.bonusOrbs || 0); i++) {
      const cands = next.cells.filter(c => c.kind === "empty" && !c.opened && !(c.x === next.boss.x && c.y === next.boss.y));
      if (cands.length) { const c = pick(G.rng(next.seed + 31 + i * 13), cands); c.kind = "orb"; }
    }
    next.bonusOrbs = 0;
    G.computeNumbers(next);
    return next;
  };

  /* ================= 직렬화 ================= */
  G.snapshot = function (run) {
    return JSON.stringify(run);
  };
  G.restore = function (str) {
    try {
      const run = JSON.parse(str);
      if (!run || !run.cells || run.v !== 1) return null;
      /* v1.0 저장은 flagged(1~3)만 있었다 → 위험 표시로 옮긴다 */
      for (const c of run.cells) {
        if (c.mark == null) c.mark = c.flagged ? 10 : 0;
        c.flagged = c.mark === 10 ? 1 : 0;
      }
      return run;
    } catch (e) { return null; }
  };
})();
