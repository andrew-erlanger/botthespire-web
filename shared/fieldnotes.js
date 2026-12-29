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
    // Re-selecting the current highlight doesn't fire hashchange.
    document.querySelectorAll('.fieldlinks a').forEach(link => {
      link.addEventListener('click', event => {
        if (link.hash !== location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        document.getElementById(link.hash.split('/').pop()).scrollIntoView({behavior:'instant'});
      });
    });
    resize.disconnect();
    resize.observe(document.getElementById('slopes'));
  };
  // The lineup is a separate ordering of a subset of the pooled games.
  const records = [
    ['4P Ironclad × 4','1,000','95.50',100,null,'94.7','0.352','Expected','~10⁻¹⁷','100 quadrillion'],
    ['Defect','16,000','90.83',75,14,'81.3','0.660','Slightly below','1.1 × 10⁻¹¹','90 billion'],
    ['Silent','16,000','89.92',74,10,'74.4','0.462','On target','1.8 × 10⁻¹¹','56 billion'],
    ['4P Co-op · pooled','4,000','90.83',74,5,'66.9','0.254','Expected','4.4 × 10⁻¹²','230 billion'],
    ['Ironclad','16,000','87.48',63,3,'60.6','0.354','Expected','2.5 × 10⁻⁹','400 million'],
    ['Regent','16,000','86.40',56,1,'56.0','0.454','On target','5.9 × 10⁻⁸','17 million'],
    ['Necrobinder','16,000','82.00',45,0,'42.5','0.317','Expected','8.5 × 10⁻⁶','117 thousand'],
    ['Fool','16,000','72.22',34,0,'27.1','0.067','Mildly hot','1.2 × 10⁻³','810']
  ];
  const headings = ['Class / squad','Model & sample','Win rate','Best streak','50+ streaks','Expected max','p · own rate','p · top five (63.6%)'];
  function recordRow([name,n,rate,best,count,expected,prob,reading,human,odds]) {
    const coop = name.startsWith('4P');
    const cells = [
      name + (coop ? '' : ' · Solo'),
      (coop ? 'BotTheSpire' : 'YuuLuo') + '<small>' + (coop ? 'exp3-v869' : 'spirenet v2.1') + ' · N=' + n + '</small>',
      rate + '%', '<strong>' + best + '</strong>', count ?? '—', expected,
      prob + '<small>' + reading + '</small>', human + '<small>≈ 1 in ' + odds + '</small>'
    ];
    return '<tr>' + cells.map((cell,i)=>`<td data-label="${headings[i]}">${cell}</td>`).join('') + '</tr>';
  }

  const streaks = ()=>`
    <section class="field" id="records">
      <div class="eyeline">04 / Records &amp; streaks</div>
      <h2>Model Records &amp; Streaks</h2>
      <p>Four Ironclads won <strong>100 games in a row</strong> on blind Ascension 10 seeds. How long a streak would you expect from a squad that wins 95.5% of its games?</p>
      <div class="rates">
        <div>Longest undefeated streak<b>100</b><small>4P Ironclad × 4 · 95.50% of 1,000 games<br>BotTheSpire · exp3-v869</small></div>
        <div>Longest solo streaks<b>75 &amp; 74</b><small>Defect 90.83% · Silent 89.92%<br>YuuLuo · spirenet v2.1 · 16,000 each</small></div>
        <div>Separate streaks of 50+ wins<b>33</b><small>14 Defect · 10 Silent · 5 pooled 4P<br>3 Ironclad · 1 Regent across 100K games</small></div>
      </div>
      <figure>
        <figcaption><span>Best streak</span><span>Expected max · E[Lmax]</span></figcaption>
        ${records.map(([name,,,best,,expected])=>`
          <div class="streak-line"><span>${name}</span><i style="--best:${best}%;--mean:${expected}%" aria-hidden="true"></i><b>${best}</b><span>${expected}</span></div>`).join('')}
      </figure>
      <small>Each bar covers up to 100 wins. The gold tick marks the average longest streak if we repeated that many games at the same win rate.</small>
      <h3>Was our best streak just luck?</h3>
      <p><strong>A hundred wins fits this squad’s record.</strong> At 95.50%, we’d expect a longest streak of about 95 wins. In 1,000 games, the chance of reaching 100 at least once is <strong>35.2%</strong>. That’s what p = 0.352 means.</p>
      <p>Seven of eight records have p between 0.25 and 0.66 at their own measured win rates. Defect’s 75 even fell short of its expected 81.3. Only Fool ran mildly hot, with a 6.7% chance of reaching 34. None requires extraordinary luck.</p>
      <table aria-label="Streaks and chances of matching or beating each record over the same number of games">
        <thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${records.map(recordRow).join('')}</tbody>
      </table>
      <small>Both p columns give the chance of matching or beating the record in the same number of games. The last column uses the top five players’ combined solo rate (70/110) as a hypothetical benchmark, even for co-op. Probabilities and odds are approximate display values.</small>
      <h3>Why 27 percentage points matter</h3>
      <p>The top five lost roughly one game in three. Defect lost one in eleven. For a particular stretch of 75 games, the win rate multiplies by itself 75 times. Even a small edge compounds with each win.</p>
      <p>Across 16,000 games, the chance of a 75-win streak rises from <strong>about 1 in 90 billion</strong> at 63.6% to <strong>66% at Defect’s rate</strong>. Defect recorded 14 separate streaks of 50 or more.</p>
      <p class="benchmark"><strong>Even at an 80% win rate</strong>, 100 straight wins in 1,000 games would be a 1 in 27 million event (3.7 × 10⁻⁸). For 75 in 16,000, the chance is 1.7 × 10⁻⁴.</p>
      <p class="note"><strong>How we counted.</strong> BotTheSpire’s IRONCLAD-COOP-exp3-v869 played all four lineups in COOP_4P_episodes.jsonl. Keeping only the 1,000 Ironclad × 4 games in order gives 100 straight wins. With all 4,000 games in their original order, the longest run is 74. Only pooled streaks count toward 33. Each uninterrupted run counts once.</p>
      <p class="note">All six solo records come from YuuLuo’s MIT-licensed spirenet v2.1 weights on our 100K blind-seed test. Exact Markov-chain dynamic programming computes P(Lmax ≥ k) over N independent Bernoulli trials with a constant win rate. We estimate each model’s rate from those same games. Seed dependence or differences between lineups could change the odds.</p>
    </section>`;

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
      <div class="draft-study">
        <h3>Humans lose from strategic errors, not small mistakes</h3>
        <p>What happens if a real human drafts the deck (card rewards, campfires, shop removals) and our 91% bot plays every combat turn?</p>
        <figure aria-label="A10 win rates by drafting strategy">
          <div style="--rate:84.7%;--ink:var(--emerald)">
            <span>Superhuman draft + Superhuman fights<small>244 / 288 blind A10 starts won</small></span>
            <i aria-hidden="true"></i><b>84.7%</b>
          </div>
          <div style="--rate:31.6%;--ink:#ff997e">
            <span>Human draft + Superhuman fights<small>91 / 288 wins · Human choices simulated</small></span>
            <i aria-hidden="true"></i><b>31.6%</b>
          </div>
          <div style="--rate:19.5%;--ink:var(--gold-bright)">
            <span>Real humans (Spire Codex replays)<small>194 / 996 wins · Reference only</small></span>
            <i aria-hidden="true"></i><b>19.5%</b>
          </div>
          <figcaption><strong>−53.1 pp</strong> from changing just three kinds of decisions outside combat.</figcaption>
        </figure>
        <ul>
          <li><strong>Chasing Silent Shivs (Accuracy).</strong> In replays with a clear choice, humans took Accuracy <strong>52%</strong> of the time (45/87). Our 90% bot took it 0/70 times, and even a heavily randomized bot took it only 1/46 times. An old STS1 habit can backfire here. Blade Dance Exhausts in STS2, so a Shiv deck can run out of steam at the Act 3 Double Boss.</li>
          <li><strong>Protecting Dualcast &amp; cutting Defend.</strong> Across 388 Defect removals, humans cut Defend <strong>5× more often</strong> than Dualcast (10.8% vs. 2.1%). Our 91% bot flipped that priority, cutting Dualcast 16.6% of the time and Defend just 1.4%.</li>
          <li><strong>Forcing Claw &amp; Regent Charge.</strong> Humans took Claw <strong>28%</strong> of the time (54/193) and Charge <strong>58%</strong> (42/72). Our bots took Claw less than 1% of the time and never took Charge (0%). Across all the simulated human drafts, even our 91% combat bot lost about two runs in three.</li>
        </ul>
      </div>
      <p class="note">Source · <a href="https://spire-codex.com/">peter / spire-codex.com</a>. Vanilla screening retained 1,522 solo A10 uploads, including 996 turn-by-turn replays for calibration. We identified 124 player tokens. Counting only completed runs raises the human win rate to 22.7%. Repeat players, self-selection, patch differences and different game states limit comparisons. We can’t independently verify human control or attribute losses to a single choice.</p>
      <a href="#/brain/training">Inside the Brain · How we tested strategy →</a>
    </section>
    ${streaks()}`;
})();
