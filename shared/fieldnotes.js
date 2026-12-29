(() => {
  const {normalizeCard,renderCard,esc} = BTS.HandView;
  function inventory({seed,deck,floor}) {
    const size = Object.values(deck).reduce((a,b)=>a+b,0);
    return `<details><summary>${size} cards · Floor ${floor} · Decklist</summary>
      ${floor===49?'<code>'+seed+'</code>':''}<ul>${Object.entries(deck).map(([card,n])=>`<li><span>×${n}</span>${esc(card)}</li>`).join('')}</ul></details>`;
  }
  function stack(r) {
    const [n,plus] = r.copies;
    const cards = Array.from({length:n},(_,i)=>renderCard(normalizeCard({name:r.focus,upgraded:i>=n-plus}),i,n));
    return `<article class="build"><div class="fan">${cards.join('')}<b>×${n}</b></div>
      <h3>${r.focus}${plus===n?'+':''}</h3><small>${r.hero} · ${plus} upgraded</small>
      <code>${r.seed}</code>${inventory(r)}</article>`;
  }
  const picks = [
    ['Infinite Blades',9.8,93.9],['Piercing Wail',22.4,94],['Cruelty',18.8,92.6],
    ['Sucker Punch',8.6,81.5],['Fusion',3.6,69.3],['Cho Limbs',88,1.2],
    ['Defragment',78.6,0],['Calculated Gamble',84.2,9.1],['Fetch',62.8,0.1]
  ];
  const pct = v=>v.toFixed(1)+'%';
  // Fan labels out along the margins. Dots stay on the linear percentage scale.
  function draw(el) {
    const w=el.clientWidth;
    if(!w) return;
    const narrow=w<620, left=narrow?163:224, right=w-(narrow?56:224);
    const y=v=>38+3.55*(100-v);
    function labelPositions(col) {
      const sorted=[...picks].sort((a,b)=>b[col]-a[col]);
      const pos=new Map();
      let edge=44;
      for(const p of sorted) {
        const v=Math.max(edge,y(p[col]));
        pos.set(p,v);
        edge=v+32;
      }
      edge=400;
      for(const p of sorted.reverse()) {
        pos.set(p,Math.min(edge,pos.get(p)));
        edge=pos.get(p)-32;
      }
      return pos;
    }
    const solo=labelPositions(1), coop=labelPositions(2);
    const rows=picks.map((p,i)=>{
      const [name,a,b]=p, color=b>a?'#46dbac':'#ff8589';
      const ya=solo.get(p), yb=coop.get(p);
      const path=`M${left-10},${ya} L${left},${y(a)} L${right},${y(b)} L${right+10},${yb}`;
      return `<g tabindex="0" role="button" aria-label="${name}, ${pct(a)} to ${pct(b)}" fill="${color}">
        <path d="${path}" fill="none" stroke="transparent" stroke-width="12"/>
        <path d="${path}" fill="none" stroke="currentColor" color="${color}" opacity=".45"/>
        <path d="M${left},${y(a)} L${right},${y(b)}" stroke="${color}" stroke-width="2.4"/>
        <circle cx="${left}" cy="${y(a)}" r="4"/><circle cx="${right}" cy="${y(b)}" r="4"/>
        <text x="0" y="${ya+4}">${name}</text><text x="${left-14}" y="${ya+4}" text-anchor="end">${pct(a)}</text>
        <text x="${right+14}" y="${yb+4}">${pct(b)}</text>
        ${narrow?'':`<text x="${w}" y="${yb+4}" text-anchor="end">${name}</text>`}
      </g>`;
    });
    el.innerHTML=`<svg viewBox="0 0 ${w} 420" style="font-size:${narrow?11.5:14}px" aria-label="Reward picks by party size">
      <text x="0" y="16" fill="#f8d181">1P · Solo</text><text x="${w}" y="16" text-anchor="end" fill="#f8d181">4P · Co-op</text>
      ${[left,right].map(x=>`<path d="M${x},38v355" stroke="#455065"/>`).join('')}${rows.join('')}</svg>`;
    const groups=[...el.querySelectorAll('g')];
    function highlight(index) {
      groups.forEach((g,j)=>g.classList.toggle('selected',j===index));
      const [name,a,b]=picks[index];
      el.nextElementSibling.textContent=`${name}   ·   ${pct(a)} → ${pct(b)}   ·   ${b>a?'+':''}${(b-a).toFixed(1)} percentage points`;
    }
    groups.forEach((g,i)=>{
      g.onpointerenter=g.onfocus=g.onclick=()=>highlight(i);
      g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();highlight(i)}};
    });
    el.onpointerleave=el.onfocusout=()=>{
      groups.forEach(g=>g.classList.remove('selected'));
      el.nextElementSibling.textContent='Hover, tap or focus a card to see its change in pick rate.';
    };
  }
  const resize=new ResizeObserver(entries=>entries.forEach(e=>draw(e.target)));
  BTS.mountFindings=()=>{
    resize.disconnect();
    resize.observe(document.getElementById('slopes'));
  };
  BTS.findings=()=>`
    <section class="field" id="builds">
      <div class="eyeline">01 / Winning decks</div>
      <h2>Wild Builds Wall of Fame</h2>
      <p><strong>Seven copies of Gather Light won. So did eleven cards total.</strong> The typical winner landed in between. Across 81,414 solo wins, 87.3% finished with 26–39 cards. Take the unusual offer when it fits your deck. These wins show what’s possible, but they can’t tell you when to force a build.</p>
      <div class="strip" aria-label="Solo wins by deck size, bar heights on a square-root scale">${Object.entries(BTS.winSizes).map(([n,v])=>`<i class="${n>=26&&n<=39?'core':''}" title="${n} cards · ${v.toLocaleString()} wins" style="height:${Math.sqrt(v/7612)*100}%"></i>`).join('')}</div>
      <div class="stripkey">11 cards<span>26–39 · 87.3%</span>64 cards</div>
      <small>Gold marks the outliers. Each bar shows one observed size, scaled by the square root of wins to keep rare decks visible.</small>
      <div class="wall">${BTS.winners.slice(0,5).map(stack).join('')}
        <article class="build"><div class="extremes"><b style="--size:19px">11</b><b style="--size:110px">64</b></div>
        <h3>Necrobinder</h3><small>Two wins at opposite extremes</small>
        ${BTS.winners.slice(5).map(inventory).join('')}</article>
      </div>
      <small>The five stacks show complete Act 3 snapshots from winning seeds. Decks could change after the recorded floor. Both Necrobinder replays matched the archived winning sizes. Only the replays preserved the card lists.</small>
    </section>
    <section class="field" id="inversion">
      <div class="eyeline">02 / Reward choices</div>
      <h2>1P → 4P Meta Inversion</h2>
      <p>Solo bots usually pass Infinite Blades. Four-player bots take it almost every time. Follow the green lines up for co-op favorites and the red lines down for solo staples.</p>
      <div id="slopes"></div><div id="slope-readout" aria-live="polite">Hover, tap or focus a card to see its change in pick rate.</div>
      <small>Share of offers picked, with at least 100 offers per mode. Four players face enemies with 4× HP and share debuffs. The solo and co-op bots also use different policies, so party size alone can’t explain these gaps.</small>
    </section>
    <section class="field" id="humans">
      <div class="eyeline">03 / 1,522 vanilla A10 runs</div>
      <h2>Real Humans vs. Superintelligence</h2>
      <p>Players lost ground early. <strong>47.3% of 986 human deaths came in Act 1.</strong> For solo bots, the biggest hurdle came at the end. The final bosses accounted for <strong>47.6% of 14,574 bot deaths.</strong></p>
      <div class="rates">
        <div>All uploads<b>19.0%</b><small>289 / 1,522 wins</small></div>
        <div>Top five players<b>63.6%</b><small>70 / 110 wins</small></div>
        <div>Solo bots<b>86.5%</b><small>Top five’s class mix</small></div>
      </div>
      <p>Look at what players kept. Defect players removed Defend five times as often as Dualcast. The bot reversed that preference.</p>
      <table><thead><tr><th>Decision</th><th>Humans</th><th>Bots</th></tr></thead><tbody>
        <tr><td>Remove Dualcast · Defect</td><td>2.1%</td><td>16.6%</td></tr>
        <tr><td>Remove Defend · Defect</td><td>10.8%</td><td>1.4%</td></tr>
        <tr><td>Pick Accuracy · Silent</td><td>53.5%</td><td>0.23%</td></tr>
        <tr><td>Pick Charge · Regent</td><td>58.3%</td><td>0.0%</td></tr>
      </tbody></table>
      <small>Removal shares use 388 human and 26,469 bot removals. Pick rates use offers of each card. Humans took Accuracy 61/114 times and Charge 42/72 times.</small>
      <p><strong>Random noise misses the pattern.</strong> With stricter offer filters, humans took Accuracy <strong>45/92</strong> times. Even at T=2.50 with 20% random actions, the bot took it <strong>0/31</strong> times. Making the bot less consistent lowered its win rate without reproducing the human preference for Shivs.</p>
      <p class="note">Source · <a href="https://spire-codex.com/">peter / spire-codex.com</a>. Vanilla screening retained 1,522 solo A10 uploads, including 996 turn-by-turn replays for calibration. We identified 124 player tokens. Counting only completed runs raises the human win rate to 22.7%. Repeat players, self-selection, patch differences and different game states limit comparisons. We can’t independently verify human control or attribute losses to a single choice.</p>
      <a href="#/brain/training">Inside the Brain · How we tested strategy →</a>
    </section>`;
})();
