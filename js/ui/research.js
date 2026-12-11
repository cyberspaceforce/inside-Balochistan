/**
 * Research view: method, actors, ownership, timeline, contested questions, research agenda,
 * bibliography. Everything here is generated from the js/data files, so adding a record there
 * updates this page.
 */
window.IB = window.IB || {};

IB.research = (function () {
  const { util, store, data } = IB;
  let activeThemes = new Set(Object.keys(data.timelineThemes));
  let activeAttr = new Set(Object.keys(data.attributionTypes));

  const sections = [
    ["method", "Method & ethics"],
    ["actors", "Actors"],
    ["ownership", "Ownership & terms"],
    ["military", "Military footprint"],
    ["rights", "Conflict & rights"],
    ["timeline", "Timeline"],
    ["debates", "Contested questions"],
    ["agenda", "Research agenda"],
    ["bibliography", "Bibliography"]
  ];

  function method() {
    const reviewed = data.sites.filter(s => s.researched).length;
    return `
      <section class="r-section" id="r-method">
        <h2>Method &amp; ethics</h2>
        <p class="lede">This is a desk review of publicly available sources. Each claim links to the source it came from. Where sources disagree, both versions are kept. Positions in contested debates are attributed to whoever holds them; the platform does not take a side.</p>
        <div class="dash-grid">
          <div class="card">
            <h3 class="card__title">What has been done</h3>
            <ul class="conflicts">
              <li>${reviewed} of ${data.sites.length} mining sites researched for operator, ownership and status.</li>
              <li>${data.actors.length} actors profiled: companies, SOEs, governments, armed forces, and military-linked and civil-military bodies.</li>
              <li>${data.installations.length} documented military installations, active and historical.</li>
              <li>${data.timeline.length} dated events and ${data.debates.length} contested questions with attributed positions.</li>
              <li>${data.sources.length} sources, each with its type and access date.</li>
            </ul>
          </div>
          <div class="card">
            <h3 class="card__title">Limits</h3>
            <ul class="conflicts">
              <li>No primary documents (contracts, lease deeds, gazettes) have been inspected yet, so nothing is marked "Verified".</li>
              <li>Tertiary sources (Wikipedia) are labelled as such and should be replaced with the documents they cite.</li>
              <li>Map positions of sites are approximate. Installations are placed only at town or district level.</li>
              <li>Searches were in English. Urdu-language press and provincial assembly records are a known gap.</li>
            </ul>
          </div>
        </div>
        <div class="policy" style="margin-top:var(--s-4)">
          <strong>Scope of the military layer.</strong> It covers fixed installations that are officially acknowledged or widely documented, plus historical sites, at town or district resolution. It deliberately excludes operations, deployments, checkpoints and troop movements. Balochistan has an active armed conflict, and that information could endanger civilians, soldiers and researchers. The research question here is the military's institutional and economic role, which is documented through public records.
        </div>
      </section>`;
  }

  function actors() {
    const groups = Object.entries(data.actorTypes).map(([type, t]) => {
      const list = data.actors.filter(a => a.type === type);
      if (!list.length) return "";
      return `
        <h3 class="open-q-title" style="margin-bottom:var(--s-3)"><span class="dot" style="display:inline-block;background:${t.color};margin-right:6px"></span>${util.esc(t.label)}</h3>
        <div class="actor-grid" style="margin-bottom:var(--s-5)">${list.map(a => {
          const sites = data.sites.filter(s => (s.actors || []).some(x => x.id === a.id));
          const insts = data.installations.filter(i => i.branch === a.id);
          return `
            <div class="card actor-card">
              <span class="meta" style="color:var(--text-2);font-size:12px">${util.esc(a.country)}</span>
              <h3>${util.esc(a.name)}</h3>
              <p>${util.esc(a.summary)}${util.cite(a.sources)}</p>
              <div class="links">
                ${sites.map(s => `<button class="actor-chip" data-select="site:${s.id}">${util.mineralDot(s.minerals[0])}${util.esc(s.name)}</button>`).join("")}
                ${insts.map(i => `<button class="actor-chip" data-select="installation:${i.id}"><span class="dot" style="background:#e0574f"></span>${util.esc(i.name)}</button>`).join("")}
              </div>
            </div>`;
        }).join("")}</div>`;
    }).join("");
    return `
      <section class="r-section" id="r-actors">
        <h2>Actors</h2>
        <p class="lede">Who owns, operates, finances, secures or regulates extraction, and how they connect to sites and installations. Select a site or installation to open it on the map.</p>
        ${groups}
      </section>`;
  }

  function ownership() {
    const rows = data.sites.filter(s => s.researched);
    return `
      <section class="r-section" id="r-ownership">
        <h2>Ownership &amp; terms</h2>
        <p class="lede">Operators, owners and reported terms for the researched sites. Percentages are as reported. "Profit share" and "equity" are different things and are labelled separately.</p>
        <div class="card"><div class="table-wrap"><table class="table">
          <thead><tr><th>Site</th><th>Operator</th><th>Reported ownership / terms</th><th>Confidence</th><th>Sources</th></tr></thead>
          <tbody>${rows.map(s => `
            <tr data-site="${s.id}">
              <td>${util.esc(s.name)}</td>
              <td style="white-space:normal;min-width:180px">${util.esc(s.operator || "—")}</td>
              <td style="white-space:normal;min-width:280px">${util.esc(s.ownership || "Not found in sources reviewed")}</td>
              <td>${util.confidenceBadge(s.confidence)}</td>
              <td>${util.cite(s.sourceIds)}</td>
            </tr>`).join("")}</tbody>
        </table></div></div>
      </section>`;
  }

  function military() {
    const active = data.installations.filter(i => i.status === "active");
    const hist = data.installations.filter(i => i.status === "historical");
    const list = items => `<ul class="mini-list">${items.map(i => `
      <li><button data-select="installation:${i.id}"><span class="dot" style="background:#e0574f"></span>${util.esc(i.name)}<span class="muted">${util.esc(data.installationTypes[i.type].label)} · ${util.esc(data.districtById[i.district].name)}</span></button></li>`).join("")}</ul>`;
    const econ = data.actors.filter(a => a.type === "military-commercial" || a.type === "civil-military");
    return `
      <section class="r-section" id="r-military">
        <h2>Military footprint</h2>
        <p class="lede">Two research angles: the documented installations, and the military's documented role in the extraction economy through military-run commercial bodies, civil-military councils and security guarantees.</p>
        <div class="dash-grid">
          <div class="card"><h3 class="card__title">Documented installations: active (${active.length})</h3>${list(active)}</div>
          <div class="card"><h3 class="card__title">Historical sites (${hist.length})</h3>${list(hist)}</div>
          <div class="card card--wide"><h3 class="card__title">Military and civil-military actors in the extraction economy</h3>
            <div class="actor-list">${econ.map(a => util.actorChip(a.id)).join("")}${util.actorChip("pak-army", "security pledges; Chamalang")}</div>
            <p class="p-text" style="margin-top:var(--s-3)">See the contested question "What role does the military play in the extraction economy?" below.</p>
          </div>
        </div>
      </section>`;
  }

  function rights() {
    const max = Math.max(...data.disappearanceCounts.map(c => c.value));
    const stanceColor = { state: "#d4a23a", advocacy: "#d9534f" };
    const incidents = [...data.incidents].sort((a, b) => b.date.localeCompare(a.date)).filter(i => activeAttr.has(i.attribution));
    return `
      <section class="r-section" id="r-rights">
        <h2>Conflict &amp; rights</h2>
        <p class="lede">The core research question is what security forces are doing in Balochistan and how the state's counter-terrorism account compares with the record kept by rights bodies. Both state violence (alleged) and armed-group violence (claimed) are recorded here, attributed and sourced the same way.</p>

        <div class="card" style="margin-bottom:var(--s-4)">
          <h3 class="card__title">Enforced disappearances: one phenomenon, four counts</h3>
          <p class="p-text" style="margin-bottom:var(--s-4)">These counts use different definitions, periods and verification methods, so they must not be added together or treated as one series. The size of the gap between them is itself a research finding.</p>
          <div class="count-bars">${data.disappearanceCounts.map(c => `
            <div class="count-row">
              <div class="count-label"><strong>${util.esc(c.body)}</strong><span>${util.esc(c.period)}</span></div>
              <div class="count-track"><span style="width:${Math.max(1.5, (c.value / max) * 100)}%;background:${stanceColor[c.stance]}"></span></div>
              <div class="count-value">${c.value.toLocaleString()}</div>
              <div class="count-note">${util.esc(c.method)}${util.cite(c.sources)}</div>
            </div>`).join("")}
          </div>
          <div class="legend" style="grid-auto-flow:column;justify-content:start;gap:var(--s-4);margin-top:var(--s-3)">
            <div class="legend__row"><span class="dot" style="background:${stanceColor.state}"></span>Official / state body</div>
            <div class="legend__row"><span class="dot" style="background:${stanceColor.advocacy}"></span>Rights / advocacy body</div>
          </div>
        </div>

        <div class="card">
          <h3 class="card__title">Incident register (${incidents.length})</h3>
          <div class="tl-filters">${Object.entries(data.attributionTypes).map(([id, t]) =>
            `<button class="chip" data-attr="${id}" aria-pressed="${activeAttr.has(id)}"><span class="dot" style="background:${t.color}"></span>${util.esc(t.label)}</button>`).join("")}</div>
          <ul class="mini-list">${incidents.map(i => `
            <li><button data-select="incident:${i.id}"><span class="dot" style="background:${data.attributionTypes[i.attribution].color}"></span>
              <span class="mono" style="color:var(--text-2);min-width:84px">${util.esc(i.date)}</span>${util.esc(i.title)}
              <span class="muted">${util.esc(i.toll || data.districtById[i.district].name)}</span></button></li>`).join("")}
          </ul>
        </div>
      </section>`;
  }

  function timeline() {
    const items = [...data.timeline].sort((a, b) => a.date.localeCompare(b.date)).filter(e => activeThemes.has(e.theme));
    return `
      <section class="r-section" id="r-timeline">
        <h2>Timeline</h2>
        <p class="lede">Dated events, each with its sources. Filter by theme.</p>
        <div class="tl-filters">${Object.entries(data.timelineThemes).map(([id, t]) =>
          `<button class="chip" data-theme="${id}" aria-pressed="${activeThemes.has(id)}"><span class="dot" style="background:${t.color}"></span>${util.esc(t.label)}</button>`).join("")}</div>
        <ol class="timeline">${items.map(e => `
          <li style="--tl:${data.timelineThemes[e.theme].color}">
            <time>${util.esc(e.date)}</time>
            <h3>${util.esc(e.title)}</h3>
            <p>${util.esc(e.text)}${util.cite(e.sources)}</p>
            <div class="actor-list">${(e.links || []).map(l => {
              if (l.type === "actor") return util.actorChip(l.id);
              const label = l.type === "site" ? data.siteById[l.id].name : l.type === "incident" ? "Incident record" : data.installationById[l.id].name;
              return `<button class="actor-chip" data-select="${l.type}:${l.id}">${util.esc(label)} →</button>`;
            }).join("")}</div>
          </li>`).join("")}
        </ol>
      </section>`;
  }

  function debates() {
    return `
      <section class="r-section" id="r-debates">
        <h2>Contested questions</h2>
        <p class="lede">The central political questions, each with the positions found in sources attributed to whoever holds them, and the questions the sources leave open.</p>
        ${data.debates.map(d => `
          <article class="card debate" id="debate-${d.id}">
            <h3>${util.esc(d.question)}</h3>
            <p class="context">${util.esc(d.context)}</p>
            <div class="positions">${d.positions.map(p => `
              <div class="position"><strong>${util.esc(p.holder)}</strong><p>${util.esc(p.stance)}${util.cite(p.sources)}</p></div>`).join("")}
            </div>
            <p class="open-q-title">Open questions</p>
            <ul class="open-q">${d.open.map(q => `<li>${util.esc(q)}</li>`).join("")}</ul>
          </article>`).join("")}
      </section>`;
  }

  function agenda() {
    const fromConflicts = data.sites.filter(s => s.conflicts).flatMap(s => s.conflicts.map(c => ({ where: s.name, text: c })));
    const unresearched = data.sites.filter(s => !s.researched);
    return `
      <section class="r-section" id="r-agenda">
        <h2>Research agenda</h2>
        <p class="lede">What to do next, generated from the open questions, the disagreements between sources, and the records not yet researched.</p>
        <div class="dash-grid">
          <div class="card">
            <h3 class="card__title">Disagreements between sources to resolve (${fromConflicts.length})</h3>
            <ul class="conflicts">${fromConflicts.map(c => `<li><strong>${util.esc(c.where)}:</strong> ${util.esc(c.text)}</li>`).join("")}</ul>
          </div>
          <div class="card">
            <h3 class="card__title">Sites not yet researched (${unresearched.length})</h3>
            <div class="actor-list">${unresearched.map(s => `<button class="actor-chip" data-select="site:${s.id}">${util.mineralDot(s.minerals[0])}${util.esc(s.name)}</button>`).join("")}</div>
          </div>
          <div class="card card--wide">
            <h3 class="card__title">Primary sources to obtain</h3>
            <ul class="conflicts">
              <li>Balochistan Mines &amp; Minerals Development Department lease registers (holder, area, mineral, dates), via right-to-information request if they are not published.</li>
              <li>Reko Diq definitive agreements and Barrick's technical reports and annual filings.</li>
              <li>Saindak 2022 revised-terms cabinet decision and the SML annual accounts.</li>
              <li>Text of the Balochistan Mines &amp; Minerals Act 2025 and the court record of the constitutional petition.</li>
              <li>EIAs filed with the Balochistan EPA for the major projects.</li>
              <li>Provincial budget documents showing royalty and dividend receipts by year.</li>
            </ul>
          </div>
        </div>
      </section>`;
  }

  function bibliography() {
    const byKind = {};
    data.sources.forEach(s => (byKind[s.kind] = byKind[s.kind] || []).push(s));
    return `
      <section class="r-section" id="r-bibliography">
        <h2>Bibliography</h2>
        <p class="lede">All ${data.sources.length} sources, grouped by type. Access dates are recorded so changed or removed pages can be traced.</p>
        ${Object.entries(byKind).map(([kind, list]) => `
          <p class="open-q-title" style="margin-bottom:var(--s-2)">${util.esc(kind)} (${list.length})</p>
          ${util.sourceList(list.map(s => s.id))}`).join("")}
      </section>`;
  }

  function render() {
    document.getElementById("research-body").innerHTML = `
      <header class="page__head">
        <p class="eyebrow">Research</p>
        <h1>Security, extraction &amp; rights in Balochistan</h1>
        <p class="page__lede">An open-source research dossier on what security forces are doing in Balochistan, how the state's counter-terrorism account compares with the documented human-rights record, and who owns and secures the province's resources. Every claim is attributed and sourced, and violence by all sides is recorded.</p>
      </header>
      <nav class="r-nav">${sections.map(([id, label]) => `<a href="#research" data-jump="r-${id}">${label}</a>`).join("")}</nav>
      ${method()}${actors()}${ownership()}${military()}${rights()}${timeline()}${debates()}${agenda()}${bibliography()}`;
  }

  function init() {
    render();
    const root = document.getElementById("research-body");
    root.addEventListener("click", e => {
      const jump = e.target.closest("[data-jump]");
      if (jump) { e.preventDefault(); document.getElementById(jump.dataset.jump).scrollIntoView({ behavior: "smooth" }); return; }

      const attr = e.target.closest("[data-attr]");
      if (attr) {
        const id = attr.dataset.attr;
        activeAttr.has(id) ? activeAttr.delete(id) : activeAttr.add(id);
        const y = document.getElementById("view-research").scrollTop;
        render();
        document.getElementById("view-research").scrollTop = y;
        return;
      }

      const theme = e.target.closest("[data-theme]");
      if (theme) {
        const id = theme.dataset.theme;
        activeThemes.has(id) ? activeThemes.delete(id) : activeThemes.add(id);
        const y = document.getElementById("view-research").scrollTop;
        render();
        document.getElementById("view-research").scrollTop = y;
        return;
      }

      const sel = e.target.closest("[data-select]");
      if (sel) {
        const [type, id] = sel.dataset.select.split(":");
        if (type !== "actor") IB.router.go("explore");
        IB.app.dismissIntro();
        store.select(type, id);
        return;
      }

      const row = e.target.closest("tr[data-site]");
      if (row && !e.target.closest("a")) { IB.router.go("explore"); IB.app.dismissIntro(); store.select("site", row.dataset.site); }
    });
  }

  return { init };
})();
