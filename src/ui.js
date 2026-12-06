/* ============================================================
   RUNE SWEEPER — ui.js
   화면 전환 · HUD · 입력 · 도감 · 업적 · 결과 · 저장
   ============================================================ */
window.RS = window.RS || {};
(function () {
  const D = window.RS_DATA, G = window.RS.G, R = window.RS.R, A = window.RS.A, SP = window.RS_SPRITES;
  const U = window.RS.U = {};
  const $ = id => document.getElementById(id);
  const ASSETS = window.RS_ASSETS || {};
  const KEY = "rune_sweeper_save_v1";

  let SAVE = null, run = null, memo = false, busy = false, playing = false;
  let pressTimer = null, longFired = false, downPt = null, downCell = null, moved = false;
  let lastTap = 0;

  /* ---------------- 저장 ---------------- */
  function defaultSave() {
    return {
      v: 1, tutorial: false, settings: {},
      progress: {
        cleared: [], best: {},
        codex: { monsters: {}, ruins: {}, gimmicks: {} },
        ach: {},
        metrics: { clears: 0, kills: 0, bossKills: 0, maxLevel: 0, maxHp: 0, flags: 0, chords: 0, orbs: 0, springs: 0, perfect: 0, daily: 0, endless: 0, mimics: 0, twins: 0 },
        daily: {}, endless: { best: 0 }
      },
      run: null
    };
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultSave();
      const s = JSON.parse(raw);
      const def = defaultSave();
      s.v = 1;
      s.progress = Object.assign(def.progress, s.progress || {});
      s.progress.codex = Object.assign(def.progress.codex, s.progress.codex || {});
      s.progress.codex.monsters = s.progress.codex.monsters || {};
      s.progress.codex.ruins = s.progress.codex.ruins || {};
      s.progress.codex.gimmicks = s.progress.codex.gimmicks || {};
      s.progress.metrics = Object.assign(def.progress.metrics, s.progress.metrics || {});
      s.progress.best = s.progress.best || {};
      s.progress.daily = s.progress.daily || {};
      s.progress.endless = s.progress.endless || { best: 0 };
      return s;
    } catch (e) { return defaultSave(); }
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} }
  function saveRun() {
    if (run && !run.over) {
      run.elapsed = elapsedOf(run);
      run.startTs = Date.now();
    }
    SAVE.run = (run && !run.over) ? G.snapshot(run) : null;
    persist();
  }
  const prog = () => SAVE.progress;
  function see(kind, id) {
    const c = prog().codex;
    if (!c[kind]) c[kind] = {};
    if (!c[kind][id]) { c[kind][id] = 1; persist(); }
  }
  function codexCount() {
    const c = prog().codex;
    return Object.keys(c.monsters).filter(k => D.MONSTERS[k]).length + Object.keys(c.ruins).length + Object.keys(c.gimmicks).filter(k => D.GIMMICKS.some(g => g.id === k)).length;
  }
  function achCount() { return Object.keys(prog().ach).length; }

  /* ---------------- 화면 ---------------- */
  function screen(id) {
    for (const s of ["scrTitle", "scrStages", "scrGame"]) $(s).classList.toggle("hidden", s !== id);
  }
  function openModal(html, cls) {
    $("modalCard").className = "modal-card" + (cls ? " " + cls : "");
    $("modalCard").innerHTML = html;
    $("modal").classList.remove("hidden");
    $("modalCard").scrollTop = 0;
  }
  function closeModal() { $("modal").classList.add("hidden"); }
  function toast(msg, kind) {
    const t = document.createElement("div");
    t.className = "toast" + (kind ? " " + kind : "");
    t.textContent = msg;
    $("toasts").appendChild(t);
    setTimeout(() => t.remove(), 2600);
    const kids = $("toasts").children;
    if (kids.length > 3) kids[0].remove();
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }

  /* ---------------- 타이틀 ---------------- */
  function showTitle() {
    run = null; playing = false; memo = false;
    screen("scrTitle");
    $("titleBg").style.backgroundImage = ASSETS.title ? "url(" + ASSETS.title + ")" : "";
    const pr = prog();
    $("campMeta").textContent = pr.cleared.length + " / 5 유적";
    $("endlessMeta").textContent = "최고 " + (pr.endless.best || 0) + "층";
    const dk = G.todayKey();
    const dm = G.dailyMods(dk);
    $("dailyMeta").textContent = dm.map(m => m.name).join(" · ");
    $("codexCount").textContent = codexCount() + "/33";
    $("achCount").textContent = achCount() + "/24";
    $("soundLabel").textContent = A.isMuted() ? "소리 끔" : "소리 켬";
    $("btnContinue").classList.toggle("hidden", !SAVE.run);
    if (SAVE.run) {
      const r = G.restore(SAVE.run);
      if (r) {
        const name = r.mode === "endless" ? "무한 " + (r.floor + 1) + "층" : (r.mode === "daily" ? "오늘의 유적" : D.STAGES[r.stageIndex].name);
        $("contMeta").textContent = name + " · Lv " + r.player.level + " · HP " + r.player.hp + "/" + r.player.maxHp;
      } else { $("btnContinue").classList.add("hidden"); }
    }
    A.setMood("title");
  }

  /* ---------------- 유적 선택 ---------------- */
  function showStages() {
    screen("scrStages");
    const pr = prog();
    const wrap = $("stageList");
    wrap.innerHTML = "";
    D.STAGES.forEach((st, i) => {
      const locked = i > 0 && !pr.cleared.includes(D.STAGES[i - 1].id);
      const done = pr.cleared.includes(st.id);
      const best = pr.best[st.id];
      const card = document.createElement("button");
      card.className = "stage-card" + (locked ? " locked" : "");
      card.innerHTML =
        '<div class="sc-bg" style="background-image:url(' + (ASSETS[st.back] || "") + ')"></div>' +
        '<div class="sc-veil"></div>' +
        '<div class="sc-body">' +
          '<div class="sc-num">' + (locked ? "잠" : i + 1) + '</div>' +
          '<div class="sc-txt"><h3>' + st.name + '</h3><div class="en">' + st.en + '</div><p>' + (st.short || st.intro) + '</p></div>' +
          '<div class="sc-meta">' +
            (done ? '<span class="sc-badge done">클리어</span>' : (locked ? '<span class="sc-badge">잠김</span>' : '<span class="sc-badge">도전</span>')) +
            (best ? '<span class="sc-badge best">최고 ' + best.toLocaleString() + '</span>' : '') +
            '<span class="sc-badge">보스 ' + D.BOSSES[st.boss].p + '</span>' +
          '</div>' +
        '</div>';
      card.addEventListener("click", () => {
        A.play("click");
        if (locked) { toast("이전 유적을 먼저 클리어하세요", "warn"); return; }
        startCampaign(i);
      });
      wrap.appendChild(card);
    });
  }

  /* ---------------- 시작 흐름 ---------------- */
  function newCampaign(i) {
    return G.newRun({ mode: "campaign", stageIndex: i });
  }
  function stageBackdrop(r) {
    const st = D.STAGES[r.stageIndex];
    return ASSETS[st.back] || "";
  }
  function startCampaign(i) {
    const r = newCampaign(i);
    beginRun(r);
  }
  function startDaily() {
    const r = G.newRun({ mode: "daily" });
    beginRun(r);
  }
  function startEndless() {
    const r = G.newRun({ mode: "endless", stageIndex: 0, floor: 0 });
    beginRun(r);
  }
  function beginRun(r) {
    run = r; playing = true; memo = false; busy = false;
    $("scrGame").style.backgroundImage = stageBackdrop(r) ? "url(" + stageBackdrop(r) + ")" : "";
    screen("scrGame");
    R.setRun(run);
    updateHUD();
    saveRun();
    if (r.mode === "campaign") see("ruins", r.stageId);
    showIntro(r);
    A.setMood("explore");
  }

  function showIntro(r) {
    const st = D.STAGES[r.stageIndex];
    let kicker, title, sub, art, extra = "";
    if (r.mode === "campaign") {
      kicker = "RUIN " + (r.stageIndex + 1) + " / 5";
      title = st.name;
      sub = st.intro;
      art = ASSETS[st.back] || "";
      extra = '<div class="stat-grid">' +
        '<div class="stat"><span>시작 HP</span><b>' + r.player.hp + '</b></div>' +
        '<div class="stat"><span>보스 전투력</span><b>' + r.boss.power + '</b></div></div>' +
        '<p class="tip-line">' + st.bossHint + '</p>';
    } else if (r.mode === "daily") {
      kicker = "TODAY · " + r.dateKey;
      title = "오늘의 유적";
      sub = st.name + " — 오늘만 열리는 변형 유적";
      art = ASSETS[st.back] || "";
      extra = '<div class="stat-grid">' + r.mods.map(id => {
        const m = D.MODS.find(x => x.id === id);
        return '<div class="stat"><span>' + m.name + '</span><b>' + m.desc + '</b></div>';
      }).join("") + '</div><p class="tip-line">보스 전투력 ' + r.boss.power + ' · 시작 HP ' + r.player.hp + '</p>';
    } else {
      kicker = "ENDLESS · FLOOR " + (r.floor + 1);
      title = "무한 유적 " + (r.floor + 1) + "층";
      sub = "발을 내디딜수록 유적은 더 깊고 사나워집니다";
      art = ASSETS[st.back] || "";
      extra = '<div class="stat-grid">' +
        '<div class="stat"><span>레벨</span><b>Lv ' + r.player.level + '</b></div>' +
        '<div class="stat"><span>HP</span><b>' + r.player.hp + ' / ' + r.player.maxHp + '</b></div>' +
        '<div class="stat"><span>보스 전투력</span><b>' + r.boss.power + '</b></div>' +
        '<div class="stat"><span>최고 기록</span><b>' + (prog().endless.best || 0) + '층</b></div></div>';
    }
    openModal(
      '<div class="mc-kicker">' + kicker + '</div>' +
      '<h3 class="mc-title">' + title + '</h3>' +
      '<div class="mc-art" style="background-image:url(' + art + ')"></div>' +
      '<p class="mc-sub">' + sub + '</p>' + extra +
      '<div class="mc-buttons"><button class="btn primary" id="btnGo">탐사 시작</button>' +
      '<div class="mc-row"><button class="btn" id="btnRules2">규칙</button><button class="btn" id="btnLeave">나가기</button></div></div>'
    );
    $("btnGo").addEventListener("click", () => { A.play("click"); closeModal(); if (!SAVE.tutorial) showTutorial(); });
    $("btnRules2").addEventListener("click", () => showHelp(true));
    $("btnLeave").addEventListener("click", () => { closeModal(); run = null; playing = false; saveRun(); showTitle(); });
  }

  function showTutorial() {
    openModal(
      '<div class="mc-kicker">MONSTERSWEEPER · 첫 탐사</div>' +
      '<h3 class="mc-title">세 가지만 기억하세요</h3>' +
      '<div class="tut-steps">' +
        '<div class="tut-step"><img src="' + R.picURL("mon_beetle") + '"><div><b>숫자 = 인접 몬스터의 전투력 합</b><span>0을 열면 주변이 물결처럼 열립니다.</span></div></div>' +
        '<div class="tut-step"><img src="' + R.picURL("mon_wisp") + '"><div><b>몬스터를 열면 그 전투력만큼 HP를 잃습니다</b><span>HP 0은 살아 있고, 0 미만일 때만 패배합니다.</span></div></div>' +
        '<div class="tut-step"><img src="' + R.picURL("mon_twin") + '"><div><b>레벨업 = 전체 회복 + 최대 HP +1</b><span>XP는 다음 레벨로 이월됩니다.</span></div></div>' +
      '</div>' +
      '<p class="tip-line">길게 누르거나 오른쪽 클릭으로 깃발을 꽂을 수 있습니다.</p>' +
      '<div class="mc-buttons"><button class="btn primary" id="btnTutGo">탐사 시작</button></div>'
    );
    $("btnTutGo").addEventListener("click", () => { A.play("click"); SAVE.tutorial = true; persist(); closeModal(); });
  }

  /* ---------------- HUD ---------------- */
  function updateHUD() {
    if (!run) return;
    const p = run.player;
    $("hudHp").textContent = p.hp + "/" + p.maxHp;
    $("hudHpBar").style.width = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)) + "%";
    $("hudLv").textContent = "Lv " + p.level;
    $("hudExpBar").style.width = Math.max(0, Math.min(100, (p.exp / p.need) * 100)) + "%";
    $("hudExp").textContent = p.exp + "/" + p.need;
    let stageLabel = "";
    if (run.mode === "endless") stageLabel = "무한 유적 " + (run.floor + 1) + "층 · " + D.STAGES[run.stageIndex].name;
    else if (run.mode === "daily") stageLabel = "오늘의 유적 · " + D.STAGES[run.stageIndex].name;
    else stageLabel = "유적 " + (run.stageIndex + 1) + " · " + D.STAGES[run.stageIndex].name;
    $("hudStage").textContent = stageLabel;
    const st = D.STAGES[run.stageIndex];
    $("saBg").style.backgroundImage = ASSETS[st.back] ? "url(" + ASSETS[st.back] + ")" : "";
    $("saKicker").textContent = run.mode === "endless" ? ("FLOOR " + String(run.floor + 1).padStart(2, "0")) : (run.mode === "daily" ? "TODAY" : "RUIN " + String(run.stageIndex + 1).padStart(2, "0"));
    $("saEn").textContent = st.en;
    const bossArt = ASSETS[D.BOSSES[st.boss].art] || "";
    $("saBossArt").src = bossArt;
    $("saBossName").textContent = D.BOSSES[st.boss].name;
    const boss = $("hudBoss");
    boss.className = "boss-chip";
    if (run.boss.defeated) { boss.innerHTML = "<i></i>승천의 문 열림"; boss.classList.add("down"); }
    else {
      const bc = run.cells[run.boss.y * run.cols + run.boss.x];
      if (bc && bc.exposed) { boss.innerHTML = "<i></i>보스 · 전투력 " + run.boss.power; boss.classList.add("near"); }
      else if (run.player.level >= 3 || Math.abs(run.player.level * 2 - run.boss.power) < 3) { boss.innerHTML = "<i></i>보스 봉인"; boss.classList.add("near"); }
      else boss.innerHTML = "<i></i>보스 봉인";
    }
    const mods = $("hudMods");
    if (run.mods && run.mods.length) {
      mods.classList.remove("hidden");
      mods.textContent = run.mods.map(id => (D.MODS.find(m => m.id === id) || {}).name).join(" · ");
    } else mods.classList.add("hidden");
    $("btnMemo").classList.toggle("on", memo);
    $("btnMemo").querySelector("b").textContent = memo ? "메모 ON" : "메모";
    $("btnMemoTop").classList.toggle("on", memo);
    $("hintLine").textContent = memo ? "칸을 눌러 깃발 1→2→3→해제" :
      (run.boss.defeated ? "승천의 문을 밟으면 유적 클리어" : "숫자 = 인접 몬스터 전투력 합");
  }

  /* ---------------- 입력 ---------------- */
  function cellFromEvent(e) {
    const rect = $("cv").getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / rect.width * run.cols);
    const y = Math.floor((e.clientY - rect.top) / rect.height * run.rows);
    if (x < 0 || y < 0 || x >= run.cols || y >= run.rows) return null;
    return { x, y };
  }
  function onDown(e) {
    if (!playing || !run || busy || run.over) return;
    if (e.button === 2) return;
    const c = cellFromEvent(e);
    if (!c) return;
    A.unlock();
    downPt = { x: e.clientX, y: e.clientY };
    downCell = c; moved = false; longFired = false;
    R.nowPress(c.x, c.y);
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      if (!downCell || moved) return;
      longFired = true;
      if (run.cells[c.y * run.cols + c.x].opened) return;
      const r = G.toggleFlag(run, c.x, c.y);
      if (r.ok) { A.play("flag"); R.pushEvents([{ type: "open", x: c.x, y: c.y, num: 0 }]); updateHUD(); saveRun(); }
    }, 400);
  }
  function onMove(e) {
    if (!downPt) return;
    if (Math.abs(e.clientX - downPt.x) > 9 || Math.abs(e.clientY - downPt.y) > 9) { moved = true; clearTimeout(pressTimer); }
  }
  function onUp(e) {
    clearTimeout(pressTimer);
    if (!playing || !run || busy || run.over) { downPt = null; downCell = null; return; }
    if (!downCell) return;
    const c = downCell;
    const wasLong = longFired, wasMoved = moved;
    downPt = null; downCell = null;
    if (wasLong) return;
    if (wasMoved) return;
    if (Date.now() - lastTap < 80) return;
    lastTap = Date.now();
    if (memo) {
      const r = G.toggleFlag(run, c.x, c.y);
      if (r.ok) { A.play("flag"); updateHUD(); saveRun(); }
      return;
    }
    A.play("step");
    const cc = run.cells[c.y * run.cols + c.x];
    if (cc && cc.kind === "boss" && !cc.opened && run.player.hp < run.boss.power) {
      const def = D.BOSSES[D.STAGES[run.stageIndex].boss];
      openModal(
        '<div class="mc-kicker">WARNING</div><h3 class="mc-title fail" style="font-size:22px">아직 무리입니다</h3>' +
        '<p class="mc-sub">' + def.name + '의 전투력은 <b>' + run.boss.power + '</b>.<br>지금 HP <b>' + run.player.hp + '</b>으로 밀면 쓰러집니다.</p>' +
        '<p class="tip-line">HP ' + run.boss.power + ' 이상을 만들고 다시 도전하세요. 레벨업은 전체 회복입니다.</p>' +
        '<div class="mc-buttons"><button class="btn primary" id="btnBossBack">돌아가기</button>' +
        '<button class="btn" id="btnBossGo">그래도 도전</button></div>'
      );
      $("btnBossBack").addEventListener("click", closeModal);
      $("btnBossGo").addEventListener("click", () => {
        closeModal();
        const res2 = G.tryOpen(run, c.x, c.y);
        R.pushEvents(res2.events);
        afterEvents(res2.events);
      });
      return;
    }
    const res = G.tryOpen(run, c.x, c.y);
    if (!res.ok && !(res.events && res.events.length)) { R.shake(0.8); return; }
    R.pushEvents(res.events);
    afterEvents(res.events);
  }
  function onContext(e) {
    e.preventDefault();
    if (!playing || !run || busy || run.over) return;
    const c = cellFromEvent(e);
    if (!c) return;
    const r = G.toggleFlag(run, c.x, c.y);
    if (r.ok) { A.play("flag"); updateHUD(); saveRun(); }
  }

  /* ---------------- 이벤트 처리 ---------------- */
  function afterEvents(events) {
    if (!events || !events.length) { updateHUD(); saveRun(); return; }
    let bossFight = null, failed = false, cleared = false, levelup = false;
    const levelUps = [];
    for (const ev of events) {
      switch (ev.type) {
        case "open": {
          const c = run.cells[ev.y * run.cols + ev.x];
          if (c && c.kind === "empty" && G.numberAt(run, ev.x, ev.y) > 0) see("gimmicks", "number");
          A.play("open");
          break;
        }
        case "kill": {
          A.play("hit"); A.play("hurt");
          see("monsters", ev.mon === "mimic" ? "mimic" : ev.mon);
          if (ev.kind === "shaman") see("monsters", "shaman");
          break;
        }
        case "twin": A.play("hit"); A.play("hurt"); see("gimmicks", "twin"); see("monsters", "twin"); break;
        case "damage": A.play("hurt"); break;
        case "levelup": {
          levelup = true; see("gimmicks", "levelup");
          levelUps.push(ev);
          break;
        }
        case "spring": A.play("heal"); see("gimmicks", "spring"); toast("회복 샘 — HP +" + ev.amount, "good"); break;
        case "chest": A.play("chest"); see("gimmicks", "chest"); toast("보물상자 — 점수 +50", "gold"); break;
        case "orb": A.play("orb"); see("gimmicks", "orb"); toast("투시 수정구 — 3×3을 살펴봤습니다", "good"); break;
        case "mine": A.play("mine"); see("gimmicks", "mine"); toast("룬 지뢰! HP 2 피해", "warn"); break;
        case "guardian": A.play("orb"); see("gimmicks", "guardian"); toast("해제 수호자 — 룬 지뢰 " + (ev.cleared || []).length + "개 해제", "good"); break;
        case "gem": A.play("chest"); toast("해제된 룬 — XP +2", "good"); break;
        case "brick": A.play("brick"); see("gimmicks", "brick"); break;
        case "mimicTease": A.play("chest"); see("gimmicks", "mimic"); toast("보물상자…인가? 한 번 더 누르면 열립니다", "gold"); break;
        case "threat": toast("이 칸의 위협은 " + ev.power, "warn"); break;
        case "shamanFog": break;
        case "fogClear": toast("안개가 걷혔습니다", "good"); break;
        case "chord": A.play("chord"); see("gimmicks", "wave"); break;
        case "wave": see("gimmicks", "wave"); break;
        case "bossFight": bossFight = ev; break;
        case "bossDown": A.play("boss"); see("gimmicks", "boss"); break;
        case "fail": failed = true; break;
        case "clear": cleared = true; see("gimmicks", "boss"); break;
      }
    }
    updateHUD();
    saveRun();
    const flashLevel = (delay) => {
      if (!levelUps.length) return;
      setTimeout(() => {
        A.play("levelup");
        toast("레벨 업! 최대 HP +1 · 전체 회복", "gold");
      }, delay || 0);
    };
    if (bossFight) {
      const st = D.STAGES[run.stageIndex];
      showBossCut(D.BOSSES[st.boss], bossFight.power);
      busy = true;
      const survived = bossFight.survived;
      setTimeout(() => {
        busy = false;
        if (survived) { toast("보스 격파 — 승천의 문이 열렸습니다", "gold"); flashLevel(200); }
      }, 1600);
    } else {
      flashLevel(40);
    }
    if (failed) { setTimeout(() => showFail(), 420); }
    else if (cleared) {
      if (run.mode === "endless") {
        busy = true;
        setTimeout(() => { busy = false; showBlessing(); }, 900);
      } else {
        setTimeout(() => showClear(), 800);
      }
    }
  }

  function showBossCut(def, power) {
    const art = ASSETS[def.art] || "";
    $("bcImg").src = art;
    $("bcName").textContent = def.name;
    $("bcPower").textContent = "전투력 " + power;
    $("bcNeed").textContent = "HP " + power + " 이상 필요";
    $("bossCut").classList.remove("hidden");
    A.play("boss");
    clearTimeout($("bossCut")._t);
    $("bossCut")._t = setTimeout(() => $("bossCut").classList.add("hidden"), 2100);
  }

  /* ---------------- 결과/기록 ---------------- */
  function elapsedOf(r) { return (r.elapsed || 0) + (Date.now() - (r.startTs || Date.now())) / 1000; }
  function commitRun(r, result) {
    const m = prog().metrics;
    m.kills += r.kills || 0;
    m.bossKills += r.bossKills || 0;
    m.flags += r.flags || 0;
    m.chords += r.chords || 0;
    m.orbs += r.orbs || 0;
    m.springs += r.springs || 0;
    m.mimics += r.mimics || 0;
    m.twins += r.twins || 0;
    m.maxLevel = Math.max(m.maxLevel || 0, r.player.level);
    m.maxHp = Math.max(m.maxHp || 0, r.player.maxHp);
    if (result === "clear") {
      m.clears++;
      if (r.perfect) m.perfect++;
      if (r.mode === "daily") m.daily++;
    }
    if (r.mode === "endless") m.endless = Math.max(m.endless || 0, r.floor + (result === "clear" ? 1 : 0));
    checkAch();
    persist();
  }
  function checkAch() {
    const m = prog().metrics, got = [];
    for (const a of D.ACHIEVEMENTS) {
      if (!prog().ach[a.id] && (m[a.metric] || 0) >= a.goal) {
        prog().ach[a.id] = 1; got.push(a);
      }
    }
    if (got.length) {
      persist();
      got.forEach((a, i) => setTimeout(() => { A.play("got"); toast("업적 달성 — " + a.name, "gold"); }, 700 + i * 900));
    }
  }
  function recordClear(r) {
    if (r.mode === "campaign") {
      if (!prog().cleared.includes(r.stageId)) prog().cleared.push(r.stageId);
      prog().best[r.stageId] = Math.max(prog().best[r.stageId] || 0, r.score);
    } else if (r.mode === "daily") {
      const d = prog().daily[r.dateKey] || { best: 0, clears: 0 };
      d.best = Math.max(d.best || 0, r.score);
      d.clears = (d.clears || 0) + 1;
      prog().daily[r.dateKey] = d;
    }
    persist();
  }

  function statGrid(r) {
    return '<div class="stat-grid">' +
      '<div class="stat"><span>레벨</span><b>Lv ' + r.player.level + '</b></div>' +
      '<div class="stat"><span>남은 HP</span><b>' + r.player.hp + ' / ' + r.player.maxHp + '</b></div>' +
      '<div class="stat"><span>처치</span><b>' + r.kills + '마리</b></div>' +
      '<div class="stat"><span>깃발</span><b>' + r.flags + '개</b></div>' +
      '<div class="stat"><span>탐사 시간</span><b>' + fmtTime(elapsedOf(r)) + '</b></div>' +
      '<div class="stat"><span>보스</span><b>' + (r.boss.defeated ? "처치" : "미처치") + '</b></div>' +
      '</div>';
  }

  function showClear() {
    const r = run;
    const prevBest = prog().best[r.stageId] || 0;
    commitRun(r, "clear");
    recordClear(r);
    SAVE.run = null; persist();
    let nextLabel = "", nextStage = null;
    if (r.mode === "campaign" && r.stageIndex < 4) {
      nextStage = r.stageIndex + 1;
      nextLabel = "다음 유적 — " + D.STAGES[nextStage].name;
    }
    const title = r.mode === "daily" ? "오늘의 유적 클리어!" : "유적 클리어!";
    openModal(
      '<div class="mc-kicker">' + (r.mode === "campaign" ? "RUIN " + (r.stageIndex + 1) : r.mode === "daily" ? "TODAY" : "ENDLESS") + '</div>' +
      '<h3 class="mc-title win">' + title + '</h3>' +
      '<p class="mc-sub">' + D.STAGES[r.stageIndex].name + ' — 승천의 문을 밟았습니다</p>' +
      '<div class="mc-art" style="background-image:url(' + (ASSETS[st_back(r)]) + ')"></div>' +
      statGrid(r) +
      '<div class="score-line"><em>유적 점수</em><b>' + r.score.toLocaleString() + '</b>' + (r.score > (prevBest || 0) ? '<span class="best-flag">최고 기록</span>' : '') + '</div>' +
      '<div class="mc-buttons">' +
        (nextStage != null ? '<button class="btn primary" id="btnNext">' + nextLabel + '</button>' : '') +
        (r.mode === "campaign" && nextStage == null ? '<button class="btn primary" id="btnAll">모험 완료 — 유적 선택</button>' : '') +
        (r.mode === "daily" ? '<button class="btn primary" id="btnRetry2">한 번 더 도전</button>' : '') +
        '<div class="mc-row"><button class="btn" id="btnAgain">다시 도전</button><button class="btn" id="btnMap2">유적 선택</button></div>' +
        '<button class="btn ghost" id="btnHome2">타이틀</button>' +
      '</div>'
    );
    A.play("win");
    $("btnNext") && $("btnNext").addEventListener("click", () => { closeModal(); startCampaign(nextStage); });
    $("btnAll") && $("btnAll").addEventListener("click", () => { closeModal(); A.play("click"); showStages(); });
    $("btnRetry2") && $("btnRetry2").addEventListener("click", () => { closeModal(); startDaily(); });
    $("btnAgain").addEventListener("click", () => {
      closeModal();
      if (r.mode === "campaign") startCampaign(r.stageIndex);
      else if (r.mode === "daily") startDaily();
      else startEndless();
    });
    $("btnMap2").addEventListener("click", () => { closeModal(); A.play("click"); showStages(); });
    $("btnHome2").addEventListener("click", () => { closeModal(); showTitle(); });
    if (r.mode === "campaign" && r.score > (prevBest || 0)) toast("최고 점수 갱신!", "gold");
  }
  function st_back(r) { return D.STAGES[r.stageIndex].back; }

  function showFail() {
    commitRun(run, "fail");
    const r = run;
    SAVE.run = null; persist();
    const tip = D.TIPS[Math.floor(Math.random() * D.TIPS.length)];
    openModal(
      '<div class="mc-kicker">EXPLORER DOWN</div>' +
      '<h3 class="mc-title fail">탐사 실패</h3>' +
      '<p class="mc-sub">HP가 0 미만으로 떨어졌습니다. 0까지는 버틸 수 있습니다.</p>' +
      statGrid(r) +
      '<p class="tip-line">' + tip + '</p>' +
      '<div class="mc-buttons">' +
        '<button class="btn primary" id="btnRetry">다시 도전</button>' +
        '<div class="mc-row"><button class="btn" id="btnMap3">유적 선택</button><button class="btn" id="btnHome3">타이틀</button></div>' +
      '</div>'
    );
    A.play("fail");
    $("btnRetry").addEventListener("click", () => {
      closeModal();
      if (r.mode === "campaign") startCampaign(r.stageIndex);
      else if (r.mode === "daily") startDaily();
      else startEndless();
    });
    $("btnMap3").addEventListener("click", () => { closeModal(); showStages(); });
    $("btnHome3").addEventListener("click", () => { closeModal(); showTitle(); });
  }

  /* ---------------- 무한 유적 축복 ---------------- */
  function showBlessing() {
    const floorDone = run.floor + 1;
    prog().endless.best = Math.max(prog().endless.best, floorDone);
    persist();
    const rng = G.rng(run.seed + floorDone * 97);
    const pool = D.BLESSINGS.slice();
    const picks = [];
    while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    openModal(
      '<div class="mc-kicker">FLOOR ' + floorDone + ' CLEAR</div>' +
      '<h3 class="mc-title win">' + floorDone + '층 돌파!</h3>' +
      '<p class="mc-sub">더 깊이 내려가기 전, 축복 하나를 고르세요</p>' +
      '<div class="score-line"><em>현재 점수</em><b>' + run.score.toLocaleString() + '</b></div>' +
      '<div class="bless-list">' + picks.map((b, i) =>
        '<button class="bless" data-i="' + i + '"><img src="' + (ASSETS[b.icon] || "") + '"><div><b>' + b.name + '</b><span>' + b.desc + '</span></div></button>'
      ).join("") + '</div>' +
      '<p class="tip-line">영구 축복은 다음 층에도 이어집니다. 층마다 새 보드에서 시작합니다.</p>'
    );
    $("modalCard").querySelectorAll(".bless").forEach(btn => {
      btn.addEventListener("click", () => {
        const b = picks[+btn.dataset.i];
        A.play("chest");
        const next = G.nextFloorRun(run);
        G.applyBlessing(next, b.id);
        closeModal();
        run = next;
        $("scrGame").style.backgroundImage = stageBackdrop(run) ? "url(" + stageBackdrop(run) + ")" : "";
        R.setRun(run);
        updateHUD();
        saveRun();
        toast("축복 — " + b.name, "good");
        showIntro(run);
        busy = false;
      });
    });
  }

  /* ---------------- 일시정지/메뉴 ---------------- */
  function showPause() {
    if (!run || run.over) return;
    const r = run;
    openModal(
      '<div class="mc-kicker">PAUSE</div><h3 class="mc-title">잠시 쉬기</h3>' +
      '<div class="stat-grid">' +
        '<div class="stat"><span>유적</span><b>' + D.STAGES[r.stageIndex].name + '</b></div>' +
        '<div class="stat"><span>층</span><b>' + (r.mode === "endless" ? (r.floor + 1) + "층" : "-") + '</b></div>' +
        '<div class="stat"><span>점수</span><b>' + r.score.toLocaleString() + '</b></div>' +
        '<div class="stat"><span>시간</span><b>' + fmtTime(elapsedOf(r)) + '</b></div>' +
      '</div>' +
      '<div class="mc-buttons">' +
        '<button class="btn primary" id="btnResume">계속 탐사</button>' +
        '<div class="mc-row"><button class="btn" id="btnPauseRules">규칙</button><button class="btn" id="btnPauseSound">' + (A.isMuted() ? "소리 끔" : "소리 켬") + '</button></div>' +
        '<div class="mc-row"><button class="btn" id="btnRestart">처음부터</button><button class="btn" id="btnQuit">나가기</button></div>' +
      '</div>'
    );
    $("btnResume").addEventListener("click", closeModal);
    $("btnPauseRules").addEventListener("click", () => showHelp(true));
    $("btnPauseSound").addEventListener("click", (e) => {
      A.setMuted(!A.isMuted());
      e.currentTarget.textContent = A.isMuted() ? "소리 끔" : "소리 켬";
    });
    $("btnRestart").addEventListener("click", () => {
      closeModal();
      const mode = r.mode, idx = r.stageIndex;
      commitRun(r, "fail");
      SAVE.run = null; persist();
      if (mode === "campaign") startCampaign(idx);
      else if (mode === "daily") startDaily();
      else startEndless();
    });
    $("btnQuit").addEventListener("click", () => {
      closeModal();
      if (run.mode === "endless") commitRun(run, "fail");
      saveRun(); run = null; playing = false;
      showTitle();
    });
  }

  /* ---------------- 규칙 ---------------- */
  function showHelp(fromPause) {
    openModal(
      '<div class="mc-kicker">MONSTERSWEEPER · 규칙</div>' +
      '<h3 class="mc-title">룬 스위퍼 하는 법</h3>' +
      '<div class="rule"><span class="rn">1</span><p><b>숫자는 인접 8칸 활성 몬스터의 전투력 합</b>입니다. 0인 칸을 열면 주변이 연쇄로 열립니다.</p></div>' +
      '<div class="rule"><span class="rn">2</span><p>몬스터를 열면 <b>그 전투력만큼 HP를 잃고</b> 같은 양의 XP를 얻습니다. <b>HP 0은 생존, 0 미만은 패배</b>입니다.</p></div>' +
      '<div class="rule"><span class="rn">3</span><p><b>XP가 차면 즉시 레벨업</b> — 최대 HP +1과 전체 회복, 남은 XP는 다음 레벨로 이월됩니다.</p></div>' +
      '<div class="rule"><span class="rn">4</span><p>깃발은 <b>길게 누르기</b>, <b>메모 모드</b>, 오른쪽 클릭으로 꽂습니다. 숫자 칸을 탭하면 남은 위협이 0일 때 주변을 한 번에 엽니다.</p></div>' +
      '<div class="rule"><span class="rn">5</span><p><b>보스를 처치한 뒤 승천의 문을 밟으면</b> 유적 클리어. 보스는 HP가 전투력 이상일 때 안전합니다.</p></div>' +
      '<div class="rule"><span class="rn">6</span><p>안개 주술사는 숫자를 가리고, 룬 지뢰는 숫자에 잡히지 않습니다. 해제 수호자를 찾으세요.</p></div>' +
      '<div class="mc-buttons" style="margin-top:10px"><button class="btn primary" id="btnHelpClose">알겠습니다</button></div>'
    );
    $("btnHelpClose").addEventListener("click", () => { closeModal(); if (fromPause) showPause(); });
  }

  /* ---------------- 도감 ---------------- */
  let codexTab = "monsters";
  function showCodex(tab) {
    codexTab = tab || codexTab;
    const c = prog().codex;
    let body = "";
    if (codexTab === "monsters") {
      body = '<div class="codex-grid">' + Object.keys(D.MONSTERS).map(id => {
        const m = D.MONSTERS[id], un = !!c.monsters[id];
        return '<button class="codex-cell' + (un ? "" : " locked") + '" data-m="' + id + '">' + (un ? '<img src="' + (ASSETS[m.spr] || "") + '">' : '<span class="qmark">?</span>') + '<b>' + (un ? m.name : "???") + "</b><span>전투력 " + (un ? m.p : "?") + "</span></button>";
      }).join("") + "</div>";
    } else if (codexTab === "ruins") {
      body = '<div class="codex-grid">' + D.STAGES.map(st => {
        const un = !!c.ruins[st.id];
        return '<button class="codex-cell' + (un ? "" : " locked") + '" data-r="' + st.id + '">' + (un ? '<img src="' + (ASSETS[st.back] || "") + '" style="width:100%;height:42px;object-fit:cover;border-radius:6px">' : '<span class="qmark">?</span>') + '<b>' + (un ? st.name : "???") + "</b><span>보스 " + D.BOSSES[st.boss].p + "</span></button>";
      }).join("") + "</div>";
    } else {
      body = '<div class="codex-grid">' + D.GIMMICKS.map(g => {
        const un = !!c.gimmicks[g.id];
        const GI = { number: "mon_beetle", flag: "it_flag", wave: "it_portal", levelup: "mon_twin", boss: "mon_boss", chest: "it_chest", spring: "it_spring", orb: "it_orb", brick: "it_brick", mine: "it_mine", guardian: "it_guardian", shaman: "mon_shaman", twin: "mon_twin", mimic: "mon_mimic" };
        const img = ASSETS[GI[g.id] || "mon_beetle"] || "";
        return '<button class="codex-cell' + (un ? "" : " locked") + '" data-g="' + g.id + '">' + (un ? '<img src="' + img + '">' : '<span class="qmark">?</span>') + '<b>' + (un ? g.name : "???") + "</b></button>";
      }).join("") + "</div>";
    }
    openModal(
      '<div class="mc-kicker">CODEX</div><h3 class="mc-title">도감</h3>' +
      '<button class="modal-x" id="btnMX">✕</button>' +
      '<div class="tabs">' +
        '<button class="tab' + (codexTab === "monsters" ? " on" : "") + '" data-t="monsters">몬스터 ' + Object.keys(c.monsters).filter(k => D.MONSTERS[k]).length + '/' + Object.keys(D.MONSTERS).length + '</button>' +
        '<button class="tab' + (codexTab === "ruins" ? " on" : "") + '" data-t="ruins">유적 ' + Object.keys(c.ruins).length + '/5</button>' +
        '<button class="tab' + (codexTab === "gimmicks" ? " on" : "") + '" data-t="gimmicks">기믹 ' + Object.keys(c.gimmicks).length + '/' + D.GIMMICKS.length + '</button>' +
      '</div>' + body +
      '<div class="mc-buttons" style="margin-top:12px"><button class="btn primary" id="btnCodexClose">닫기</button></div>', "wide"
    );
    $("modalCard").querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => showCodex(b.dataset.t)));
    $("modalCard").querySelectorAll(".codex-cell").forEach(b => b.addEventListener("click", () => {
      if (b.dataset.m) codexMonster(b.dataset.m);
      else if (b.dataset.g) codexGimmick(b.dataset.g);
      else if (b.dataset.r) codexRuin(b.dataset.r);
    }));
    $("btnCodexClose").addEventListener("click", closeModal);
    const mx2 = $("btnMX"); if (mx2) mx2.addEventListener("click", closeModal);
  }
  function codexMonster(id) {
    const m = D.MONSTERS[id], un = !!prog().codex.monsters[id];
    if (!un) { toast("아직 만나지 못한 몬스터입니다"); return; }
    openModal(
      '<div class="codex-detail"><img src="' + (ASSETS[m.spr] || "") + '"><div><h4>' + m.name + '</h4>' +
      '<p>' + m.desc + '</p><div class="cd-meta">전투력 ' + m.p + ' · 획득 XP ' + m.p + ' · ' + m.tag + '</div></div></div>' +
      '<div class="mc-buttons" style="margin-top:14px"><button class="btn" id="btnBackCodex">도감으로</button></div>'
    );
    $("btnBackCodex").addEventListener("click", () => showCodex("monsters"));
  }
  function codexGimmick(id) {
    const g = D.GIMMICKS.find(x => x.id === id), un = !!prog().codex.gimmicks[id];
    if (!un) { toast("아직 만나지 못한 기믹입니다"); return; }
    openModal(
      '<div class="mc-kicker">GIMMICK</div><h3 class="mc-title" style="font-size:20px">' + g.name + '</h3>' +
      '<p class="mc-sub" style="margin-top:6px">' + g.desc + '</p>' +
      '<div class="mc-buttons"><button class="btn" id="btnBackCodex">도감으로</button></div>'
    );
    $("btnBackCodex").addEventListener("click", () => showCodex("gimmicks"));
  }
  function codexRuin(id) {
    const st = D.STAGES.find(s => s.id === id), un = !!prog().codex.ruins[id];
    if (!un) { toast("아직 가 보지 않은 유적입니다"); return; }
    openModal(
      '<div class="mc-kicker">' + st.en + '</div><h3 class="mc-title" style="font-size:22px">' + st.name + '</h3>' +
      '<div class="mc-art" style="background-image:url(' + (ASSETS[st.back] || "") + ')"></div>' +
      '<p class="mc-sub">' + st.intro + '</p>' +
      '<div class="stat-grid"><div class="stat"><span>보스</span><b>' + D.BOSSES[st.boss].name + '</b></div>' +
      '<div class="stat"><span>전투력</span><b>' + D.BOSSES[st.boss].p + '</b></div></div>' +
      '<div class="mc-buttons"><button class="btn" id="btnBackCodex">도감으로</button></div>'
    );
    $("btnBackCodex").addEventListener("click", () => showCodex("ruins"));
  }

  /* ---------------- 업적 ---------------- */
  function showAch() {
    const m = prog().metrics;
    const list = D.ACHIEVEMENTS.map(a => {
      const got = !!prog().ach[a.id];
      const cur = Math.min(a.goal, m[a.metric] || 0);
      return '<div class="ach-item' + (got ? " got" : "") + '">' +
        '<div class="ach-medal">' + (got ? "★" : "☆") + '</div>' +
        '<div class="ach-txt"><b>' + a.name + '</b><span>' + a.desc + '</span>' +
        (got ? "" : '<div class="ach-bar"><i style="width:' + (cur / a.goal * 100) + '%"></i></div>') + '</div>' +
        '<div class="ach-prog">' + (got ? "달성" : cur + "/" + a.goal) + '</div></div>';
    }).join("");
    openModal(
      '<div class="mc-kicker">ACHIEVEMENTS</div><h3 class="mc-title">업적 ' + achCount() + '/' + D.ACHIEVEMENTS.length + '</h3>' +
      '<button class="modal-x" id="btnMX">✕</button>' +
      '<div class="ach-list">' + list + '</div>' +
      '<div class="mc-buttons" style="margin-top:12px"><button class="btn primary" id="btnAchClose">닫기</button></div>', "wide"
    );
    $("btnAchClose").addEventListener("click", closeModal);
    const mx = $("btnMX"); if (mx) mx.addEventListener("click", closeModal);
  }

  /* ---------------- 부트 ---------------- */
  U.boot = function () {
    SAVE = loadSave();
    try { A.setMuted(localStorage.getItem("rs_mute") === "1"); } catch (e) {}
    showTitle();
    $("btnCampaign").addEventListener("click", () => { A.unlock(); A.play("click"); showStages(); });
    $("btnDaily").addEventListener("click", () => { A.unlock(); A.play("click"); startDaily(); });
    $("btnEndless").addEventListener("click", () => { A.unlock(); A.play("click"); startEndless(); });
    $("btnCodex").addEventListener("click", () => { A.play("click"); showCodex("monsters"); });
    $("btnAch").addEventListener("click", () => { A.play("click"); showAch(); });
    $("btnHelp").addEventListener("click", () => { A.play("click"); showHelp(); });
    $("btnSettings").addEventListener("click", () => {
      A.unlock(); A.setMuted(!A.isMuted());
      $("soundLabel").textContent = A.isMuted() ? "소리 끔" : "소리 켬";
      toast(A.isMuted() ? "소리를 껐습니다" : "소리를 켰습니다");
    });
    $("btnContinue").addEventListener("click", () => {
      const r = G.restore(SAVE.run);
      if (!r) { toast("저장된 탐사가 없습니다", "warn"); SAVE.run = null; persist(); showTitle(); return; }
      A.unlock(); A.play("click");
      beginRun(r);
      closeModal();
    });
    $("btnStageBack").addEventListener("click", () => { A.play("click"); showTitle(); });
    $("btnStageCodex").addEventListener("click", () => showCodex("ruins"));
    $("btnMenu").addEventListener("click", () => { A.play("click"); showPause(); });
    $("btnPause2").addEventListener("click", () => { A.play("click"); showPause(); });
    const toggleMemo = () => {
      memo = !memo; A.play("flag"); updateHUD();
      toast(memo ? "메모 모드 — 칸을 눌러 깃발" : "메모 모드 해제");
    };
    $("btnMemo").addEventListener("click", toggleMemo);
    $("btnMemoTop").addEventListener("click", toggleMemo);
    A.setMusic(!A.isMuted());

    const cv = $("cv");
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", () => { clearTimeout(pressTimer); downPt = null; downCell = null; });
    cv.addEventListener("contextmenu", onContext);
    cv.addEventListener("dragstart", e => e.preventDefault());

    window.addEventListener("resize", () => { R.resize(); });
    window.addEventListener("orientationchange", () => setTimeout(R.resize, 220));
    document.addEventListener("pointerdown", () => A.unlock(), { once: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) saveRun(); });
    window.addEventListener("pagehide", saveRun);
    if (SP.preload) SP.preload(ASSETS);
    R.init(cv);
  };

  U.getRun = function () { return run; };
  document.addEventListener("DOMContentLoaded", U.boot);
})();
