/* =========================================================================
   BotTheSpire shared Twin-Run Tabletop Replay (v3 compact, single screen)
   window.BTS.TwinReplay.mount(el, opts) — one-row rail (controls · 5-stop
   floor track · floor/seed pill) + side-by-side twin tabletop (HUD strip,
   enemy/decision strip, flat card row, 1-line caption) + bottom metrics row
   (6-spoke hexagon with a P(win)-weighted hub · twin floor curve with a
   Final-Boss bridge, Run Survival F1→49 tab and Run Outcome column).
   Depends on ./hand-view.js. Never touches browser history.

   Data adapter accepts BOTH cfv_data.json shapes:
     • v2 ("cfv-thick-v2-6spoke"): scenario.elite.steps[] {t, phi_a, phi_b, cfd, z}
       + scenario.turning_points[] (one real hand per key moment)
     • v3 additions (#203): scenario.timeline_frames[] (5 single-seed multi-floor frames
       with world_a/world_b.spokes + raw frame.delta_phi), trajectory[].net_6d_z.
   opts.deathCliff: one myth entry of shared/death-cliffs.json (tools/build_death_cliffs.py).

   UNIT-PURE RULE: per spoke z_i = ΔΦ_i / σ_i (frozen CFV spoke scale, positive-up, B − A).
   WEIGHTED 6D = Σ_i w_i · z_i with the SAE P(win)-variance weights below (Σ w = 1), so a
   cheap hallway spoke (Flow) can no longer outvote Survival + Cushion + Boss Readiness.
   Raw ΔΦ (mixed HP pts + pp) is NEVER summed.
   ========================================================================= */
(function () {
  "use strict";
  const BTS = (window.BTS = window.BTS || {});
  const HV = BTS.HandView;
  const esc = HV.esc, num = HV.num;

  /** Empirical SAE P(win) variance weights (sum = 1.00). */
  const SAE_WEIGHTS = { scaling: 0.24, defense: 0.16, survival: 0.18, cushion: 0.22, boss_readiness: 0.14, flow: 0.06 };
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
  const WEIGHT_NOTE = "Weighted 6D = Σ wᵢ · ΔΦᵢ/σᵢ. Each spoke votes by its share of explained P(win) variance in our SAE probe: Scaling .24 · Cushion .22 · Survival .18 · Defense .16 · Boss Readiness .14 · Flow .06. Flow is nearly free to gain in hallway fights, so it gets the smallest vote.";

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
  const isCombat = (k) => k === "fight" || k === "elite" || k === "boss";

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
      if (isCombat(kind)) { kind = "reward"; roomLabel = /REWARD/.test(wk) ? "Card Reward" : roomLabel; }
      else if (/CARD_REWARD/.test(wk) && kind === "event") roomLabel = "Event";
    }
    return {
      n, floor, interventionFloor: iv != null ? iv : (floor != null ? floor - n : null),
      act: num(f.act), turn: num(f.turn ?? wa.turn), seed: f.seed || null, frameId: f.frame_id || null,
      kind, roomLabel, rawDelta: f.delta_phi && typeof f.delta_phi === "object" ? f.delta_phi : null,
      enemies: (f.enemies || []).map(HV.parseEnemy), incoming: num(f.incoming_dmg ?? f.intent_dmg ?? f.incoming),
      outcomeA: outcomeOf(f.outcome_a, f.world_a_won), outcomeB: outcomeOf(f.outcome_b, f.world_b_won),
      label: f.label || f.title || null, caption: f.caption || null, summary: f.action_summary || null,
      A: normSide(f.world_a || f.a), B: normSide(f.world_b || f.b),
    };
  }

  function pct(v) { v = num(v); if (v == null) return null; return Math.abs(v) <= 1.0001 ? v * 100 : v; }

  /** Build a render model from a cfv scenario (any schema) + optional myth fallbacks. */
  function buildModel(opts) {
    const sc = opts.scenario || {};
    const root = opts.root || {};
    const W = Object.assign({}, SAE_WEIGHTS, root.spoke_weights || {}, opts.weights || {});
    const spokes = (Array.isArray(root.spokes) && root.spokes.length ? root.spokes : DEFAULT_SPOKES).map((s) => ({
      id: s.id, label: s.label || s.id, color: s.color || "#cbd5e1", scale: num(s.scale) || 1, w: num(W[s.id]) ?? 0,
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
    /** {dphi (σ per spoke), net (Σ w·z), eq (unweighted Σ z)} */
    const combine = (dphi) => {
      let net = 0, eq = 0;
      spokes.forEach((sp) => { net += sp.w * dphi[sp.id]; eq += dphi[sp.id]; });
      return { dphi, net, eq };
    };
    const mkStep = (st, n) => {
      const dphi = {};
      let ok = true;
      spokes.forEach((sp) => { const v = zOf(st, sp.id, sp); if (v == null) ok = false; dphi[sp.id] = v == null ? 0 : v; });
      const pa = st.phi_a || {}, pb = st.phi_b || {};
      return Object.assign(combine(dphi), { n, ok, A: { hp: num(st.hp_a ?? (st.hp && st.hp.a)) ?? num(pa.survival) }, B: { hp: num(st.hp_b ?? (st.hp && st.hp.b)) ?? num(pb.survival) } });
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
      spokes.forEach((sp) => {
        let r = A && B && num(A[sp.id]) != null && num(B[sp.id]) != null ? B[sp.id] - A[sp.id] : num(f.rawDelta && f.rawDelta[sp.id]);
        if (r == null) { have = false; r = 0; }
        dphi[sp.id] = r / sp.scale;
      });
      f.seedZ = have ? combine(dphi) : null;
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

    const show = sc.showcase || null;
    const forkFloor = num(show && show.fork_floor) ?? (frames.find((f) => f.n === 0 && f.floor != null) || {}).floor ?? null;

    // Death cliff (shared/death-cliffs.json): where the extra World-B deaths land + F1→F49 survival.
    const dc = opts.deathCliff && Array.isArray(opts.deathCliff.alive_by_floor) ? opts.deathCliff : null;
    const bossFrom = num(dc && dc.stage_bounds && dc.stage_bounds.final_boss_from) ?? 48;
    const endFloor = bossFrom + 1;
    // Shared x-axis for Net/HP/spokes: floors after the decision, stretched to reach this seed's final boss.
    const axisN = forkFloor != null ? Math.max(maxStepN, endFloor - forkFloor) : maxStepN;
    let bandN = forkFloor != null ? bossFrom - forkFloor : null;
    if (bandN == null || bandN <= lastPopN) bandN = Math.max(lastPopN + 1, Math.round(axisN * 0.9));

    // Single-seed HP% per floor (showcase.floor_trace) on the same "floors after the decision" axis.
    let hpTrace = null;
    if (singleSeed && show && Array.isArray(show.floor_trace) && forkFloor != null && (!show.seed || seeds.has(show.seed))) {
      const pts = show.floor_trace.map((r) => ({ n: num(r.floor) - forkFloor, a: num(r.a && r.a.hp_pct), b: num(r.b && r.b.hp_pct) }))
        .filter((p) => p.n != null && p.n >= 0 && p.n <= axisN && p.a != null && p.b != null).sort((x, y) => x.n - y.n);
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
      spokes, steps, popInf, lastPopN, frames, maxN: maxStepN, axisN, bandN, bossFrom, endFloor, forkFloor,
      outcome, maxAbs, seedMaxAbs, aMove, bMove, multiSeed, singleSeed, hpTrace, nPaired, dc,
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

  /** Find a myth's entry in death-cliffs.json by rank or scenario id. */
  function matchDeathCliff(dcRoot, rank, id) {
    const list = dcRoot && Array.isArray(dcRoot.myths) ? dcRoot.myths : [];
    return list.find((m) => (rank != null && m.myth_rank === rank) || (id && m.id === id)) || null;
  }

  // ---------------------------------------------------------------- helpers
  let TIP = null;
  function tipEl() {
    if (!TIP) {
      TIP = document.createElement("div"); TIP.className = "bts-tip"; TIP.setAttribute("role", "tooltip"); document.body.appendChild(TIP);
      document.addEventListener("pointerdown", (e) => { if (!e.target.closest || !e.target.closest("[data-tip]")) hideTip(); }, true);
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
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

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
  function linePath(xs, ys) { return xs.map((x, i) => `${i ? "L" : "M"}${f1(x)},${f1(ys[i])}`).join(""); }

  /** Plain-English curve shape from the B−A gap: uses |gap| level + 2nd difference (acceleration). */
  function classifyShape(gap) {
    const N = gap.length - 1;
    if (N < 3) return null;
    const sm = gap.map((_, i) => { const a = gap[Math.max(0, i - 1)], b = gap[i], c = gap[Math.min(N, i + 1)]; return (a + b + c) / 3; });
    const ab = sm.map(Math.abs);
    const m = Math.max(...ab);
    if (m < 0.02) return { cls: "fade", ico: "〰️", name: "Flat", why: "the two worlds never really separate" };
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

  // ---------------------------------------------------------------- compact cards / HUD
  function cardHtml(c) {
    const t = String(c.type || "skill").toLowerCase();
    const st = c.state === "played" ? "played" : (c.state === "dead" || c.state === "unplayed") ? "dead" : "";
    const stamp = c.state === "played" ? "PLAYED" : c.state === "dead" ? "DEAD DRAW" : c.state === "unplayed" ? "UNPLAYED" : "";
    const cost = c.unplayable ? "" : c.cost === "X" ? "X" : typeof c.cost === "number" ? (c.cost < 0 ? "X" : String(c.cost)) : "";
    const nm = c.upgraded ? `${esc(c.base)}<span class="up">+</span>` : esc(c.name);
    const aria = `${c.name}, ${c.type}${cost ? `, costs ${cost} energy` : ""}${stamp ? `, ${stamp.toLowerCase()}` : ""}`;
    const long = String(c.base || c.name).length + (c.upgraded ? 1 : 0) > 9 ? " long" : "";
    return `<div class="bts-cc ${esc(t)} ${st}${long}" tabindex="0" role="img" aria-label="${esc(aria)}" title="${esc(c.name + (c.desc ? " — " + c.desc : ""))}">
      ${cost ? `<span class="cost">${esc(cost)}</span>` : ""}<span class="nm">${nm}</span><span class="ty">${esc(c.type)}</span>
      <span class="ds">${esc(c.desc || "")}</span>${stamp ? `<span class="st">${stamp}</span>` : ""}</div>`;
  }
  function handHtml(side) {
    const cards = HV.classifyHand(side.hand, side.played);
    return `<div class="bts-row" style="--n:${cards.length}">${cards.map(cardHtml).join("")}</div>`;
  }
  function hudHtml(side, twin, which, label, oc, showOrbs) {
    const hp = num(side.hp), mx = num(side.max_hp) || (hp != null ? Math.max(hp, 1) : null);
    let hpHtml = "";
    if (hp != null && mx) {
      const p = Math.max(0, Math.min(100, (hp / mx) * 100));
      const th = twin ? num(twin.hp) : null;
      let loss = "", leak = "";
      if (th != null && th > hp) {
        const tp = Math.max(0, Math.min(100, (th / mx) * 100));
        loss = `<span class="loss" style="left:${p.toFixed(1)}%;width:${(tp - p).toFixed(1)}%"></span>`;
        leak = `<span class="leak">−${th - hp}</span>`;
      }
      hpHtml = `<span class="bts-hpb" role="img" aria-label="HP ${hp} of ${mx}" title="HP ${hp}/${mx}${leak ? ` — ${th - hp} less than the twin world` : ""}"><span class="fill" style="width:${p.toFixed(1)}%"></span>${loss}<span class="txt">❤ ${hp}/${mx}</span>${leak}</span>`;
    }
    const e = num(side.energy), em = num(side.max_energy) ?? e;
    const blk = num(side.block), dk = num(side.deck);
    const orbs = showOrbs && side.orbs && side.orbs.length
      ? `<span class="bts-orbs" title="Orbs: ${esc(side.orbs.join(", "))}">${side.orbs.map((o) => { const s = String(o).toLowerCase(); const k = /lightning/.test(s) ? "lightning" : /frost/.test(s) ? "frost" : /plasma/.test(s) ? "plasma" : /dark/.test(s) ? "dark" : /glass/.test(s) ? "glass" : "empty"; return `<i class="bts-od ${k}" aria-label="${esc(o)}"></i>`; }).join("")}</span>` : "";
    const ocHtml = oc ? `<span class="bts-oc ${/win/i.test(oc) ? "win" : "loss"}" title="How this world’s run ended">${esc(/win/i.test(oc) ? "WIN" : oc)}</span>` : "";
    return `<div class="bts-hud2">
      <span class="wl ${which}"><i class="dot"></i>${esc(label)}</span>${ocHtml}${hpHtml}
      ${e != null ? `<span class="chip en" title="Energy">⚡ ${e}/${em}</span>` : ""}${blk != null ? `<span class="chip bl" title="Block at end of turn">🛡 ${blk}</span>` : ""}${dk != null ? `<span class="chip dk" title="Cards in master deck">Deck ${dk}</span>` : ""}${orbs}
    </div>`;
  }
  function stripHtml(f, side, twin, move) {
    const enemies = (side && side.enemies) || f.enemies || [];
    const mv = `<span class="mv" title="${esc(move)}">${esc(move)}</span>`;
    if (isCombat(f.kind) && enemies.length) {
      const foe = enemies.map((en) => `${esc(en.name)}${en.hp != null ? ` <span class="h">${en.hp}${en.max ? "/" + en.max : ""}</span>` : ""}`).join(", ");
      const inc = num(side && side.incoming) ?? num(f.incoming);
      const lost = num(side.hpLost), tl = twin ? num(twin.hpLost) : null;
      return `<div class="bts-strip"><span class="ic">${HV.ROOM_ICON[f.kind] || "⚔️"}</span><span class="foe">vs ${foe}</span>${inc != null && inc > 0 ? `<span class="atk" title="Incoming attack this turn">⚔ ${inc}</span>` : ""}${lost != null ? `<span class="fl ${tl != null && lost > tl ? "bad" : ""}" title="HP lost over this whole fight">Fight −${lost} HP</span>` : ""}${mv}</div>`;
    }
    return `<div class="bts-strip choice"><span class="ic">${HV.ROOM_ICON[f.kind] || "🎯"}</span><span class="foe">${esc(f.roomLabel)}</span><span class="pick" title="${esc(side.choice || move)}">${esc(side.choice || move)}</span></div>`;
  }

  // ---------------------------------------------------------------- mount
  let UID = 0;
  const METRICS_FIXED = [["net", "Weighted 6D", "#f8d181"], ["surv", "Survival F1→49", "#fca5a5"], ["hp", "HP", "#f87171"]];
  function mount(el, opts) {
    if (!el) return null;
    const M = opts.model || buildModel(opts);
    const uid = `btr${++UID}`;
    const S = { n: 0, frameIdx: 0, metric: "net", playing: false, timer: null, dwell: 0 };
    const startIdx = Math.max(0, Math.min(M.frames.length - 1, num(opts.startFrame) ?? (M.frames.length > 1 ? 1 : 0)));
    S.frameIdx = startIdx; S.n = M.frames[startIdx] ? M.frames[startIdx].n : 0;
    const showOrbs = M.character === "DEFECT" || M.frames.some((f) => (f.A.orbs && f.A.orbs.length) || (f.B.orbs && f.B.orbs.length));

    el.innerHTML = `
      <div class="bts-tr twin-replay" id="${uid}" data-character="${esc(M.character)}" aria-label="${esc(opts.explainer || EXPLAINER)}">
        <div class="bts-rail">
          <div class="bts-rail-ctrls">
            <button type="button" class="bts-btn play" data-act="play" aria-label="Play or pause">▶ Play</button>
            <button type="button" class="bts-btn" data-act="prev" aria-label="Previous key moment">‹</button>
            <button type="button" class="bts-btn" data-act="next" aria-label="Next key moment">›</button>
          </div>
          <div class="bts-track" data-slot="track"></div>
          <span class="bts-floor-badge" data-slot="badge" aria-live="polite" data-tip="explainer"></span>
        </div>
        <div class="bts-twin" data-slot="table"></div>
        ${M.steps ? `<div class="bts-bottom"><div class="bts-panel bts-hex" data-slot="hex"></div><div class="bts-panel bts-curve" data-slot="curve"></div></div>` : ""}
      </div>`;
    const R = el.querySelector(`#${uid}`);
    const slot = (k) => R.querySelector(`[data-slot="${k}"]`);
    const playBtn = R.querySelector('[data-act="play"]');

    function frameForN(n) { let idx = 0; M.frames.forEach((f, i) => { if (f.n <= n) idx = i; }); return idx; }
    function stepAt(n) { if (!M.steps) return null; let best = M.steps[0]; M.steps.forEach((s) => { if (s.n <= n) best = s; }); return best; }
    /** Population (avg of paired seeds) at n, or null past the step horizon (avoid inventing values). */
    function popAt(n) { const st = stepAt(n); return st && n <= M.lastPopN ? st : null; }
    /** Hexagon source: the current key moment's own seed (σ), else the paired-seed average at +n. */
    function hexReading() {
      const f = M.frames[S.frameIdx];
      const pop = popAt(S.n);
      if (M.singleSeed && f && f.seedZ) {
        const where = f.floor != null ? `F${f.floor} ${f.roomLabel}` : f.roomLabel;
        return { seed: true, st: f.seedZ, avg: pop ? pop.net : null, sub: `this seed · ${esc(where)}` };
      }
      const st = pop || (S.n > M.lastPopN && M.popInf ? M.popInf : stepAt(S.n));
      const lbl = st === M.popInf ? "run end (∞)" : `+${S.n} floors`;
      return { seed: false, st, avg: null, sub: `avg of ${M.nPaired || "all"} seeds · ${lbl}` };
    }

    // ---- rail
    // Stop positions: proportional to floors-after-decision, pushed apart so labels never overlap.
    const STOP_POS = (() => {
      const n = M.frames.length, gap = Math.min(22, 92 / Math.max(1, n - 1));
      const pos = M.frames.map((f) => 4 + (M.maxN ? (f.n / M.maxN) * 92 : 0));
      for (let i = 1; i < n; i++) pos[i] = Math.max(pos[i], pos[i - 1] + gap);
      if (n && pos[n - 1] > 96) { pos[n - 1] = 96; for (let i = n - 2; i >= 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - gap); }
      return pos.map((p) => Math.max(4, Math.min(96, p)));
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
          return `<button type="button" class="${cls}" style="left:${STOP_POS[i].toFixed(1)}%" data-act="frame" data-i="${i}" aria-label="Jump to ${esc(lbl)}" title="${esc(f.label ? `${f.label} · ${lbl}` : lbl)}"><span class="dot">${HV.ROOM_ICON[f.kind] || "⚔️"}</span><span class="lbl">${esc(lbl)}</span></button>`;
        }).join("");
    }
    function renderBadge() {
      const f = M.frames[S.frameIdx];
      let fl;
      if (f && f.n === S.n && f.floor != null) fl = `Floor ${f.floor}`;
      else if (f && f.interventionFloor != null) fl = `Floor ${f.interventionFloor + S.n}`;
      else fl = "Floor ?";
      const rel = S.n === 0 ? "decision" : `+${S.n}`;
      const seed = f && f.seed ? f.seed : (M.frames.find((x) => x.seed) || {}).seed;
      slot("badge").innerHTML = `${fl}<span class="rel">(${rel})</span>${seed ? `<span class="sd">· Seed ${esc(String(seed).split("|")[0])}</span>` : ""}`;
      playBtn.textContent = S.playing ? "❚❚ Pause" : "▶ Play";
      R.querySelector('[data-act="prev"]').disabled = S.frameIdx <= 0 && S.n <= 0;
      R.querySelector('[data-act="next"]').disabled = S.frameIdx >= M.frames.length - 1;
    }

    // ---- tabletop
    function sideCaption(side, f) {
      if (side.caption) return esc(side.caption);
      if (!isCombat(f.kind) || !side.hand.length) return esc(side.choice || (f.summary && f.n === 0 ? f.summary : "") || "—");
      const cards = HV.classifyHand(side.hand, side.played);
      const parts = [];
      const pl = side.played || [];
      if (pl.length) parts.push(`Played ${pl.slice(0, 3).map(esc).join(" → ")}${pl.length > 3 ? ` +${pl.length - 3}` : ""}`);
      const stuck = cards.filter((c) => c.state === "dead" || c.state === "unplayed");
      if (stuck.length) parts.push(`${stuck.length} stuck`);
      else if (pl.length) parts.push("whole hand used");
      if (side.turns != null) parts.push(`${plural(side.turns, "turn")}`);
      return parts.join(" · ");
    }
    function worldHtml(f, side, twin, which) {
      const name = which === "a" ? M.aLabel : M.bLabel;
      const move = which === "a" ? M.aMove : M.bMove;
      const oc = which === "a" ? f.outcomeA : f.outcomeB;
      const body = side.hand.length ? handHtml(side)
        : `<div class="bts-row empty"><div class="bts-choice">${HV.ROOM_ICON[f.kind] || "🎯"} <b>${esc(side.choice || move)}</b><span>${esc(f.roomLabel)}${f.floor != null ? ` · Floor ${f.floor}` : ""}</span></div></div>`;
      const cap = sideCaption(side, f);
      return `<div class="bts-world ${which}">
        ${hudHtml(side, twin, which, name, oc, showOrbs)}
        ${stripHtml(f, side, twin, move)}
        ${body}
        <div class="bts-cap" title="${esc(String(cap).replace(/<[^>]+>/g, ""))}"><b>${which === "a" ? "A" : "B"}:</b> ${cap}</div>
      </div>`;
    }
    function renderTable() {
      const f = M.frames[S.frameIdx];
      if (!f) { slot("table").innerHTML = ""; return; }
      slot("table").innerHTML = worldHtml(f, f.A, f.B, "a") + worldHtml(f, f.B, f.A, "b");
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
      let top = 0; sp.forEach((s, i) => { if (Math.abs(s.w * vals[i]) > Math.abs(sp[top].w * vals[top])) top = i; });
      const cx = 210, cy = 134, r0 = 70, amp = 30;
      const ang = (i) => (-90 + i * 60) * Math.PI / 180;
      const pt = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
      const ring = (r) => sp.map((_, i) => pt(i, r).map(f1).join(",")).join(" ");
      const rv = vals.map((v) => r0 + Math.max(-1, Math.min(1, v / scaleMax)) * amp);
      const poly = rv.map((r, i) => pt(i, r).map(f1).join(",")).join(" ");
      const netCol = net > 0 && M.dc?.total_excess_deaths > 0 ? "#f8d181" : colorOf(net);
      let svg = `<svg viewBox="0 0 420 268" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Six-spoke readout, weighted 6D ${fmtZ(net)}">`;
      svg += `<polygon points="${ring(r0 + amp)}" fill="none" stroke="rgba(148,163,184,.14)"/>`;
      svg += `<polygon points="${ring(r0 - amp)}" fill="none" stroke="rgba(148,163,184,.10)"/>`;
      sp.forEach((_, i) => { const [x1, y1] = pt(i, r0 - amp); const [x2, y2] = pt(i, r0 + amp); svg += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="rgba(148,163,184,.12)"/>`; });
      svg += `<polygon points="${ring(r0)}" fill="none" stroke="rgba(232,168,73,.55)" stroke-dasharray="4 4"/>`;
      svg += `<polygon points="${poly}" fill="${net >= 0 ? "rgba(52,211,153,.10)" : "rgba(248,113,113,.10)"}" stroke="rgba(226,232,240,.55)" stroke-width="1.2"/>`;
      sp.forEach((s, i) => {
        const [bx, by] = pt(i, r0), [vx, vy] = pt(i, rv[i]);
        const c = colorOf(vals[i]);
        // Thicker spoke = heavier P(win) weight.
        svg += `<line x1="${f1(bx)}" y1="${f1(by)}" x2="${f1(vx)}" y2="${f1(vy)}" stroke="${c}" stroke-width="${(2.5 + s.w * 18).toFixed(1)}" stroke-linecap="round" opacity=".9"/>`;
        svg += `<circle cx="${f1(vx)}" cy="${f1(vy)}" r="4.5" fill="${c}" stroke="#0b0f1a" stroke-width="1.5"/>`;
      });
      sp.forEach((s, i) => {
        const [lx, ly] = pt(i, r0 + amp + 18);
        const anchor = Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end";
        const bw = Math.max(62, s.label.length * 7 + 22);
        const rx = anchor === "middle" ? lx - bw / 2 : anchor === "start" ? lx - 5 : lx - bw + 5;
        svg += `<g class="bts-spoke-lbl" data-tip="spoke" tabindex="0" role="button" data-spoke="${esc(s.id)}" aria-label="${esc(s.label)} (weight ${s.w.toFixed(2)}): ${esc(s.plain)}">
          <rect class="lbl-bg" x="${f1(rx)}" y="${f1(ly - 14)}" width="${f1(bw)}" height="29" rx="7" fill="rgba(11,15,26,.8)" stroke="rgba(148,163,184,.2)"/>
          <text x="${f1(lx)}" y="${f1(ly - 1.5)}" text-anchor="${anchor}" fill="${s.color}" font-size="11" font-weight="800" font-family="Inter,sans-serif">${esc(s.label)} ⓘ</text>
          <text x="${f1(lx)}" y="${f1(ly + 11)}" text-anchor="${anchor}" fill="${colorOf(vals[i])}" font-size="10.5" font-weight="700" font-family="JetBrains Mono,monospace">${fmtZ(vals[i])}</text>
        </g>`;
      });
      svg += `<g class="bts-hub" data-tip="hub" tabindex="0" role="button" aria-label="Weighted 6D: ${esc(WEIGHT_NOTE)}">`;
      svg += `<circle cx="${cx}" cy="${cy}" r="39" fill="#0b1020" stroke="${netCol}" stroke-opacity=".7" stroke-width="2"/>`;
      svg += `<text x="${cx}" y="${cy - 17}" text-anchor="middle" fill="#9aa7bd" font-size="7.4" font-weight="800" letter-spacing=".06em" font-family="JetBrains Mono,monospace">WEIGHTED 6D</text>`;
      svg += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="${netCol}" font-size="${Math.abs(net) >= 10 ? 15 : 17}" font-weight="900" font-family="JetBrains Mono,monospace" data-slot="hex-net">${fmtZ(net)}</text>`;
      svg += `<text x="${cx}" y="${cy + 18}" text-anchor="middle" fill="#9aa7bd" font-size="7.4" font-weight="700" font-family="JetBrains Mono,monospace">Σ w·ΔΦ ⓘ</text>`;
      svg += `<text x="${cx}" y="${cy + 28}" text-anchor="middle" fill="#cbd5e1" font-size="6.8" font-weight="700" font-family="Inter,sans-serif">driver: ${esc(sp[top].short)}</text></g>`;
      svg += `</svg>`;
      h.innerHTML = `<div class="bts-panel-h"><h4>What the bot’s brain sees</h4><span class="sub" title="B − A per spoke in σ units (frozen CFV spoke scale). Green out = myth move gains · red in = myth move loses.">${R6.sub} · B − A</span></div>${svg}`;
    }

    // ---- curve
    // Net / HP / spokes share one x-axis: floors after the decision (0 … axisN = this seed's final boss).
    //   primary = this seed (single-seed key moments / floor_trace) when available, else the paired avg
    //   avg     = avg of all paired seeds (dashed, +0…+25) + dashed bridge across the break to run end (∞)
    // Survival F1→49 uses absolute floors (death-cliffs.json alive_by_floor).
    function seriesFor(metric) {
      const pop = M.steps || [];
      if (metric === "hp") {
        if (M.hpTrace) return { rel: false, dense: true, pts: M.hpTrace.map((p) => ({ n: p.n, a: p.a, b: p.b })), avg: null, who: "this seed" };
        return { rel: false, dense: true, pts: pop.map((st) => ({ n: st.n, a: st.A.hp, b: st.B.hp })), avg: null, who: `avg of ${M.nPaired || "all"} seeds` };
      }
      const get = metric === "net" ? (st) => st.net : (st) => st.dphi[metric];
      const avg = pop.length ? { pts: pop.map((st) => ({ n: st.n, b: get(st) })), inf: M.popInf ? get(M.popInf) : null } : null;
      if (M.singleSeed) {
        const pts = M.frames.filter((f) => f.seedZ).map((f) => ({ n: f.n, a: 0, b: get(f.seedZ) }));
        return { rel: true, dense: false, pts, avg, who: "this seed" };
      }
      return { rel: true, dense: true, pts: avg ? avg.pts.map((p) => ({ n: p.n, a: 0, b: p.b })) : [], avg: avg ? { pts: [], inf: avg.inf } : null, avgPts: avg ? avg.pts : [], who: `avg of ${M.nPaired || "all"} seeds` };
    }
    function valueAt(pts, n, key) {
      if (!pts.length) return null;
      if (n <= pts[0].n) return pts[0][key];
      for (let i = 1; i < pts.length; i++) {
        if (n <= pts[i].n) { const p = pts[i - 1], q = pts[i]; const t = (n - p.n) / ((q.n - p.n) || 1); return p[key] + t * (q[key] - p[key]); }
      }
      return pts[pts.length - 1][key];
    }
    const narrow = R.clientWidth < 500;
    const CW = narrow ? 410 : 680, CH = 222, cx0 = 42, cx1 = CW - (narrow ? 125 : 152), cy0 = 20, cy1 = 190, cdv = cx1 + 25, cox = cdv + 3;
    // Piecewise x-axis: +0…+25 (paired-seed horizon) gets 72% of the width, the floors between the
    // horizon and this seed's final boss are compressed behind a dashed break, and the Final Boss
    // band (F48+ → run end ∞) gets the last 16%.
    const AXK = (() => {
      const p1 = M.lastPopN, p2 = M.bandN - 0.5, p3 = M.axisN || 1;
      if (!(p1 > 0 && p2 > p1 && p3 > p2)) return [[0, 0], [p3, 1]];
      return [[0, 0], [p1, 0.72], [p2, 0.84], [p3, 1]];
    })();
    function xOfN(n) {
      for (let i = 1; i < AXK.length; i++) {
        const [na, fa] = AXK[i - 1], [nb, fb] = AXK[i];
        if (n <= nb || i === AXK.length - 1) return cx0 + (fa + ((Math.min(n, nb) - na) / ((nb - na) || 1)) * (fb - fa)) * (cx1 - cx0);
      }
      return cx1;
    }
    function nOfX(x) {
      const f = (x - cx0) / (cx1 - cx0);
      for (let i = 1; i < AXK.length; i++) {
        const [na, fa] = AXK[i - 1], [nb, fb] = AXK[i];
        if (f <= fb || i === AXK.length - 1) return na + ((Math.min(f, fb) - fa) / ((fb - fa) || 1)) * (nb - na);
      }
      return AXK[AXK.length - 1][0];
    }
    function outcomeColumn(O, sub) {
      let s = `<line x1="${cdv}" y1="${cy0 - 8}" x2="${cdv}" y2="${cy1 + 8}" stroke="rgba(148,163,184,.35)" stroke-dasharray="4 4"/>`;
      s += `<text x="${(cox + CW) / 2}" y="${cy0 - 7}" text-anchor="middle" fill="#9aa7bd" font-size="9" font-weight="800" letter-spacing=".08em" font-family="JetBrains Mono,monospace">RUN OUTCOME</text>`;
      if (O && O.a != null && O.b != null) {
        const bw = narrow ? 24 : 30, bh = (v) => (Math.max(0, Math.min(100, v)) / 100) * (cy1 - cy0 - 30);
        const ax2 = cox + 10, bx2 = ax2 + bw + (narrow ? 18 : 22);
        s += `<rect x="${ax2}" y="${f1(cy1 - bh(O.a))}" width="${bw}" height="${f1(bh(O.a))}" rx="4" fill="#34d399" opacity=".85"/><rect x="${bx2}" y="${f1(cy1 - bh(O.b))}" width="${bw}" height="${f1(bh(O.b))}" rx="4" fill="#f87171" opacity=".85"/>`;
        s += `<text x="${ax2 + bw / 2}" y="${f1(cy1 - bh(O.a) - 5)}" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">${O.a.toFixed(1)}%</text>`;
        s += `<text x="${bx2 + bw / 2}" y="${f1(cy1 - bh(O.b) - 5)}" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">${O.b.toFixed(1)}%</text>`;
        s += `<text x="${ax2 + bw / 2}" y="${cy1 + 13}" text-anchor="middle" fill="#9aa7bd" font-size="10" font-family="JetBrains Mono,monospace">A</text><text x="${bx2 + bw / 2}" y="${cy1 + 13}" text-anchor="middle" fill="#9aa7bd" font-size="10" font-family="JetBrains Mono,monospace">B</text>`;
        if (O.d != null) s += `<text x="${(cox + CW) / 2}" y="${CH - 4}" text-anchor="middle" fill="${colorOf(O.d)}" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">${fmtS(O.d, 1)}pp WR</text>`;
        if (sub) s += `<text x="${(cox + CW) / 2}" y="${cy0 + 4}" text-anchor="middle" fill="#66738b" font-size="8.5" font-family="JetBrains Mono,monospace">${esc(sub)}</text>`;
      } else {
        s += `<text x="${(cox + CW) / 2}" y="${(cy0 + cy1) / 2}" text-anchor="middle" fill="#66738b" font-size="10">n/a</text>`;
      }
      return s;
    }
    function cliffPill() {
      const d = M.dc; if (!d) return "";
      const cls = d.trap_type === "final_boss" ? "boss" : d.trap_type === "early_bleed" ? "early" : "spread";
      return `<span class="bts-cliff ${cls}" data-tip="cliff" tabindex="0" role="button" aria-label="Where runs die: ${esc(d.badge)}">☠ <span class="where">Where runs die</span><b>${esc(d.badge)}</b>${d.low_n ? `<span class="lown">+${d.total_excess_deaths} net</span>` : ""}</span>`;
    }
    function cliffTip() {
      const d = M.dc; if (!d) return "";
      const L = d.stage_labels || {};
      const row = (k) => `${esc(L[k] || k)}: <b style="color:${d[k] > 0 ? "#fca5a5" : d[k] < 0 ? "#6ee7b7" : "#cbd5e1"}">${d[k] > 0 ? "+" : ""}${d[k]}</b>`;
      return `<b>Where the extra World B deaths happen</b><br>${["act1", "act2", "act3_pre", "final_boss"].map(row).join("<br>")}<span class="m">Net extra deaths (B − A) by death floor across ${d.n_triggered_pairs} paired seeds where the myth rule fired: ${d.total_excess_deaths > 0 ? "+" : ""}${d.total_excess_deaths} total.${d.low_n ? " Small count. Shares are capped at 0–100% because gains in one stage can offset losses elsewhere." : ""} Elite rerun WR ${d.wr_a_pct.toFixed(1)}% → ${d.wr_b_pct.toFixed(1)}%.</span>`;
    }

    function renderSurvival(c, pills, head) {
      const d = M.dc;
      if (!d) { c.innerHTML = `${head}<div class="bts-pills">${pills}</div><div class="bts-empty">Floor-by-floor survival isn’t recorded for this scenario.</div>`; return; }
      const rows = d.alive_by_floor;
      const F0 = 1, F1 = rows[rows.length - 1].floor;
      const X = (fl) => cx0 + ((fl - F0) / (F1 - F0)) * (cx1 - cx0);
      const mins = Math.min(...rows.map((r) => Math.min(r.alive_a_pct, r.alive_b_pct)));
      const lo = Math.max(0, Math.floor((mins - 4) / 10) * 10), hi = 100;
      const Y = (v) => cy1 - ((v - lo) / (hi - lo)) * (cy1 - cy0);
      const sb = d.stage_bounds || { act1_last: 17, act2_last: 34, final_boss_from: 48 };
      let svg = `<svg class="bts-curve-svg" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Run survival from floor 1 to floor ${F1}">`;
      // acts + double-boss band
      const bx = X(sb.final_boss_from - 0.5);
      svg += `<rect x="${f1(bx)}" y="${cy0 - 4}" width="${f1(cx1 + 6 - bx)}" height="${cy1 - cy0 + 4}" fill="rgba(248,113,113,.10)" stroke="rgba(248,113,113,.45)" stroke-dasharray="3 3"/>`;
      [[sb.act1_last + 0.5], [sb.act2_last + 0.5]].forEach(([fl]) => { svg += `<line x1="${f1(X(fl))}" y1="${cy0 - 4}" x2="${f1(X(fl))}" y2="${cy1}" stroke="rgba(148,163,184,.28)" stroke-dasharray="2 4"/>`; });
      const actMid = [[(F0 + sb.act1_last) / 2, "ACT 1"], [(sb.act1_last + sb.act2_last) / 2 + 0.5, "ACT 2"], [(sb.act2_last + sb.final_boss_from) / 2, "ACT 3"]];
      actMid.forEach(([fl, t]) => { svg += `<text x="${f1(X(fl))}" y="${cy1 - 5}" text-anchor="middle" fill="#66738b" font-size="9" font-weight="800" letter-spacing=".08em" font-family="JetBrains Mono,monospace">${t}</text>`; });
      svg += `<text x="${f1(cx1 + 6)}" y="${cy0 - 8}" text-anchor="end" fill="#fca5a5" font-size="8.5" font-weight="800" font-family="JetBrains Mono,monospace">DOUBLE BOSS F${sb.final_boss_from}–${F1} ↓</text>`;
      for (let k = 0; k <= 4; k++) {
        const v = lo + ((hi - lo) * k) / 4, y = Y(v);
        svg += `<line x1="${cx0}" y1="${f1(y)}" x2="${cx1}" y2="${f1(y)}" stroke="rgba(148,163,184,.08)"/><text x="${cx0 - 6}" y="${f1(y + 3.5)}" text-anchor="end" fill="#66738b" font-size="10" font-family="JetBrains Mono,monospace">${v.toFixed(0)}%</text>`;
      }
      (narrow ? [1, 17, 34, F1] : [1, 10, 17, 25, 34, 40, F1]).forEach((fl) => { svg += `<text x="${f1(X(fl))}" y="${cy1 + 13}" text-anchor="middle" fill="#66738b" font-size="10" font-family="JetBrains Mono,monospace">F${fl}</text>`; });
      svg += `<text x="${(cx0 + cx1) / 2}" y="${CH - 4}" text-anchor="middle" fill="#9aa7bd" font-size="10" font-family="Inter,sans-serif">% of ${d.n_triggered_pairs} paired runs still alive after each floor</text>`;
      const xs = rows.map((r) => X(r.floor)), yA = rows.map((r) => Y(r.alive_a_pct)), yB = rows.map((r) => Y(r.alive_b_pct));
      const sA = monoSegments(xs, yA), sB = monoSegments(xs, yB);
      svg += `<path d="${pathFwd(sA)}L${f1(xs[xs.length - 1])},${f1(yB[yB.length - 1])}${pathRev(sB)}Z" fill="rgba(248,113,113,.14)"/>`;
      svg += `<path d="${pathFwd(sA)}" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round"/><path d="${pathFwd(sB)}" fill="none" stroke="#f87171" stroke-width="2.6" stroke-linecap="round"/>`;
      const last = rows[rows.length - 1];
      svg += `<text x="${f1(xs[xs.length - 1] + 5)}" y="${f1(Math.min(yA[yA.length - 1] + 3, yB[yB.length - 1] - 9))}" fill="#6ee7b7" font-size="10" font-weight="800" font-family="JetBrains Mono,monospace">${last.alive_a_pct.toFixed(0)}%</text>`;
      svg += `<text x="${f1(xs[xs.length - 1] + 5)}" y="${f1(yB[yB.length - 1] + 3)}" fill="#fca5a5" font-size="10" font-weight="800" font-family="JetBrains Mono,monospace">${last.alive_b_pct.toFixed(0)}%</text>`;
      // decision floor + playhead (this seed), synced with the floor track
      if (M.forkFloor != null) {
        const fx = X(Math.max(F0, Math.min(F1, M.forkFloor)));
        svg += `<path d="M${f1(fx)},${cy1 + 1}l4,5l-4,5l-4,-5z" fill="#f8d181"><title>Decision floor F${M.forkFloor} (this seed)</title></path>`;
        const pf = Math.max(F0, Math.min(F1, M.forkFloor + S.n));
        const px = X(pf), r = rows[Math.max(0, Math.min(rows.length - 1, Math.round(pf) - F0))];
        svg += `<line x1="${f1(px)}" y1="${cy0 - 6}" x2="${f1(px)}" y2="${cy1}" stroke="#f8d181" stroke-width="1.3" stroke-dasharray="3 3" data-slot="playhead" data-n="${S.n}"/>`;
        svg += `<circle cx="${f1(px)}" cy="${f1(Y(r.alive_a_pct))}" r="4.5" fill="#34d399" stroke="#0b0f1a" stroke-width="2"/><circle cx="${f1(px)}" cy="${f1(Y(r.alive_b_pct))}" r="4.5" fill="#f87171" stroke="#0b0f1a" stroke-width="2"/>`;
        const right = px > (cx0 + cx1) * 0.55;
        svg += `<text x="${f1(right ? px - 7 : px + 7)}" y="${f1(cy0 + (cy1 - cy0) * 0.62)}" text-anchor="${right ? "end" : "start"}" fill="${colorOf(r.delta_pp)}" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">F${r.floor} alive A ${r.alive_a_pct.toFixed(0)}% · B ${r.alive_b_pct.toFixed(0)}%</text>`;
      }
      svg += outcomeColumn({ a: d.wr_a_pct, b: d.wr_b_pct, d: d.wr_b_pct - d.wr_a_pct }, `rerun n=${d.n_triggered_pairs}`);
      svg += `</svg>`;
      c.innerHTML = `${head}<div class="bts-pills" role="group" aria-label="Curve metric">${pills}</div><div class="bts-cv">${svg}</div><span class="bts-legend"><i class="a"></i>World A <i class="b"></i>World B · Elite rerun, ${d.n_triggered_pairs} paired seeds</span>`;
    }

    function renderCurve() {
      const c = slot("curve"); if (!c) return;
      const metric = S.metric;
      const allPills = METRICS_FIXED.concat(M.spokes.map((s) => [s.id, s.id === "boss_readiness" ? "Boss" : s.label, s.color]));
      const pills = allPills.map(([k, l, col]) => `<button type="button" class="bts-pill ${metric === k ? "active" : ""}" data-act="metric" data-m="${esc(k)}" aria-pressed="${metric === k}"><span class="d" style="background:${col}"></span>${esc(l)}</button>`).join("");
      const titleTxt = metric === "surv" ? "Run survival" : "Twin floor curve";
      const ser = metric === "surv" ? null : seriesFor(metric);
      // Curve shape is read off the dense paired-seed average (26 floors), never the 5 sparse key moments.
      let shapeHtml = "";
      if (ser) {
        const avgDense = ser.avgPts || (ser.avg ? ser.avg.pts : []);
        const shapeSrc = ser.rel ? (ser.dense ? ser.pts.map((p) => p.b - p.a) : avgDense.map((p) => p.b)) : (ser.dense ? ser.pts.map((p) => p.b - p.a) : []);
        const shape = shapeSrc.length >= 4 ? classifyShape(shapeSrc) : null;
        if (shape) shapeHtml = `<span class="bts-shape ${shape.cls}" title="${esc(`${shape.name}: ${shape.why}. Read off the gap’s level and 2nd derivative across +0…+${M.lastPopN} floors (avg of ${M.nPaired || "all"} seeds).`)}">${shape.ico} ${esc(shape.name)} · +0–25</span>`;
      }
      const head = `<div class="bts-panel-h"><h4>${titleTxt}</h4><span class="bts-badges">${cliffPill()}${shapeHtml}</span></div>`;
      if (metric === "surv") { renderSurvival(c, pills, head); bindScrub(c, "surv"); return; }
      const okPts = ser.pts.length >= 2 && ser.pts.every((p) => p.a != null && p.b != null && isFinite(p.a) && isFinite(p.b));
      if (!okPts) { c.innerHTML = `${head}<div class="bts-pills">${pills}</div><div class="bts-empty">This metric isn’t recorded for this scenario.</div>`; return; }
      const AX = M.axisN || 1;
      const avgPts = ser.avg ? ser.avg.pts : [];
      const avgDense = ser.avgPts || avgPts;
      const avgInf = ser.avg ? ser.avg.inf : null;
      const bridge = ser.rel && avgDense.length && avgInf != null && AX > M.lastPopN + 1;
      const all = ser.pts.flatMap((p) => [p.a, p.b]).concat(avgPts.map((p) => p.b), bridge ? [avgInf] : []);
      let lo = Math.min(...all), hi = Math.max(...all);
      if (ser.rel) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
      if (hi - lo < 1e-6) { lo -= 0.5; hi += 0.5; }
      const pad = (hi - lo) * 0.14; lo -= pad; hi += pad;
      const X = xOfN;
      const Y = (v) => cy1 - ((v - lo) / (hi - lo)) * (cy1 - cy0);
      const xs = ser.pts.map((p) => X(p.n));
      const yA = ser.pts.map((p) => Y(p.a)), yB = ser.pts.map((p) => Y(p.b));
      let svg = `<svg class="bts-curve-svg" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Twin floor curve">`;
      // Final-boss band (this seed's F48+), with a subtle dashed break before it
      const bx = X(Math.min(M.bandN, AX) - 0.5);
      svg += `<rect x="${f1(bx)}" y="${cy0 - 4}" width="${f1(cx1 + 6 - bx)}" height="${cy1 - cy0 + 4}" fill="rgba(248,113,113,.08)" stroke="rgba(248,113,113,.4)" stroke-dasharray="3 3" data-band="final-boss"/>`;
      svg += `<text x="${f1(cx1 + 6)}" y="${cy0 - 8}" text-anchor="end" fill="#fca5a5" font-size="8.5" font-weight="800" font-family="JetBrains Mono,monospace">FINAL BOSS F${M.bossFrom}+ ↓</text>`;
      for (let k = 0; k <= 4; k++) {
        const v = lo + ((hi - lo) * k) / 4, y = Y(v);
        svg += `<line x1="${cx0}" y1="${f1(y)}" x2="${cx1}" y2="${f1(y)}" stroke="rgba(148,163,184,.08)"/><text x="${cx0 - 6}" y="${f1(y + 3.5)}" text-anchor="end" fill="#66738b" font-size="10" font-family="JetBrains Mono,monospace">${ser.rel ? fmtS(v, Math.abs(hi - lo) >= 20 ? 0 : Math.abs(hi - lo) >= 2 ? 1 : 2) : v.toFixed(0)}</text>`;
      }
      if (ser.rel && lo < 0 && hi > 0) svg += `<line x1="${cx0}" y1="${f1(Y(0))}" x2="${cx1}" y2="${f1(Y(0))}" stroke="rgba(52,211,153,.35)" stroke-dasharray="2 4"/>`;
      for (let n = 0; n <= Math.min(M.lastPopN, AX); n += 5) svg += `<text x="${f1(X(n))}" y="${cy1 + 13}" text-anchor="middle" fill="#66738b" font-size="10" font-family="JetBrains Mono,monospace">+${n}</text>`;
      svg += `<text x="${f1((bx + cx1) / 2 + 3)}" y="${cy1 + 13}" text-anchor="middle" fill="#fca5a5" font-size="10" font-family="JetBrains Mono,monospace">∞</text>`;
      if (AXK.length > 2) {
        // dashed axis break: the floors between the +25 avg horizon and the final-boss band are compressed
        const gx0 = X(M.lastPopN) + 4, gx1 = bx - 4, gx = (gx0 + gx1) / 2;
        svg += `<rect x="${f1(gx0)}" y="${cy0 - 4}" width="${f1(Math.max(0, gx1 - gx0))}" height="${cy1 - cy0 + 4}" fill="rgba(148,163,184,.035)"/>`;
        svg += `<line x1="${f1(gx0)}" y1="${cy0 - 4}" x2="${f1(gx0)}" y2="${cy1}" stroke="rgba(148,163,184,.25)" stroke-dasharray="2 4"/>`;
        svg += `<path d="M${f1(gx - 5)},${cy1 + 4}l4,-8M${f1(gx + 1)},${cy1 + 4}l4,-8" stroke="#8b97ad" stroke-width="1.2"/>`;
        svg += `<rect x="${f1(gx0)}" y="${cy1}" width="${f1(Math.max(0, gx1 - gx0))}" height="16" fill="transparent"><title>Axis break: floors +${M.lastPopN + 1}…+${Math.round(M.bandN - 1)} are compressed (the paired-seed average stops at +${M.lastPopN})</title></rect>`;
      }
      svg += `<text x="${(cx0 + cx1) / 2}" y="${CH - 4}" text-anchor="middle" fill="#9aa7bd" font-size="10" font-family="Inter,sans-serif">floors after the decision${ser.rel ? (metric === "net" ? " · World A = 0 · Σ w·ΔΦ in σ" : " · World A = 0 · σ") : " · HP %"}</text>`;
      // avg-of-paired-seeds layer (dashed) + dashed bridge to the run-end (∞) point inside the final-boss band
      if (avgPts.length >= 2) {
        const ax = avgPts.map((p) => X(p.n)), ay = avgPts.map((p) => Y(p.b));
        svg += `<path d="${pathFwd(monoSegments(ax, ay))}" fill="none" stroke="#f8d181" stroke-width="1.6" stroke-dasharray="5 4" opacity=".85"/>`;
      }
      if (bridge) {
        const lp = avgDense[avgDense.length - 1];
        const endColor = avgInf > 0 && M.dc?.total_excess_deaths > 0 ? "#f8d181" : colorOf(avgInf);
        const lx = X(lp.n), ly = Y(lp.b), ex = X(AX), ey = Y(avgInf);
        svg += `<path d="M${f1(lx)},${f1(ly)}L${f1(ex)},${f1(ey)}" fill="none" stroke="#f8d181" stroke-width="1.3" stroke-dasharray="2 4" opacity=".8"/>`;
        svg += `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="4.5" fill="#0b0f1a" stroke="${endColor}" stroke-width="2" data-slot="run-end" data-v="${avgInf.toFixed(4)}"/>`;
        svg += `<text x="${f1(ex - 7)}" y="${f1(ey + (ey > cy1 - 18 ? -8 : 14))}" text-anchor="end" fill="${endColor}" font-size="10" font-weight="800" font-family="JetBrains Mono,monospace">run end ${fmtZ(avgInf)}</text>`;
      }
      // primary layer: gap band + A/B lines (+ key-moment markers on sparse single-seed series)
      const pathA = ser.dense ? pathFwd(monoSegments(xs, yA)) : linePath(xs, yA);
      const segB = monoSegments(xs, yB);
      const pathB = ser.dense ? pathFwd(segB) : linePath(xs, yB);
      const revB = ser.dense ? pathRev(segB) : xs.slice().reverse().map((x, i, arr) => `L${f1(x)},${f1(yB[arr.length - 1 - i])}`).join("");
      svg += `<path d="${pathA}L${f1(xs[xs.length - 1])},${f1(yB[yB.length - 1])}${revB}Z" fill="rgba(248,113,113,.10)" stroke="none"/>`;
      svg += `<path d="${pathA}" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round"/>`;
      svg += `<path d="${pathB}" fill="none" stroke="#f87171" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (!ser.dense) ser.pts.forEach((p, i) => { svg += `<circle cx="${f1(xs[i])}" cy="${f1(yB[i])}" r="3.4" fill="#f87171" stroke="#0b0f1a" stroke-width="1.2"/>`; });
      M.frames.forEach((f, i) => { const x = X(f.n); svg += `<path d="M${f1(x)},${cy1 + 1}l4,5l-4,5l-4,-5z" fill="${i === S.frameIdx ? "#f8d181" : "#64748b"}" data-act="frame" data-i="${i}" style="cursor:pointer"/>`; });
      // playhead
      const px = X(S.n);
      const onKey = M.frames.some((f) => f.n === S.n);
      const va = valueAt(ser.pts, S.n, "a"), vb = valueAt(ser.pts, S.n, "b");
      svg += `<line x1="${f1(px)}" y1="${cy0 - 6}" x2="${f1(px)}" y2="${cy1}" stroke="#f8d181" stroke-width="1.3" stroke-dasharray="3 3" data-slot="playhead" data-n="${S.n}"/>`;
      svg += `<circle cx="${f1(px)}" cy="${f1(Y(va))}" r="4.5" fill="#34d399" stroke="#0b0f1a" stroke-width="2"/><circle cx="${f1(px)}" cy="${f1(Y(vb))}" r="4.5" fill="#f87171" stroke="#0b0f1a" stroke-width="2"/>`;
      const gap = vb - va;
      const approx = !ser.dense && !onKey ? "≈ " : "";
      const right = px > (cx0 + cx1) * 0.5;
      const lblX = right ? cx0 + 6 : cx1 - 6, anc = right ? "start" : "end";
      svg += `<text x="${f1(lblX)}" y="${cy0 + 30}" text-anchor="${anc}" fill="${metric === "net" && gap > 0 && M.dc?.total_excess_deaths > 0 ? "#f8d181" : colorOf(gap)}" font-size="10.5" font-weight="800" font-family="JetBrains Mono,monospace">B − A ${approx}${ser.rel ? fmtZ(gap) : fmtS(gap, 1) + " HP%"}</text>`;
      const popHere = ser.rel && ser.avg && avgPts.length ? popAt(S.n) : null;
      if (popHere) { const pv = metric === "net" ? popHere.net : popHere.dphi[metric]; svg += `<text x="${f1(lblX)}" y="${cy0 + 42}" text-anchor="${anc}" fill="#f8d181" font-size="9.5" font-family="JetBrains Mono,monospace">avg ${fmtZ(pv)}</text>`; }
      svg += outcomeColumn(M.outcome, M.outcome && M.outcome.p != null ? `p=${M.outcome.p < 0.001 ? M.outcome.p.toExponential(0) : M.outcome.p.toFixed(2)}` : "");
      svg += `<rect data-scrub="1" x="${cx0}" y="${cy0 - 8}" width="${cx1 - cx0}" height="${cy1 - cy0 + 8}" fill="transparent"/>`;
      svg += `</svg>`;
      const legend = `<span class="bts-legend"><i class="a"></i>A <i class="b"></i>B (${esc(ser.who)})${avgPts.length >= 2 ? ` <i class="g"></i>avg of ${M.nPaired || "all"} seeds` : ""}</span>`;
      c.innerHTML = `${head}<div class="bts-pills" role="group" aria-label="Curve metric">${pills}</div><div class="bts-cv">${svg}</div>${legend}`;
      bindScrub(c, "n");
    }
    function bindScrub(c, mode) {
      const svgEl = c.querySelector("svg.bts-curve-svg");
      const scrub = c.querySelector('[data-scrub="1"]') || svgEl;
      if (!svgEl || !scrub) return;
      const toN = (evt) => {
        const ctm = svgEl.getScreenCTM(); if (!ctm) return null;
        const p = svgEl.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY;
        const lp = p.matrixTransform(ctm.inverse());
        if (lp.x < cx0 - 4 || lp.x > cx1 + 4) return null;
        const t = (lp.x - cx0) / (cx1 - cx0);
        if (mode === "surv") {
          if (M.forkFloor == null || !M.dc) return null;
          const F1 = M.dc.alive_by_floor[M.dc.alive_by_floor.length - 1].floor;
          return Math.max(0, Math.min(M.maxN, Math.round(1 + t * (F1 - 1)) - M.forkFloor));
        }
        return Math.max(0, Math.min(M.maxN, Math.round(nOfX(lp.x))));
      };
      let drag = false;
      scrub.addEventListener("pointerdown", (e) => { const n = toN(e); if (n == null) return; drag = true; try { scrub.setPointerCapture(e.pointerId); } catch (_) {} setN(n, true); });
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
      if (!t || !R.contains(t)) { const g = e.target.closest("[data-tip]"); if (g) tipFor(g, e); return; }
      const act = t.getAttribute("data-act");
      if (act === "play") { S.playing ? stop() : play(); }
      else if (act === "prev") { const target = M.frames[S.frameIdx] && M.frames[S.frameIdx].n < S.n ? S.frameIdx : S.frameIdx - 1; goFrame(Math.max(0, target)); }
      else if (act === "next") goFrame(S.frameIdx + 1);
      else if (act === "frame") goFrame(Number(t.getAttribute("data-i")));
      else if (act === "metric") { S.metric = t.getAttribute("data-m"); renderCurve(); }
    });

    function tipFor(g, e) {
      const kind = g.getAttribute("data-tip");
      const r = g.getBoundingClientRect();
      const x = e && e.clientX ? e.clientX : r.right, y = e && e.clientY ? e.clientY : r.bottom;
      const st = hexReading().st;
      if (kind === "spoke") {
        const id = g.getAttribute("data-spoke");
        const s = M.spokes.find((q) => q.id === id); if (!s) return;
        const v = st ? st.dphi[id] : 0;
        showTip(x, y, `<b style="color:${s.color}">${esc(s.label)}</b> · P(win) weight <b>${s.w.toFixed(2)}</b><br>${esc(s.plain)}<span class="m">Right now (+${S.n} floors): World B is <b style="color:${colorOf(v)}">${fmtZ(v)}</b> vs World A on this spoke → contributes <b style="color:${colorOf(v)}">${fmtS(s.w * v, 3)}σ</b> to the weighted 6D (σ = frozen spoke scale ${s.scale}).</span>`);
      } else if (kind === "hub") {
        showTip(x, y, `<b>Weighted 6D · Σ w·ΔΦ</b><br>${esc(WEIGHT_NOTE)}<span class="m">Amber means a positive score despite more deaths in B. Weighted <b style="color:${colorOf(st.net)}">${fmtZ(st.net)}</b> · unweighted Σ ΔΦ ${fmtZ(st.eq)}.</span>`);
      } else if (kind === "cliff") {
        showTip(x, y, cliffTip());
      } else if (kind === "explainer") {
        showTip(x, y, `${esc(opts.explainer || EXPLAINER)}<span class="m">Same seed, same floor in both worlds — only the decision differs.</span>`);
      }
    }
    R.addEventListener("mouseover", (e) => { const g = e.target.closest("[data-tip]"); if (g && R.contains(g)) tipFor(g, e); });
    R.addEventListener("mouseout", (e) => { const g = e.target.closest("[data-tip]"); if (g && !g.contains(e.relatedTarget)) hideTip(); });
    R.addEventListener("focusin", (e) => { const g = e.target.closest("[data-tip]"); if (g) tipFor(g, null); });
    R.addEventListener("focusout", (e) => { if (e.target.closest("[data-tip]")) hideTip(); });
    R.addEventListener("keydown", (e) => {
      const g = e.target.closest("[data-tip]");
      if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tipFor(g, null); }
    });

    renderAll();
    return { model: M, destroy() { stop(); hideTip(); el.innerHTML = ""; }, goFrame, setN, el: R };
  }

  BTS.TwinReplay = { mount, buildModel, matchScenario, matchDeathCliff, classifyShape, SPOKE_PLAIN, SAE_WEIGHTS, WEIGHT_NOTE, EXPLAINER };
})();
