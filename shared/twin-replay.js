/* =========================================================================
   BotTheSpire shared Twin-Run Tabletop Replay
   window.BTS.TwinReplay.mount(el, opts) — floor track + side-by-side hands
   + synced 6-spoke hexagon (Σ ΔΦ hub) + smooth twin floor curve with a
   separated Run Outcome column. Depends on ./hand-view.js.

   Data adapter accepts BOTH cfv_data.json shapes:
     • v2 ("cfv-thick-v2-6spoke"): scenario.elite.steps[] {t, phi_a, phi_b, cfd, z}
       + scenario.turning_points[] (one real hand per key moment)
     • v3 additions (#203): scenario.timeline_frames[] (5 single-seed multi-floor frames
       with world_a/world_b.spokes + raw frame.delta_phi), trajectory[].net_6d_z.
   UNIT-PURE RULE: every Σ ΔΦ on screen is Σ_i z_i with z_i = ΔΦ_i / σ_i (frozen CFV
   spoke scale, positive-up, B − A). Raw ΔΦ / net_6d (mixed HP pts + pp) is NEVER summed.
   Hexagon = this seed at the current key moment; curve = this seed (solid) + avg of
   all paired seeds (dashed), both in σ units on the same "floors after the decision" axis.
   Missing pieces degrade gracefully (no frames → no table; no steps → no hex).
   ========================================================================= */
(function () {
  "use strict";
  const BTS = (window.BTS = window.BTS || {});
  const HV = BTS.HandView;
  const esc = HV.esc, num = HV.num;

  const SPOKE_PLAIN = {
    scaling: "How fast your deck is getting stronger — Powers, Focus, Strength and upgrades that make every later fight easier.",
    defense: "How well you block and soften the hits coming in right now, so damage doesn’t leak through.",
    survival: "Your HP runway — how far you are from dying to the next big hit.",
    cushion: "Your safety margin above the danger zone, so one bad draw or curse doesn’t spiral into a lost run.",
    flow: "How clean and playable your hands are — fewer dead draws and cards stuck in hand.",
    boss_readiness: "Whether you’re on pace for the Act boss — elites beaten, relics and upgrades collected.",
  };
  const DEFAULT_SPOKES = [
    { id: "scaling", label: "Scaling", color: "#f8ce7d", scale: 1 },
    { id: "defense", label: "Defense", color: "#5cc8ff", scale: 1 },
    { id: "survival", label: "Survival", color: "#f07178", scale: 1 },
    { id: "cushion", label: "Cushion", color: "#fb923c", scale: 1 },
    { id: "flow", label: "Flow", color: "#c084fc", scale: 1 },
    { id: "boss_readiness", label: "Boss Readiness", color: "#34d399", scale: 1 },
  ];
  const EXPLAINER = "Watch the exact same Ascension 10 seed play forward in two parallel universes — with real hands and the 6 neural concepts the bot tracks.";

  // ---------------------------------------------------------------- adapter
  function classifyRoom(room) {
    const s = String(room || "").toLowerCase();
    if (/decision|choice|pick/.test(s)) return "decision";
    if (/shop|merchant/.test(s)) return "shop";
    if (/rest|camp|fire/.test(s)) return "rest";
    if (/reward|draft|card/.test(s)) return "reward";
    if (/treasure|chest/.test(s)) return "treasure";
    if (/event|unknown|\?/.test(s)) return "event";
    if (/boss/.test(s)) return "boss";
    if (/elite/.test(s)) return "elite";
    if (/map/.test(s)) return "map";
    return "fight";
  }
  const ROOM_LABEL = { decision: "Decision", shop: "Shop", rest: "Campfire", reward: "Card Reward", treasure: "Treasure", event: "Event", boss: "Boss", elite: "Elite", fight: "Fight", map: "Map" };

  function outcomeOf(v, won) {
    if (v != null && v !== "") return String(v);
    if (won === true) return "WIN";
    if (won === false) return "LOSS";
    return null;
  }

  function normSide(w) {
    w = w || {};
    return {
      hp: num(w.hp), max_hp: num(w.max_hp ?? w.maxHp),
      energy: num(w.energy), max_energy: num(w.max_energy ?? w.maxEnergy),
      block: num(w.end_block ?? w.block), deck: num(w.deck_size ?? w.deck),
      orbs: Array.isArray(w.orbs) ? w.orbs : [],
      hand: Array.isArray(w.hand) ? w.hand : [],
      played: Array.isArray(w.played) ? w.played : (Array.isArray(w.hand) && w.hand.length ? [] : null),
      hpLost: num(w.fight_hp_lost ?? w.hp_lost), turns: num(w.fight_turns),
      choice: w.choice ?? w.chosen ?? w.decision ?? w.action ?? w.pick ?? null,
      spokes: w.spokes && typeof w.spokes === "object" ? w.spokes : null, hpPct: num(w.hp_pct),
      caption: w.caption ?? null, pwin: num(w.pwin), gold: num(w.gold),
      enemies: Array.isArray(w.enemies_detail) && w.enemies_detail.length ? w.enemies_detail.map(HV.parseEnemy)
        : Array.isArray(w.enemies) ? w.enemies.map(HV.parseEnemy) : null,
      incoming: num(w.incoming_dmg),
    };
  }

  function normFrame(f, i) {
    const iv = num(f.intervention_floor ?? f.decision_floor ?? f.removal_floor);
    const floor = num(f.floor);
    let n = num(f.rel_step ?? f.step ?? f.n ?? f.t);
    if (n == null && floor != null && iv != null) n = floor - iv;
    if (n == null) n = i * 5;
    const wa = f.world_a || f.a || {}, wb = f.world_b || f.b || {};
    const worldRoom = wa.room || wb.room || null;
    const isDecision = /^(decision|fork|choice)$/i.test(String(f.kind || "")) || f.frame_id === "fork";
    const roomRaw = f.room || f.room_type || worldRoom || f.kind || f.type || "Fight";
    let kind = classifyRoom(roomRaw);
    let roomLabel = f.room_label || ROOM_LABEL[kind] || String(roomRaw);
    if (isDecision) {
      // A fork is a choice screen: keep the real room for the label, but never render it as a combat.
      const wk = String(wa.kind || wb.kind || "").toUpperCase();
      if (["fight", "elite", "boss"].includes(kind)) { kind = "reward"; roomLabel = /REWARD/.test(wk) ? "Card Reward" : roomLabel; }
      else if (/CARD_REWARD/.test(wk) && kind === "event") roomLabel = "Event";
    }
    return {
      n, floor, interventionFloor: iv != null ? iv : (floor != null ? floor - n : null),
      act: num(f.act), turn: num(f.turn ?? wa.turn), seed: f.seed || null, frameId: f.frame_id || null,
      kind, roomLabel, rawDelta: f.delta_phi && typeof f.delta_phi === "object" ? f.delta_phi : null,
      enemies: (f.enemies || []).map(HV.parseEnemy), incoming: num(f.incoming_dmg ?? f.intent_dmg ?? f.incoming),
      outcomeA: outcomeOf(f.outcome_a, f.world_a_won), outcomeB: outcomeOf(f.outcome_b, f.world_b_won),
      label: f.label || f.title || null, caption: f.caption || null,
      A: normSide(f.world_a || f.a), B: normSide(f.world_b || f.b),
    };
  }

  function pct(v) { v = num(v); if (v == null) return null; return Math.abs(v) <= 1.0001 ? v * 100 : v; }

  /** Build a render model from a cfv scenario (any schema) + optional myth fallbacks. */
  function buildModel(opts) {
    const sc = opts.scenario || {};
    const root = opts.root || {};
    const spokes = (Array.isArray(root.spokes) && root.spokes.length ? root.spokes : DEFAULT_SPOKES).map((s) => ({
      id: s.id, label: s.label || s.id, color: s.color || "#cbd5e1", scale: num(s.scale) || 1,
      plain: SPOKE_PLAIN[s.id] || s.desc || "", measure: s.desc || "", short: s.short || s.label || s.id,
    }));
    const pilot = sc.elite || sc.pilot || sc;
    const rawSteps = (Array.isArray(pilot.steps) ? pilot.steps : Array.isArray(sc.steps) ? sc.steps : [])
      .filter((st) => st && st.t !== "inf" && st.label !== "∞");

    // σ-standardised per-spoke delta (B − A). Prefers the bundle's own z; otherwise divides a
    // raw ΔΦ by the frozen spoke scale. A raw ΔΦ is never used unscaled.
    const zOf = (st, id, sp) => {
      let v = num(st.z && st.z[id]);
      if (v != null) return v;
      for (const raw of [st.cfd, st.delta_phi_i, st.delta_phi]) { const r = num(raw && raw[id]); if (r != null) return r / sp.scale; }
      const pa = st.phi_a || {}, pb = st.phi_b || {};
      if (num(pa[id]) != null && num(pb[id]) != null) return (pb[id] - pa[id]) / sp.scale;
      return null;
    };
    const mkStep = (st, n) => {
      const dphi = {};
      let net = 0, ok = true;
      spokes.forEach((sp) => { const v = zOf(st, sp.id, sp); if (v == null) ok = false; dphi[sp.id] = v == null ? 0 : v; net += dphi[sp.id]; });
      const pa = st.phi_a || {}, pb = st.phi_b || {};
      return { n, dphi, net, ok, A: { hp: num(st.hp_a ?? (st.hp && st.hp.a)) ?? num(pa.survival) }, B: { hp: num(st.hp_b ?? (st.hp && st.hp.b)) ?? num(pb.survival) } };
    };
    let steps = null;
    if (rawSteps.length >= 2) steps = rawSteps.map((st, i) => mkStep(st, num(st.t) ?? i)).sort((a, b) => a.n - b.n);
    const infRaw = pilot.inf || (Array.isArray(pilot.steps) ? pilot.steps.find((st) => st && (st.t === "inf" || st.label === "∞")) : null);
    const popInf = infRaw ? mkStep(infRaw, null) : null;

    // Frames: v3 timeline_frames → v2 turning_points → myth fallback tapes.
    const rawFrames = (Array.isArray(sc.timeline_frames) && sc.timeline_frames.length && sc.timeline_frames)
      || (Array.isArray(pilot.timeline_frames) && pilot.timeline_frames.length && pilot.timeline_frames)
      || (Array.isArray(sc.frames) && sc.frames.length && sc.frames)
      || (Array.isArray(sc.turning_points) && sc.turning_points.length && sc.turning_points)
      || (Array.isArray(opts.fallbackFrames) && opts.fallbackFrames.length && opts.fallbackFrames)
      || [];
    let frames = rawFrames.map(normFrame);
    frames.forEach((f) => { f.n = Math.max(0, Math.round(f.n)); });
    frames.sort((a, b) => a.n - b.n || (a.floor ?? 0) - (b.floor ?? 0));
    // Single-seed σ readout for each key moment: z_i = (Φ_B − Φ_A)_i / σ_i at that exact floor.
    frames.forEach((f) => {
      const A = f.A.spokes, B = f.B.spokes;
      let have = !!(A && B) || !!f.rawDelta;
      const dphi = {};
      let net = 0;
      spokes.forEach((sp) => {
        let r = A && B && num(A[sp.id]) != null && num(B[sp.id]) != null ? B[sp.id] - A[sp.id] : num(f.rawDelta && f.rawDelta[sp.id]);
        if (r == null) { have = false; r = 0; }
        dphi[sp.id] = r / sp.scale; net += dphi[sp.id];
      });
      f.seedZ = have ? { dphi, net } : null;
    });
    const lastPopN = steps ? steps[steps.length - 1].n : 0;
    const maxStepN = Math.max(steps ? lastPopN : 10, ...frames.map((f) => f.n));

    const seeds = new Set(frames.map((f) => f.seed).filter(Boolean));
    const multiSeed = seeds.size > 1;
    const singleSeed = seeds.size === 1 && frames.filter((f) => f.seedZ).length >= 2;
    const aMove = opts.aMove || sc.baseline_label || "Bot’s move";
    const bMove = opts.bMove || sc.change_c || "Myth move";
    if (!frames.some((f) => f.n === 0)) {
      const kind = classifyRoom(opts.decisionRoom || sc.act_tag || "decision");
      frames.unshift({
        synthetic: true, n: 0, floor: num(opts.decisionFloor), interventionFloor: num(opts.decisionFloor), act: null, turn: null, seed: null,
        kind: kind === "fight" ? "decision" : kind, roomLabel: opts.decisionRoom || ROOM_LABEL[kind] || "Decision",
        enemies: [], incoming: null, outcomeA: null, outcomeB: null, label: "Decision",
        A: normSide({ choice: aMove }), B: normSide({ choice: bMove }),
      });
    }

    // Single-seed HP% per floor (showcase.floor_trace) on the same "floors after the decision" axis.
    let hpTrace = null;
    const show = sc.showcase || null;
    const forkFloor = num(show && show.fork_floor) ?? (frames.find((f) => f.n === 0 && f.floor != null) || {}).floor ?? null;
    if (singleSeed && show && Array.isArray(show.floor_trace) && forkFloor != null && (!show.seed || seeds.has(show.seed))) {
      const pts = show.floor_trace.map((r) => ({ n: num(r.floor) - forkFloor, a: num(r.a && r.a.hp_pct), b: num(r.b && r.b.hp_pct) }))
        .filter((p) => p.n != null && p.n >= 0 && p.n <= maxStepN && p.a != null && p.b != null).sort((x, y) => x.n - y.n);
      if (pts.length >= 3) hpTrace = pts;
    }

    // Run outcome (final, separated column)
    const stt = pilot.stats_triggered || pilot.stats_all || sc.outcome || null;
    let outcome = null;
    if (stt && num(stt.wr_a) != null) {
      outcome = { a: pct(stt.wr_a), b: pct(stt.wr_b), d: num(stt.wr_delta_pp), n: num(stt.n_paired), p: num(stt.mcnemar_p) };
    } else if (opts.fallbackOutcome) {
      const fo = opts.fallbackOutcome;
      outcome = { a: pct(fo.a), b: pct(fo.b), d: num(fo.d), n: num(fo.n), p: num(fo.p) };
    } else if (pilot.inf && pilot.inf.pwin) {
      outcome = { a: num(pilot.inf.pwin.a), b: num(pilot.inf.pwin.b), d: num(pilot.inf.pwin.cfd), n: null, p: null };
    }
    if (outcome && outcome.d == null && outcome.a != null && outcome.b != null) outcome.d = outcome.b - outcome.a;

    let maxAbs = 0.25;
    if (steps) steps.forEach((st) => spokes.forEach((sp) => { maxAbs = Math.max(maxAbs, Math.abs(st.dphi[sp.id])); }));
    let seedMaxAbs = 0.25;
    frames.forEach((f) => { if (f.seedZ) spokes.forEach((sp) => { seedMaxAbs = Math.max(seedMaxAbs, Math.abs(f.seedZ.dphi[sp.id])); }); });
    const nPaired = num((pilot.stats_triggered || pilot.stats_all || {}).n_paired) ?? num(pilot.n_triggered) ?? null;

    return {
      id: sc.id || opts.id || "twin", character: String(sc.character || opts.character || "").toUpperCase(),
      spokes, steps, popInf, lastPopN, frames, maxN: maxStepN, outcome, maxAbs, seedMaxAbs, aMove, bMove, multiSeed, singleSeed,
      hpTrace, nPaired,
      aLabel: opts.aLabel || "World A", bLabel: opts.bLabel || "World B",
    };
  }

  /** Map a myth to a cfv scenario: explicit fields first, then id/keyword hints. */
  function matchScenario(scenarios, myth) {
    if (!Array.isArray(scenarios) || !myth) return null;
    const rank = myth.rank, key = myth.key || `myth_${rank}`;
    let hit = scenarios.find((s) => s && (s.myth_rank === rank || s.rank === rank || s.myth_id === key || s.myth === key || s.myth_key === key || s.myth === rank));
    if (hit) return hit;
    if (myth.cfvScenarioId) { hit = scenarios.find((s) => s && s.id === myth.cfvScenarioId); if (hit) return hit; }
    const kws = myth.cfvHints || [];
    if (kws.length) {
      let best = null, bestScore = 0;
      const norm = (x) => String(x || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const CLASSES = ["IRONCLAD", "SILENT", "DEFECT", "REGENT", "NECROBINDER", "FOOL"];
      const myScope = norm(myth.scope);
      scenarios.forEach((s) => {
        const ch = norm(s.character);
        if (CLASSES.includes(myScope) && ch && CLASSES.includes(ch) && ch !== myScope) return; // never cross classes
        const hay = `${s.id || ""} ${s.short_title || ""} ${s.title || ""}`.toLowerCase();
        let sc = 0;
        kws.forEach((k) => { if (hay.includes(k)) sc += 1; });
        if (myth.scope && String(s.character || "").toUpperCase().replace(/[^A-Z0-9]/g, "") === String(myth.scope).replace(/[^A-Z0-9]/g, "")) sc += 0.5;
        if (sc > bestScore) { bestScore = sc; best = s; }
      });
      if (best && bestScore >= 1) return best;
    }
    return null;
  }

  // ---------------------------------------------------------------- helpers
  let TIP = null;
  function tipEl() {
    if (!TIP) {
      TIP = document.createElement("div"); TIP.className = "bts-tip"; TIP.setAttribute("role", "tooltip"); document.body.appendChild(TIP);
      document.addEventListener("pointerdown", (e) => { if (!e.target.closest || !e.target.closest(".bts-spoke-lbl")) hideTip(); }, true);
      window.addEventListener("scroll", hideTip, { passive: true });
    }
    return TIP;
  }
  function showTip(x, y, html) {
    const t = tipEl();
    t.innerHTML = html; t.classList.add("show");
    const w = t.offsetWidth || 240, h = t.offsetHeight || 80;
    let left = x + 14, top = y + 14;
    if (left + w > window.innerWidth - 8) left = Math.max(8, x - w - 14);
    if (top + h > window.innerHeight - 8) top = Math.max(8, y - h - 14);
    t.style.left = `${left}px`; t.style.top = `${top}px`;
  }
  function hideTip() { if (TIP) { TIP.classList.remove("show"); TIP.style.left = "0px"; TIP.style.top = "0px"; } }

  const fmtS = (v, d = 2) => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(d);
  const fmtZ = (v) => { const a = Math.abs(v); return fmtS(v, a >= 100 ? 0 : a >= 10 ? 1 : 2) + "σ"; };
  const colorOf = (v) => (v > 0.005 ? "#34d399" : v < -0.005 ? "#f87171" : "#cbd5e1");

  /** Fritsch–Carlson monotone cubic → list of bezier segments (no overshoot). */
  function monoSegments(xs, ys) {
    const n = xs.length;
    if (n < 2) return [];
    const dx = [], m = [], t = new Array(n);
    for (let i = 0; i < n - 1; i++) { dx.push(xs[i + 1] - xs[i]); m.push((ys[i + 1] - ys[i]) / (dx[i] || 1)); }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    const segs = [];
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i] / 3;
      segs.push([xs[i], ys[i], xs[i] + h, ys[i] + t[i] * h, xs[i + 1] - h, ys[i + 1] - t[i + 1] * h, xs[i + 1], ys[i + 1]]);
    }
    return segs;
  }
  const f1 = (v) => v.toFixed(1);
  function pathFwd(segs) { if (!segs.length) return ""; let d = `M${f1(segs[0][0])},${f1(segs[0][1])}`; segs.forEach((s) => { d += `C${f1(s[2])},${f1(s[3])} ${f1(s[4])},${f1(s[5])} ${f1(s[6])},${f1(s[7])}`; }); return d; }
  function pathRev(segs) { let d = ""; for (let i = segs.length - 1; i >= 0; i--) { const s = segs[i]; d += `C${f1(s[4])},${f1(s[5])} ${f1(s[2])},${f1(s[3])} ${f1(s[0])},${f1(s[1])}`; } return d; }

  /** Plain-English curve shape from the B−A gap: uses |gap| level + 2nd difference (acceleration). */
  function classifyShape(gap) {
    const N = gap.length - 1;
    if (N < 3) return null;
    const sm = gap.map((_, i) => { const a = gap[Math.max(0, i - 1)], b = gap[i], c = gap[Math.min(N, i + 1)]; return (a + b + c) / 3; });
    const ab = sm.map(Math.abs);
    const m = Math.max(...ab);
    if (m < 0.05) return { cls: "fade", ico: "〰️", name: "Flat", why: "the two worlds never really separate" };
    const end = (ab[N] + ab[N - 1] + ab[N - 2]) / 3;
    const early = ab[Math.min(5, N)];
    const mid = ab[Math.round(N / 2)];
    const arg = ab.indexOf(m);
    let acc = 0, cnt = 0;
    for (let i = Math.max(1, Math.round(N / 3)); i < N; i++) { acc += ab[i + 1] - 2 * ab[i] + ab[i - 1]; cnt++; }
    acc = cnt ? acc / cnt : 0;
    if (end < 0.4 * m) return { cls: "fade", ico: "〰️", name: "Washes Out", why: "the gap opens, then fades by the late game" };
    if ((arg <= 0.3 * N || early >= 0.65 * m) && end - early < 0.25 * m) return { cls: "shock", ico: "⚡", name: "Early Shock", why: "most of the gap lands in the first few floors, then levels off" };
    const g1 = mid - ab[0], g2 = end - mid;
    if (g2 > Math.max(0.15 * m, g1 * 1.1) && acc > -0.002) return { cls: "snow", ico: "📈", name: "Snowballing", why: "the gap accelerates — later floors widen it faster" };
    return { cls: "bleed", ico: "🩸", name: "Slow Bleed", why: "a small, steady leak that compounds floor after floor" };
  }

  // ---------------------------------------------------------------- mount
  let UID = 0;
  function mount(el, opts) {
    if (!el) return null;
    const M = opts.model || buildModel(opts);
    const uid = `btr${++UID}`;
    const S = { n: 0, frameIdx: 0, metric: "net", playing: false, timer: null, dwell: 0 };
    const startIdx = Math.max(0, Math.min(M.frames.length - 1, num(opts.startFrame) ?? (M.frames.length > 1 ? 1 : 0)));
    S.frameIdx = startIdx; S.n = M.frames[startIdx] ? M.frames[startIdx].n : 0;
    const showOrbs = M.character === "DEFECT" || M.frames.some((f) => (f.A.orbs && f.A.orbs.length) || (f.B.orbs && f.B.orbs.length));

    el.innerHTML = `
      <div class="bts-tr" id="${uid}" data-character="${esc(M.character)}">
        <p class="bts-tr-explainer"><span class="ico" aria-hidden="true">⟳</span><span>${esc(opts.explainer || EXPLAINER)}</span></p>
        <div class="bts-tr-legend">
          <span><i class="bts-sw a"></i><b>${esc(M.aLabel)}</b> · ${esc(M.aMove)}</span>
          <span><i class="bts-sw b"></i><b>${esc(M.bLabel)}</b> · ${esc(M.bMove)}</span>
        </div>
        <div class="bts-rail">
          <div class="bts-rail-top">
            <div class="bts-rail-ctrls">
              <button type="button" class="bts-btn" data-act="prev" aria-label="Previous key moment">‹ Prev</button>
              <button type="button" class="bts-btn play" data-act="play" aria-label="Play or pause">▶ Play</button>
              <button type="button" class="bts-btn" data-act="next" aria-label="Next key moment">Next ›</button>
            </div>
            <span class="bts-floor-badge" data-slot="badge" aria-live="polite"></span>
          </div>
          <div class="bts-track" data-slot="track"></div>
          <div class="bts-slider-row">
            <span>Decision</span>
            <input type="range" class="bts-slider" min="0" max="${M.maxN}" step="1" value="${S.n}" aria-label="Floors after the decision">
            <span>+${M.maxN} floors</span>
          </div>
        </div>
        <div data-slot="table"></div>
        ${M.steps ? `<div class="bts-bottom"><div class="bts-panel bts-hex" data-slot="hex"></div><div class="bts-panel bts-curve" data-slot="curve"></div></div>` : ""}
      </div>`;
    const R = el.querySelector(`#${uid}`);
    const slot = (k) => R.querySelector(`[data-slot="${k}"]`);
    const slider = R.querySelector(".bts-slider");
    const playBtn = R.querySelector('[data-act="play"]');

    function frameForN(n) { let idx = 0; M.frames.forEach((f, i) => { if (f.n <= n) idx = i; }); return idx; }
    function stepAt(n) { if (!M.steps) return null; let best = M.steps[0]; M.steps.forEach((s) => { if (s.n <= n) best = s; }); return best; }
    /** Population (avg of paired seeds) Σz at n, or null past the step horizon (avoid inventing values). */
    function popAt(n) { const st = stepAt(n); return st && n <= M.lastPopN ? st : null; }
    /** Hexagon source: the current key moment's own seed (σ), else the paired-seed average at +n. */
    function hexReading() {
      const f = M.frames[S.frameIdx];
      const pop = popAt(S.n);
      if (M.singleSeed && f && f.seedZ) {
        const where = f.floor != null ? `Floor ${f.floor} ${f.roomLabel}` : f.roomLabel;
        return { seed: true, st: f.seedZ, avg: pop ? pop.net : null, sub: `This seed · ${esc(where)} · World B − World A` };
      }
      const st = pop || (S.n > M.lastPopN && M.popInf ? M.popInf : stepAt(S.n));
      const lbl = st === M.popInf ? "run end (∞)" : `+${S.n} floors`;
      return { seed: false, st, avg: null, sub: `Avg of ${M.nPaired || "all"} paired seeds · ${lbl}` };
    }

    // ---- rail
    // Stop positions: proportional to floors-after-decision, pushed apart so labels never overlap.
    const STOP_POS = (() => {
      const n = M.frames.length, gap = Math.min(16, 90 / Math.max(1, n - 1));
      const pos = M.frames.map((f) => 3 + (M.maxN ? (f.n / M.maxN) * 94 : 0));
      for (let i = 1; i < n; i++) pos[i] = Math.max(pos[i], pos[i - 1] + gap);
      if (n && pos[n - 1] > 97) { pos[n - 1] = 97; for (let i = n - 2; i >= 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - gap); }
      return pos.map((p) => Math.max(3, Math.min(97, p)));
    })();
    function trackPct(n) {
      const F = M.frames;
      if (!F.length) return M.maxN ? (n / M.maxN) * 100 : 0;
      if (n <= F[0].n) return F[0].n > 0 ? (n / F[0].n) * STOP_POS[0] : STOP_POS[0];
      for (let i = 1; i < F.length; i++) {
        if (n <= F[i].n) { const span = F[i].n - F[i - 1].n || 1; return STOP_POS[i - 1] + ((n - F[i - 1].n) / span) * (STOP_POS[i] - STOP_POS[i - 1]); }
      }
      const last = F[F.length - 1].n, span = M.maxN - last;
      return span > 0 ? STOP_POS[F.length - 1] + ((n - last) / span) * (100 - STOP_POS[F.length - 1]) : 100;
    }
    function stopLabel(f) {
      if (f.synthetic) return f.floor != null ? `F${f.floor} ${f.roomLabel}` : "Decision";
      return (M.multiSeed || f.floor == null) ? `+${f.n} ${f.roomLabel}` : `F${f.floor} ${f.roomLabel}`;
    }
    function renderTrack() {
      const tr = slot("track");
      tr.innerHTML = `<div class="bts-track-line"></div><div class="bts-track-fill" style="width:${trackPct(S.n).toFixed(1)}%"></div>` +
        M.frames.map((f, i) => {
          const lbl = stopLabel(f);
          const cls = ["bts-stop", i === S.frameIdx ? "active" : "", f.n <= S.n ? "passed" : ""].join(" ");
          return `<button type="button" class="${cls}" style="left:${STOP_POS[i].toFixed(1)}%" data-act="frame" data-i="${i}" aria-label="Jump to ${esc(lbl)}"><span class="dot">${HV.ROOM_ICON[f.kind] || "⚔️"}</span><span class="lbl">${esc(lbl)}</span></button>`;
        }).join("");
    }
    function renderBadge() {
      const f = M.frames[S.frameIdx];
      let txt;
      if (f && f.n === S.n && f.floor != null) txt = S.n === 0 ? `Floor ${f.floor}<span class="rel">(decision)</span>` : `Floor ${f.floor}<span class="rel">(+${S.n} floor${S.n === 1 ? "" : "s"})</span>`;
      else if (f && f.interventionFloor != null) txt = `Floor ${f.interventionFloor + S.n}<span class="rel">(+${S.n} floor${S.n === 1 ? "" : "s"})</span>`;
      else txt = `+${S.n} floor${S.n === 1 ? "" : "s"}<span class="rel">after the decision</span>`;
      slot("badge").innerHTML = txt;
      slider.value = String(S.n);
      playBtn.textContent = S.playing ? "❚❚ Pause" : "▶ Play";
      R.querySelector('[data-act="prev"]').disabled = S.frameIdx <= 0 && S.n <= 0;
      R.querySelector('[data-act="next"]').disabled = S.frameIdx >= M.frames.length - 1;
    }

    // ---- tabletop
    function sideCaption(side, f) {
      if (side.caption) return esc(side.caption);
      if (!["fight", "elite", "boss"].includes(f.kind) || !side.hand.length) return esc(side.choice || "—");
      const cards = HV.classifyHand(side.hand, side.played);
      const parts = [];
      const pl = (side.played || []);
      if (pl.length) parts.push(`Played ${pl.slice(0, 4).map(esc).join(" → ")}${pl.length > 4 ? ` +${pl.length - 4}` : ""}`);
      const stuck = cards.filter((c) => c.state === "dead" || c.state === "unplayed");
      if (stuck.length) parts.push(`${stuck.length} stuck in hand (${stuck.slice(0, 3).map((c) => esc(c.name)).join(", ")}${stuck.length > 3 ? "…" : ""})`);
      else if (pl.length) parts.push("whole hand used");
      if (side.block != null) parts.push(`${side.block} Block`);
      if (side.hpLost != null) parts.push(`fight cost ${side.hpLost} HP`);
      return parts.join(" · ");
    }
    function worldHtml(f, side, twin, which) {
      const name = which === "a" ? M.aLabel : M.bLabel;
      const move = which === "a" ? M.aMove : M.bMove;
      const oc = which === "a" ? f.outcomeA : f.outcomeB;
      const ocHtml = oc ? `<span class="bts-outcome ${/win/i.test(oc) ? "win" : "loss"}">Run: ${esc(oc)}</span>` : "";
      const combat = ["fight", "elite", "boss"].includes(f.kind);
      let body;
      if (side.hand.length) body = HV.renderHand(side.hand, side.played);
      else body = `<div class="bts-hand" style="min-height:96px"><div class="bts-intent choice" style="font-size:13.5px;padding:14px 16px"><span class="pick">${HV.ROOM_ICON[f.kind] || "🎯"} ${esc(side.choice || move)}</span></div></div>`;
      return `<div class="bts-world ${which}">
        <div class="bts-world-head"><span class="bts-world-name">${esc(name)}<span class="bts-world-move">${esc(move)}</span></span>${ocHtml}</div>
        ${(side.hp != null || side.energy != null || side.deck != null) ? HV.renderHud(side, twin, { showOrbs }) : ""}
        ${combat || side.choice ? HV.renderIntent(f, side) : ""}
        ${body}
      </div>`;
    }
    function renderTable() {
      const f = M.frames[S.frameIdx];
      if (!f) { slot("table").innerHTML = ""; return; }
      const seedBits = [f.seed ? `Seed ${esc(f.seed)}` : null, f.act != null ? `Act ${f.act}` : null, f.floor != null ? `Floor ${f.floor} ${esc(f.roomLabel)}` : esc(f.roomLabel), f.turn != null ? `Turn ${f.turn}` : null].filter(Boolean).join(" · ");
      slot("table").innerHTML = `
        <div class="bts-twin">${worldHtml(f, f.A, f.B, "a")}${worldHtml(f, f.B, f.A, "b")}</div>
        <div class="bts-caption"><div class="a"><b>A:</b> ${sideCaption(f.A, f)}</div><div class="b"><b>B:</b> ${sideCaption(f.B, f)}</div></div>
        <div class="bts-seedline">${seedBits}${f.synthetic ? "" : " · same seed, same floor in both worlds"}${M.multiSeed ? "<br>Each key moment is a different paired seed — the curve and hexagon average all paired seeds." : ""}</div>`;
    }

    // ---- hexagon
    function renderHex() {
      const h = slot("hex"); if (!h) return;
      const R6 = hexReading();
      const st = R6.st;
      const sp = M.spokes;
      const vals = sp.map((s) => st.dphi[s.id]);
      const net = st.net;
      const scaleMax = R6.seed ? M.seedMaxAbs : M.maxAbs;
      const sumAbs = vals.reduce((a, v) => a + Math.abs(v), 0);
      let top = 0; vals.forEach((v, i) => { if (Math.abs(v) > Math.abs(vals[top])) top = i; });
      const cx = 200, cy = 186, r0 = 96, amp = 48;
      const ang = (i) => (-90 + i * 60) * Math.PI / 180;
      const pt = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
      const ring = (r) => sp.map((_, i) => pt(i, r).map(f1).join(",")).join(" ");
      const rv = vals.map((v) => r0 + Math.max(-1, Math.min(1, v / scaleMax)) * amp);
      const poly = rv.map((r, i) => pt(i, r).map(f1).join(",")).join(" ");
      const netCol = colorOf(net);
      let svg = `<svg viewBox="-46 0 492 372" role="img" aria-label="Six-spoke readout, net ${fmtS(net)}">`;
      svg += `<polygon points="${ring(r0 + amp)}" fill="none" stroke="rgba(148,163,184,.14)"/>`;
      svg += `<polygon points="${ring(r0 - amp)}" fill="none" stroke="rgba(148,163,184,.10)"/>`;
      sp.forEach((_, i) => { const [x1, y1] = pt(i, r0 - amp); const [x2, y2] = pt(i, r0 + amp); svg += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="rgba(148,163,184,.12)"/>`; });
      svg += `<polygon points="${ring(r0)}" fill="none" stroke="rgba(232,168,73,.55)" stroke-dasharray="4 4"/>`;
      svg += `<polygon points="${poly}" fill="${net >= 0 ? "rgba(52,211,153,.10)" : "rgba(248,113,113,.10)"}" stroke="rgba(226,232,240,.55)" stroke-width="1.3" style="transition:all .3s"/>`;
      sp.forEach((s, i) => {
        const [bx, by] = pt(i, r0), [vx, vy] = pt(i, rv[i]);
        const c = colorOf(vals[i]);
        svg += `<line x1="${f1(bx)}" y1="${f1(by)}" x2="${f1(vx)}" y2="${f1(vy)}" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".9"/>`;
        svg += `<circle cx="${f1(vx)}" cy="${f1(vy)}" r="5" fill="${c}" stroke="#0b0f1a" stroke-width="1.5"/>`;
      });
      sp.forEach((s, i) => {
        const [lx, ly] = pt(i, r0 + amp + 26);
        const anchor = Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end";
        const bw = Math.max(64, s.label.length * 7.2 + 10);
        const rx = anchor === "middle" ? lx - bw / 2 : anchor === "start" ? lx - 6 : lx - bw + 6;
        svg += `<g class="bts-spoke-lbl" tabindex="0" role="button" data-spoke="${esc(s.id)}" aria-label="${esc(s.label)}: ${esc(s.plain)}">
          <rect class="lbl-bg" x="${f1(rx)}" y="${f1(ly - 15)}" width="${f1(bw)}" height="32" rx="7" fill="rgba(11,15,26,.75)" stroke="rgba(148,163,184,.18)"/>
          <text x="${f1(lx)}" y="${f1(ly - 1)}" text-anchor="${anchor}" fill="${s.color}" font-size="11.5" font-weight="800" font-family="Inter,sans-serif">${esc(s.label)} ⓘ</text>
          <text x="${f1(lx)}" y="${f1(ly + 12)}" text-anchor="${anchor}" fill="${colorOf(vals[i])}" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace">${fmtZ(vals[i])}</text>
        </g>`;
      });
      svg += `<circle cx="${cx}" cy="${cy}" r="46" fill="#0b1020" stroke="${netCol}" stroke-opacity=".65" stroke-width="2"/>`;
      svg += `<text x="${cx}" y="${cy - 20}" text-anchor="middle" fill="#9aa7bd" font-size="8.5" font-weight="800" letter-spacing=".08em" font-family="JetBrains Mono,monospace">NET 6D · Σ ΔΦ</text>`;
      svg += `<text x="${cx}" y="${cy + 8}" text-anchor="middle" fill="${netCol}" font-size="${Math.abs(net) >= 100 ? 19 : 22}" font-weight="900" font-family="JetBrains Mono,monospace" data-slot="hex-net">${fmtZ(net)}</text>`;
      svg += `<text x="${cx}" y="${cy + 25}" text-anchor="middle" fill="#cbd5e1" font-size="8.5" font-weight="700" font-family="Inter,sans-serif">#1 ${esc(sp[top].label.length > 9 ? sp[top].short : sp[top].label)} ${fmtZ(vals[top])}</text>`;
      svg += `</svg>`;
      const trade = sumAbs >= 0.6 && Math.abs(net) < 0.35 * sumAbs
        ? `<span class="bts-tradeoff" title="Spokes move a lot in opposite directions, so the net barely moves">⚖ Trade-off · Σ|ΔΦ| ${sumAbs.toFixed(2)}σ</span>` : "";
      h.innerHTML = `<div class="bts-panel-h"><h4>What the bot’s brain sees</h4><span class="sub">${R6.sub}</span></div>${svg}
        <div class="bts-hex-unit" title="Each spoke is (World B − World A) divided by that spoke’s frozen CFV scale σ, so all six share one unit and the centre is their plain sum. Positive = the myth move is ahead.">B − A in σ units · centre = sum of the 6 spokes${R6.seed && R6.avg != null ? ` · avg of ${M.nPaired || "all"} paired seeds here: ${fmtZ(R6.avg)}` : ""}</div>
        <div class="bts-hex-foot"><span><span style="color:#34d399;font-weight:800">Green out</span> = myth move gains</span><span><span style="color:#f87171;font-weight:800">Red in</span> = myth move loses</span>${trade}</div>`;
    }

    // ---- curve
    // Layers share one x-axis (floors after the decision) and one unit (σ for Net/spokes, HP% for HP):
    //   primary  = this seed (single-seed key moments / floor_trace) when available, else the paired avg
    //   avg      = avg of all paired seeds (dashed), Net/spokes only, plus a dashed bridge to run end (∞)
    function seriesFor(metric) {
      const pop = M.steps || [];
      const popPts = (get) => pop.map((st) => ({ n: st.n, b: get(st) }));
      if (metric === "hp") {
        if (M.hpTrace) return { rel: false, dense: true, pts: M.hpTrace.map((p) => ({ n: p.n, a: p.a, b: p.b })), avg: null, who: "this seed" };
        return { rel: false, dense: true, pts: pop.map((st) => ({ n: st.n, a: st.A.hp, b: st.B.hp })), avg: null, who: `avg of ${M.nPaired || "all"} paired seeds` };
      }
      const get = metric === "net" ? (st) => st.net : (st) => st.dphi[metric];
      const avg = pop.length ? { pts: popPts(get), inf: M.popInf ? get(M.popInf) : null } : null;
      if (M.singleSeed) {
        const pts = M.frames.filter((f) => f.seedZ).map((f) => ({ n: f.n, a: 0, b: get(f.seedZ) }));
        return { rel: true, dense: false, pts, avg, who: "this seed" };
      }
      return { rel: true, dense: true, pts: avg ? avg.pts.map((p) => ({ n: p.n, a: 0, b: p.b })) : [], avg: null, avgInf: avg && avg.inf, who: `avg of ${M.nPaired || "all"} paired seeds` };
    }
    function valueAt(pts, n, key) {
      if (!pts.length) return null;
      if (n <= pts[0].n) return pts[0][key];
      for (let i = 1; i < pts.length; i++) {
        if (n <= pts[i].n) { const p = pts[i - 1], q = pts[i]; const t = (n - p.n) / ((q.n - p.n) || 1); return p[key] + t * (q[key] - p[key]); }
      }
      return pts[pts.length - 1][key];
    }
    function linePath(xs, ys) { return xs.map((x, i) => `${i ? "L" : "M"}${f1(x)},${f1(ys[i])}`).join(""); }
    function renderCurve() {
      const c = slot("curve"); if (!c) return;
      const metric = S.metric;
      const ser = seriesFor(metric);
      const unitS = ser.rel ? "σ" : "";
      const pills = [["net", "Net 6D Score (Σ ΔΦ, σ)", "#f8d181"], ["hp", "HP", "#f87171"], ...M.spokes.map((s) => [s.id, s.label, s.color])]
        .map(([k, l, col]) => `<button type="button" class="bts-pill ${metric === k ? "active" : ""}" data-act="metric" data-m="${esc(k)}"><span class="d" style="background:${col}"></span>${esc(l)}</button>`).join("");
      const okPts = ser.pts.length >= 2 && ser.pts.every((p) => p.a != null && p.b != null && isFinite(p.a) && isFinite(p.b));
      if (!okPts) { c.innerHTML = `<div class="bts-panel-h"><h4>Twin floor curve</h4></div><div class="bts-pills">${pills}</div><div class="bts-hand-empty">This metric isn’t recorded for this scenario.</div>`; return; }
      const W = 640, H = 256, x0 = 46, x1 = 492, y0 = 22, y1 = 204, dv = 516, ox = 540;
      const avgPts = ser.avg ? ser.avg.pts : [];
      const avgInf = ser.avg ? ser.avg.inf : null;
      const bridge = avgPts.length && avgInf != null && M.maxN > M.lastPopN + 1;
      const all = ser.pts.flatMap((p) => [p.a, p.b]).concat(avgPts.map((p) => p.b), bridge ? [avgInf] : []);
      let lo = Math.min(...all), hi = Math.max(...all);
      if (ser.rel) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
      if (hi - lo < 1e-6) { lo -= 0.5; hi += 0.5; }
      const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
      const X = (n) => x0 + (n / (M.maxN || 1)) * (x1 - x0);
      const Y = (v) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
      const xs = ser.pts.map((p) => X(p.n));
      const yA = ser.pts.map((p) => Y(p.a)), yB = ser.pts.map((p) => Y(p.b));
      let svg = `<svg class="bts-curve-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Twin floor curve">`;
      for (let k = 0; k <= 4; k++) {
        const v = lo + ((hi - lo) * k) / 4, y = Y(v);
        svg += `<line x1="${x0}" y1="${f1(y)}" x2="${x1}" y2="${f1(y)}" stroke="rgba(148,163,184,.10)"/><text x="${x0 - 6}" y="${f1(y + 3.5)}" text-anchor="end" fill="#66738b" font-size="10" font-family="JetBrains Mono,monospace">${ser.rel ? fmtS(v, Math.abs(hi - lo) >= 20 ? 0 : 1) : v.toFixed(0)}</text>`;
      }
      if (ser.rel && lo < 0 && hi > 0) svg += `<line x1="${x0}" y1="${f1(Y(0))}" x2="${x1}" y2="${f1(Y(0))}" stroke="rgba(52,211,153,.35)" stroke-dasharray="2 4"/>`;
      const tickStep = M.maxN > 30 ? 10 : 5;
      for (let n = 0; n <= M.maxN; n += tickStep) svg += `<text x="${f1(X(n))}" y="${y1 + 16}" text-anchor="middle" fill="#66738b" font-size="10" font-family="JetBrains Mono,monospace">+${n}</text>`;
      svg += `<text x="${(x0 + x1) / 2}" y="${H - 6}" text-anchor="middle" fill="#9aa7bd" font-size="10.5" font-family="Inter,sans-serif">floors after the decision${ser.rel ? " · World A = 0 · units: σ" : " · HP %"}</text>`;
      // avg-of-paired-seeds layer (dashed) + bridge to run end
      if (avgPts.length >= 2) {
        const ax = avgPts.map((p) => X(p.n)), ay = avgPts.map((p) => Y(p.b));
        svg += `<path d="${pathFwd(monoSegments(ax, ay))}" fill="none" stroke="#f8d181" stroke-width="1.6" stroke-dasharray="5 4" opacity=".85"/>`;
        if (bridge) {
          const lx = ax[ax.length - 1], ly = ay[ay.length - 1], ex = X(M.maxN), ey = Y(avgInf);
          svg += `<path d="M${f1(lx)},${f1(ly)}L${f1(ex)},${f1(ey)}" fill="none" stroke="#f8d181" stroke-width="1.2" stroke-dasharray="1.5 4" opacity=".7"/>`;
          svg += `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="3.5" fill="#0b0f1a" stroke="#f8d181" stroke-width="1.5"/><text x="${f1(ex - 4)}" y="${f1(ey - 7)}" text-anchor="end" fill="#f8d181" font-size="9.5" font-family="JetBrains Mono,monospace">avg ∞ ${fmtZ(avgInf)}</text>`;
        }
      }
      // primary layer: gap band + A/B lines (+ key-moment markers on sparse single-seed series)
      const pathA = ser.dense ? pathFwd(monoSegments(xs, yA)) : linePath(xs, yA);
      const segB = monoSegments(xs, yB);
      const pathB = ser.dense ? pathFwd(segB) : linePath(xs, yB);
      const revB = ser.dense ? pathRev(segB) : xs.slice().reverse().map((x, i, arr) => `L${f1(x)},${f1(yB[arr.length - 1 - i])}`).join("");
      svg += `<path d="${pathA}L${f1(xs[xs.length - 1])},${f1(yB[yB.length - 1])}${revB}Z" fill="rgba(248,113,113,.10)" stroke="none"/>`;
      svg += `<path d="${pathA}" fill="none" stroke="#34d399" stroke-width="2.8" stroke-linecap="round"/>`;
      svg += `<path d="${pathB}" fill="none" stroke="#f87171" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (!ser.dense) ser.pts.forEach((p, i) => { svg += `<circle cx="${f1(xs[i])}" cy="${f1(yB[i])}" r="3.4" fill="#f87171" stroke="#0b0f1a" stroke-width="1.2"/>`; });
      // frame markers on the axis
      M.frames.forEach((f, i) => { const x = X(f.n); svg += `<path d="M${f1(x)},${y1 + 1}l4,5l-4,5l-4,-5z" fill="${i === S.frameIdx ? "#f8d181" : "#64748b"}" data-act="frame" data-i="${i}" style="cursor:pointer"/>`; });
      // playhead
      const px = X(S.n);
      const onKey = M.frames.some((f) => f.n === S.n);
      const va = valueAt(ser.pts, S.n, "a"), vb = valueAt(ser.pts, S.n, "b");
      svg += `<line x1="${f1(px)}" y1="${y0 - 6}" x2="${f1(px)}" y2="${y1}" stroke="#f8d181" stroke-width="1.4" stroke-dasharray="3 3" data-slot="playhead" data-n="${S.n}"/>`;
      svg += `<circle cx="${f1(px)}" cy="${f1(Y(va))}" r="5.5" fill="#34d399" stroke="#0b0f1a" stroke-width="2"/><circle cx="${f1(px)}" cy="${f1(Y(vb))}" r="5.5" fill="#f87171" stroke="#0b0f1a" stroke-width="2"/>`;
      const gap = vb - va;
      const approx = !ser.dense && !onKey ? "≈ " : "";
      const lblX = px > (x0 + x1) / 2 ? px - 8 : px + 8, anc = px > (x0 + x1) / 2 ? "end" : "start";
      svg += `<text x="${f1(lblX)}" y="${y0 + 2}" text-anchor="${anc}" fill="${colorOf(gap)}" font-size="11" font-weight="800" font-family="JetBrains Mono,monospace">B − A ${approx}${ser.rel ? fmtZ(gap) : fmtS(gap, 1) + " HP%"}</text>`;
      const popHere = ser.rel && ser.avg ? popAt(S.n) : null;
      if (popHere) { const pv = metric === "net" ? popHere.net : popHere.dphi[metric]; svg += `<text x="${f1(lblX)}" y="${y0 + 15}" text-anchor="${anc}" fill="#f8d181" font-size="9.5" font-family="JetBrains Mono,monospace">avg ${fmtZ(pv)}</text>`; }
      // separated outcome column
      svg += `<line x1="${dv}" y1="${y0 - 8}" x2="${dv}" y2="${y1 + 8}" stroke="rgba(148,163,184,.35)" stroke-dasharray="4 4"/>`;
      svg += `<text x="${(ox + W) / 2 + 2}" y="${y0 - 6}" text-anchor="middle" fill="#9aa7bd" font-size="9" font-weight="800" letter-spacing=".08em" font-family="JetBrains Mono,monospace">RUN OUTCOME</text>`;
      const O = M.outcome;
      if (O && O.a != null && O.b != null) {
        const bw = 30, bh = (v) => (Math.max(0, Math.min(100, v)) / 100) * (y1 - y0 - 34);
        const ax2 = ox + 4, bx2 = ox + 4 + bw + 16;
        svg += `<rect x="${ax2}" y="${f1(y1 - bh(O.a))}" width="${bw}" height="${f1(bh(O.a))}" rx="4" fill="#34d399" opacity=".85"/><rect x="${bx2}" y="${f1(y1 - bh(O.b))}" width="${bw}" height="${f1(bh(O.b))}" rx="4" fill="#f87171" opacity=".85"/>`;
        svg += `<text x="${ax2 + bw / 2}" y="${f1(y1 - bh(O.a) - 5)}" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">${O.a.toFixed(1)}%</text>`;
        svg += `<text x="${bx2 + bw / 2}" y="${f1(y1 - bh(O.b) - 5)}" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">${O.b.toFixed(1)}%</text>`;
        svg += `<text x="${ax2 + bw / 2}" y="${y1 + 16}" text-anchor="middle" fill="#9aa7bd" font-size="10" font-family="JetBrains Mono,monospace">A</text><text x="${bx2 + bw / 2}" y="${y1 + 16}" text-anchor="middle" fill="#9aa7bd" font-size="10" font-family="JetBrains Mono,monospace">B</text>`;
        if (O.d != null) svg += `<text x="${(ox + W) / 2 + 2}" y="${H - 6}" text-anchor="middle" fill="${colorOf(O.d)}" font-size="11" font-weight="800" font-family="JetBrains Mono,monospace">${fmtS(O.d, 1)}pp WR</text>`;
      } else {
        svg += `<text x="${(ox + W) / 2}" y="${(y0 + y1) / 2}" text-anchor="middle" fill="#66738b" font-size="10">n/a</text>`;
      }
      svg += `<rect data-scrub="1" x="${x0}" y="${y0 - 8}" width="${x1 - x0}" height="${y1 - y0 + 8}" fill="transparent"/>`;
      svg += `</svg>`;
      // Curve shape is read off the dense paired-seed average (26 floors), never the 5 sparse key moments.
      const shapeSrc = ser.rel ? (ser.dense ? ser.pts.map((p) => p.b - p.a) : avgPts.map((p) => p.b)) : (ser.dense ? ser.pts.map((p) => p.b - p.a) : []);
      const shape = shapeSrc.length >= 4 ? classifyShape(shapeSrc) : null;
      const shapeWho = ser.rel && !ser.dense ? ` (avg of ${M.nPaired || "all"} seeds)` : "";
      const shapeHtml = shape ? `<span class="bts-shape ${shape.cls}" title="Computed from the gap’s level and its 2nd derivative (acceleration) across floors">${shape.ico} ${esc(shape.name)}${esc(shapeWho)} <span class="why">— ${esc(shape.why)}</span></span>` : "";
      const oSub = M.outcome && M.outcome.n ? `${M.outcome.n} paired seeds${M.outcome.p != null ? ` · McNemar p = ${M.outcome.p < 0.001 ? M.outcome.p.toExponential(1) : M.outcome.p.toFixed(3)}` : ""}` : "";
      const legend = `<span style="color:#34d399">●</span> A &nbsp;<span style="color:#f87171">●</span> B (${esc(ser.who)})${avgPts.length >= 2 ? ` &nbsp;<span style="color:#f8d181">┅</span> avg of ${M.nPaired || "all"} paired seeds` : ""}`;
      c.innerHTML = `<div class="bts-panel-h"><h4>Twin floor curve</h4><span class="sub">${legend}${oSub ? " · " + oSub : ""}</span></div>
        <div class="bts-pills" role="group" aria-label="Curve metric">${pills}</div>${svg}<div style="margin-top:4px">${shapeHtml}</div>`;
      const scrub = c.querySelector('[data-scrub="1"]');
      const svgEl = c.querySelector("svg");
      const toN = (evt) => {
        const ctm = svgEl.getScreenCTM(); if (!ctm) return null;
        const p = svgEl.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY;
        const lp = p.matrixTransform(ctm.inverse());
        return Math.max(0, Math.min(M.maxN, Math.round(((lp.x - x0) / (x1 - x0)) * M.maxN)));
      };
      let drag = false;
      scrub.addEventListener("pointerdown", (e) => { drag = true; try { scrub.setPointerCapture(e.pointerId); } catch (_) {} const n = toN(e); if (n != null) setN(n, true); });
      scrub.addEventListener("pointermove", (e) => { if (!drag) return; const n = toN(e); if (n != null && n !== S.n) setN(n, true); });
      scrub.addEventListener("pointerup", () => { drag = false; });
      scrub.addEventListener("pointercancel", () => { drag = false; });
    }

    function renderLive() { renderTrack(); renderBadge(); renderHex(); renderCurve(); }
    function renderAll() { renderLive(); renderTable(); }

    function setN(n, userAction) {
      if (userAction) stop();
      S.n = Math.max(0, Math.min(M.maxN, n));
      const fi = frameForN(S.n);
      const changed = fi !== S.frameIdx;
      S.frameIdx = fi;
      renderLive();
      if (changed) renderTable();
    }
    function goFrame(i) {
      stop();
      S.frameIdx = Math.max(0, Math.min(M.frames.length - 1, i));
      S.n = M.frames[S.frameIdx].n;
      renderAll();
    }
    function stop() { S.playing = false; if (S.timer) { clearInterval(S.timer); S.timer = null; } if (R.isConnected) renderBadge(); }
    function play() {
      if (S.n >= M.maxN) { S.n = 0; S.frameIdx = 0; renderAll(); }
      S.playing = true; S.dwell = 0; renderBadge();
      S.timer = setInterval(() => {
        if (!R.isConnected) { clearInterval(S.timer); S.timer = null; return; }
        if (S.dwell > 0) { S.dwell--; return; }
        if (S.n >= M.maxN) { stop(); return; }
        S.n++;
        const fi = frameForN(S.n);
        if (M.frames[fi] && M.frames[fi].n === S.n && fi !== S.frameIdx) { S.frameIdx = fi; S.dwell = 4; renderTable(); }
        renderLive();
      }, 380);
    }

    R.addEventListener("click", (e) => {
      const t = e.target.closest("[data-act]");
      if (!t || !R.contains(t)) {
        const sp = e.target.closest(".bts-spoke-lbl");
        if (sp) spokeTip(sp, e);
        return;
      }
      const act = t.getAttribute("data-act");
      if (act === "play") { S.playing ? stop() : play(); }
      else if (act === "prev") { const target = M.frames[S.frameIdx] && M.frames[S.frameIdx].n < S.n ? S.frameIdx : S.frameIdx - 1; goFrame(Math.max(0, target)); }
      else if (act === "next") goFrame(S.frameIdx + 1);
      else if (act === "frame") goFrame(Number(t.getAttribute("data-i")));
      else if (act === "metric") { S.metric = t.getAttribute("data-m"); renderCurve(); }
    });
    slider.addEventListener("input", () => setN(Number(slider.value), true));

    function spokeTip(g, e) {
      const id = g.getAttribute("data-spoke");
      const s = M.spokes.find((x) => x.id === id); if (!s) return;
      const st = hexReading().st;
      const v = st ? st.dphi[id] : 0;
      const r = g.getBoundingClientRect();
      const x = e && e.clientX ? e.clientX : r.right, y = e && e.clientY ? e.clientY : r.bottom;
      showTip(x, y, `<b style="color:${s.color}">${esc(s.label)}</b><br>${esc(s.plain)}<span class="m">Right now (+${S.n} floors): World B is <b style="color:${colorOf(v)}">${fmtZ(v)}</b> vs World A on this spoke (σ = frozen spoke scale ${s.scale}).</span>`);
    }
    R.addEventListener("mouseover", (e) => { const g = e.target.closest(".bts-spoke-lbl"); if (g) spokeTip(g, e); });
    R.addEventListener("mouseout", (e) => { const g = e.target.closest(".bts-spoke-lbl"); if (g && !g.contains(e.relatedTarget)) hideTip(); });
    R.addEventListener("focusin", (e) => { const g = e.target.closest(".bts-spoke-lbl"); if (g) spokeTip(g, null); });
    R.addEventListener("focusout", (e) => { if (e.target.closest(".bts-spoke-lbl")) hideTip(); });
    R.addEventListener("keydown", (e) => {
      const g = e.target.closest(".bts-spoke-lbl");
      if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); spokeTip(g, null); }
    });

    renderAll();
    return { model: M, destroy() { stop(); hideTip(); el.innerHTML = ""; }, goFrame, setN, el: R };
  }

  BTS.TwinReplay = { mount, buildModel, matchScenario, classifyShape, SPOKE_PLAIN, EXPLAINER };
})();
