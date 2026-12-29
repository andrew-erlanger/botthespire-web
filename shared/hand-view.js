/* =========================================================================
   BotTheSpire shared Hand-View (STS-style cards, HUD strip, intent strip)
   window.BTS.HandView — pure string renderers, no framework, no globals
   besides window.BTS. Paired with ./hand-view.css and ./twin-replay.js.
   ========================================================================= */
(function () {
  "use strict";
  const BTS = (window.BTS = window.BTS || {});

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => (typeof v === "number" && isFinite(v) ? v : null);

  let CATALOG = {};
  let catalogPromise = null;

  /** Load the compact card catalog (title -> {type,cost,desc}). Safe to call many times. */
  function loadCatalog(url) {
    if (catalogPromise) return catalogPromise;
    catalogPromise = fetch(url)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((j) => { CATALOG = j || {}; return CATALOG; });
    return catalogPromise;
  }

  const STATUS_NAMES = new Set(["Dazed", "Wound", "Burn", "Slimed", "Void", "Debris"]);

  function baseName(name) {
    return String(name || "").replace(/\s*\((?:-?\d+|X)E\)\s*$/i, "").replace(/\+\d*$/, "").trim();
  }

  function cardInfo(name) {
    const b = baseName(name);
    const hit = CATALOG[b] || CATALOG[name] || null;
    let type = hit && hit.type ? String(hit.type) : null;
    if (!type || type === "None" || type === "Quest") {
      if (STATUS_NAMES.has(b)) type = "Status";
      else if (/strike|slash|bash|punch|shot|stab|cut|smash|throw|claw/i.test(b)) type = "Attack";
      else type = "Skill";
    }
    return { type, cost: hit ? hit.cost : null, desc: hit ? hit.desc || "" : "" };
  }

  /** Accepts {name,cost,upgraded,bricked} or a string like "Zap (1E)" / "Ascender's Bane (-1E)". */
  function normalizeCard(c) {
    let name, cost = null, upgraded = false, bricked = false;
    if (typeof c === "string") {
      const m = c.match(/^(.*?)\s*\((-?\d+|X)E\)\s*$/i);
      name = m ? m[1].trim() : c.trim();
      if (m) cost = m[2].toUpperCase() === "X" ? "X" : Number(m[2]);
    } else if (c && typeof c === "object") {
      name = String(c.name || c.title || c.id || "?");
      cost = c.cost ?? null;
      upgraded = !!c.upgraded;
      bricked = !!(c.bricked || c.dead || c.unplayable);
    } else {
      name = "?";
    }
    if (/\+\d*$/.test(name)) upgraded = true;
    const info = cardInfo(name);
    if (cost == null) cost = info.cost;
    const t = info.type.toLowerCase();
    const unplayable = (typeof cost === "number" && cost < 0 && (t === "curse" || t === "status")) || ((t === "curse" || t === "status") && cost == null);
    return { name, base: baseName(name), cost, upgraded, bricked: bricked || unplayable, unplayable, type: info.type, desc: info.desc };
  }

  function costLabel(card) {
    if (card.unplayable) return "";
    if (card.cost === "X") return "X";
    if (typeof card.cost === "number") return card.cost < 0 ? "X" : String(card.cost);
    return "";
  }

  /** Mark each hand card PLAYED / DEAD DRAW / UNPLAYED using a multiset of played names. */
  function classifyHand(hand, played) {
    const cards = (hand || []).map(normalizeCard);
    if (!Array.isArray(played)) return cards.map((c) => ({ ...c, state: c.bricked ? "dead" : null }));
    const pool = played.map((p) => String(p));
    return cards.map((c) => {
      let idx = pool.findIndex((p) => p === c.name);
      if (idx < 0) idx = pool.findIndex((p) => baseName(p) === c.base);
      if (idx >= 0) { pool.splice(idx, 1); return { ...c, state: "played" }; }
      return { ...c, state: c.bricked ? "dead" : "unplayed" };
    });
  }

  function renderCard(c, i, n) {
    const mid = (n - 1) / 2;
    const off = i - mid;
    const rot = (off * (n > 6 ? 2.2 : 3.2)).toFixed(1);
    const lift = (Math.abs(off) * Math.abs(off) * (n > 6 ? 1.2 : 2.2)).toFixed(1);
    const t = String(c.type || "skill").toLowerCase();
    const cls = ["bts-card", t];
    if (c.state === "played") cls.push("played");
    if (c.state === "dead" || c.state === "unplayed") cls.push("dead");
    const stamp = c.state === "played" ? "PLAYED" : c.state === "dead" ? "DEAD DRAW" : c.state === "unplayed" ? "UNPLAYED" : "";
    const cost = costLabel(c);
    const nm = c.upgraded ? `${esc(c.base)}<span class="up">+</span>` : esc(c.name);
    const desc = c.desc ? esc(c.desc.length > 74 ? c.desc.slice(0, 72).trimEnd() + "…" : c.desc) : "";
    const aria = `${c.name}, ${c.type}${cost ? `, costs ${cost} energy` : ""}${stamp ? `, ${stamp.toLowerCase()}` : ""}`;
    return `<div class="${cls.join(" ")}" style="--rot:${rot}deg;--lift:${lift}px" tabindex="0" role="img" aria-label="${esc(aria)}" title="${esc(c.name + (c.desc ? " — " + c.desc : ""))}">
      ${cost ? `<span class="cost">${esc(cost)}</span>` : ""}
      <span class="ctype">${esc(c.type)}</span>
      <span class="cname">${nm}</span>
      <span class="cdesc">${desc}</span>
      ${stamp ? `<span class="state">${stamp}</span>` : ""}
    </div>`;
  }

  function renderHand(hand, played) {
    const cards = classifyHand(hand, played);
    if (!cards.length) return `<div class="bts-hand-empty">No hand recorded on this floor.</div>`;
    return `<div class="bts-hand ${cards.length > 6 ? "many" : ""}" style="--n:${cards.length}">${cards.map((c, i) => renderCard(c, i, cards.length)).join("")}</div>`;
  }

  function orbClass(name) {
    const s = String(name || "").toLowerCase();
    if (s.includes("lightning")) return ["lightning", "⚡"];
    if (s.includes("frost")) return ["frost", "❄"];
    if (s.includes("plasma")) return ["plasma", "✦"];
    if (s.includes("dark")) return ["dark", "●"];
    if (s.includes("glass")) return ["glass", "◇"];
    return ["empty", ""];
  }

  function renderOrbs(orbs) {
    if (!orbs || !orbs.length) return "";
    return `<span class="bts-orbs" title="Orbs: ${esc(orbs.join(", "))}">${orbs.map((o) => { const [k, g] = orbClass(o); return `<span class="bts-orb ${k}" aria-label="${esc(o)}">${g}</span>`; }).join("")}</span>`;
  }

  /** HUD strip: HP bar (red highlight for HP the twin still has), energy orb, block, deck, orbs. */
  function renderHud(side, twin, opts) {
    opts = opts || {};
    const hp = num(side.hp), mx = num(side.max_hp) || (hp != null ? Math.max(hp, 1) : null);
    let hpHtml = "";
    if (hp != null && mx) {
      const pct = Math.max(0, Math.min(100, (hp / mx) * 100));
      let lossHtml = "", leakTxt = "";
      const twinHp = twin ? num(twin.hp) : null;
      if (twinHp != null && twinHp > hp) {
        const tp = Math.max(0, Math.min(100, (twinHp / mx) * 100));
        lossHtml = `<span class="bts-hp-loss" style="left:${pct.toFixed(1)}%;width:${(tp - pct).toFixed(1)}%"></span>`;
        leakTxt = `<span class="leak">−${twinHp - hp} vs twin</span>`;
      }
      hpHtml = `<div class="bts-hp"><div class="bts-hp-top"><span class="v">❤ ${hp}/${mx}</span>${leakTxt}</div><div class="bts-hp-bar" role="img" aria-label="HP ${hp} of ${mx}"><span class="bts-hp-fill" style="width:${pct.toFixed(1)}%"></span>${lossHtml}</div></div>`;
    }
    const e = num(side.energy), em = num(side.max_energy) ?? e;
    const eHtml = e != null ? `<span class="bts-orb-e" title="Energy">${e}/${em}</span>` : "";
    const blk = num(side.block);
    const bHtml = blk != null ? `<span class="bts-chip block" title="Block at end of turn">🛡 ${blk}</span>` : "";
    const dk = num(side.deck);
    const dHtml = dk != null ? `<span class="bts-chip" title="Cards in master deck">🂠 ${dk}</span>` : "";
    const lost = num(side.hpLost), twinLost = twin ? num(twin.hpLost) : null;
    const lHtml = lost != null ? `<span class="bts-chip" style="${twinLost != null && lost > twinLost ? "color:#fca5a5;border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.10)" : ""}" title="HP lost over this whole fight">Fight −${lost} HP</span>` : "";
    const orbs = opts.showOrbs ? renderOrbs(side.orbs) : "";
    return `<div class="bts-hud">${hpHtml}${eHtml}${bHtml}${dHtml}${orbs}${lHtml}</div>`;
  }

  function parseEnemy(e) {
    if (e && typeof e === "object") return { name: e.name || e.id || "Enemy", hp: num(e.hp), max: num(e.max_hp ?? e.max) };
    const m = String(e || "").match(/^(.*?)\s*\((\d+)\s*\/\s*(\d+)\)\s*$/);
    return m ? { name: m[1], hp: Number(m[2]), max: Number(m[3]) } : { name: String(e || "Enemy"), hp: null, max: null };
  }

  const ROOM_ICON = { decision: "🎯", shop: "🛒", rest: "🔥", reward: "🃏", event: "❔", treasure: "💰", elite: "💀", boss: "👑", fight: "⚔️", map: "🗺" };

  function renderIntent(frame, side) {
    const kind = frame.kind;
    const enemies = (side && side.enemies) || frame.enemies || [];
    if (["fight", "elite", "boss"].includes(kind) && enemies.length) {
      const foes = enemies.map((en) => `<span class="foe">${esc(en.name)}${en.hp != null ? `<span class="hp">${en.hp}${en.max ? "/" + en.max : ""} HP</span>` : ""}</span>`).join('<span style="color:#475569">·</span>');
      const inc = num(side && side.incoming) ?? num(frame.incoming);
      return `<div class="bts-intent"><span class="room">${ROOM_ICON[kind] || "⚔️"} ${esc(frame.roomLabel)}${frame.turn != null ? ` · T${frame.turn}` : ""}</span>${foes}${inc != null ? `<span class="atk">${inc > 0 ? `Intends ${inc}` : "No attack"}</span>` : ""}</div>`;
    }
    const pick = side && side.choice;
    return `<div class="bts-intent choice"><span class="room">${ROOM_ICON[kind] || "🎯"} ${esc(frame.roomLabel)}</span>${pick ? `<span class="pick">${esc(pick)}</span>` : ""}</div>`;
  }

  BTS.HandView = { esc, num, loadCatalog, cardInfo, normalizeCard, classifyHand, renderCard, renderHand, renderHud, renderOrbs, renderIntent, parseEnemy, ROOM_ICON, baseName };
})();
