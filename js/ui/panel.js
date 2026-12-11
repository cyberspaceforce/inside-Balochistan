/**
 * Right-hand information panel (a bottom sheet on mobile).
 * Renders sites, districts, installations and actors. Missing data is always shown as missing,
 * never estimated. Disagreements between sources are shown rather than resolved.
 */
window.IB = window.IB || {};

IB.panel = (function () {
  const { util, store, data } = IB;
  const MISSING = "Not publicly available / not yet integrated";
  let el, body;

  function init() {
    el = document.getElementById("panel");
    body = document.getElementById("panel-body");
    document.getElementById("panel-close").addEventListener("click", () => store.deselect());
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !el.hidden) store.deselect(); });

    store.on("select", ({ type, id }) => {
      if (type === "site") show(siteHtml(data.siteById[id]));
      if (type === "installation") show(installationHtml(data.installationById[id]));
      if (type === "actor") show(actorHtml(data.actorById[id]));
      if (type === "incident") show(incidentHtml(data.incidentById[id]));
      if (type === "district") show(id.startsWith("__unmatched__") ? unmatchedHtml(id.split(":")[1]) : districtHtml(data.districtById[id]));
    });
    store.on("deselect", hide);

    // Links inside the panel that select other entities.
    body.addEventListener("click", e => {
      const btn = e.target.closest("[data-select]");
      if (!btn) return;
      const [type, id] = btn.dataset.select.split(":");
      store.select(type, id);
    });
  }

  function show(html) {
    if (!html) return;
    if (IB.store.state.view !== "explore") IB.router.go("explore");
    body.innerHTML = html;
    body.scrollTop = 0;
    el.hidden = false;
    document.getElementById("view-explore").classList.add("has-panel");
  }

  function hide() {
    el.hidden = true;
    document.getElementById("view-explore").classList.remove("has-panel");
  }

  function field(label, value, { mono = false, missingText = MISSING } = {}) {
    const missing = value === null || value === undefined || value === "";
    return `<div class="field"><dt>${util.esc(label)}</dt><dd class="${missing ? "is-missing" : ""}${mono && !missing ? " mono" : ""}">${missing ? util.esc(missingText) : util.esc(value)}</dd></div>`;
  }

  function legacySources(sources) {
    if (!sources || !sources.length) return `<p class="p-text">No sources recorded.</p>`;
    return `<ul class="src-list">${sources.map(s => `
      <li>${util.esc(s.title)}<small>${util.esc((data.confidenceById[s.type] || {}).label || s.type)} · exact document not yet located</small></li>`).join("")}</ul>`;
  }

  function stakesHtml(stakes) {
    if (!stakes || !stakes.length) return "";
    const palette = ["#e0a458", "#4f8cff", "#3fb68b", "#a77bff", "#2bb3c0", "#e0703a"];
    const rows = stakes.map((s, i) => ({ ...s, color: palette[i % palette.length], actor: data.actorById[s.actor] }));
    const isProfit = rows.some(r => /profit/.test(r.note || ""));
    return `
      <div class="p-section">
        <h3>Reported ${isProfit ? "profit shares" : "ownership"}</h3>
        <div class="stake-bar" role="img" aria-label="Ownership shares">${rows.map(r => r.share ? `<span style="width:${r.share}%;background:${r.color}" title="${util.esc(r.actor.name)} ${r.share}%"></span>` : "").join("")}</div>
        <div class="stake-rows">${rows.map(r => `
          <div><span class="dot" style="background:${r.color}"></span>${util.esc(r.actor.name)}${util.cite(r.sources)}<b>${r.share != null ? r.share + "%" : "—"}</b></div>
          ${r.note ? `<div style="padding-left:18px;color:var(--text-2);font-size:12px">${util.esc(r.note)}</div>` : ""}`).join("")}
        </div>
      </div>`;
  }

  function siteHtml(site) {
    if (!site) return "";
    const district = data.districtById[site.district];
    const minerals = site.minerals.map(m => `<span class="tag">${util.mineralDot(m)}${util.esc(data.mineralById[m].label)}</span>`).join("");

    const banner = site.researched
      ? `<div class="p-section callout">Desk research (${util.esc(site.lastReviewed)}) from secondary sources. Primary documents (contracts, lease deeds) have not been inspected. The map position is approximate.</div>`
      : `<div class="p-section callout">Prototype entry. Nothing here has been checked against a source yet.</div>`;

    return `
      <div class="p-eyebrow">${util.esc(site.kind || "Site")} ${util.confidenceBadge(site.confidence)}</div>
      <h2 class="p-title">${util.esc(site.name)}</h2>
      <div class="tag-row">${minerals}</div>
      ${banner}

      <div class="p-section">
        <h3>Key facts</h3>
        <dl class="fields">
          ${field("District", district ? district.name : null)}
          ${field("Map position", util.formatCoords(site.coords) + " (approximate)", { mono: true })}
          ${field("Operator", site.operator)}
          ${field("Ownership", site.ownership)}
          ${field("Status", site.status)}
          ${field("Production", site.production)}
          ${field("Last reviewed", site.lastReviewed || null, { missingText: "Not yet researched" })}
          ${field("Last verified", site.lastVerified || null, { missingText: "Not yet verified against primary documents" })}
        </dl>
      </div>

      ${stakesHtml(site.stakes)}

      ${site.actors && site.actors.length ? `
      <div class="p-section"><h3>Actors</h3><div class="actor-list">${site.actors.map(a => util.actorChip(a.id, a.role)).join("")}</div></div>` : ""}

      ${site.history ? `<div class="p-section"><h3>Background</h3><p class="p-text">${util.esc(site.history)}</p></div>` : ""}

      ${site.conflicts && site.conflicts.length ? `
      <div class="p-section"><h3>Where sources disagree</h3><ul class="conflicts">${site.conflicts.map(c => `<li>${util.esc(c)}</li>`).join("")}</ul></div>` : ""}

      <div class="p-section">
        <h3>${site.sourceIds ? "Sources" : "Sources to verify against"}</h3>
        ${site.sourceIds ? util.sourceList(site.sourceIds) : legacySources(site.sources)}
      </div>

      ${district ? `<div class="p-section"><button class="btn btn--ghost btn--sm" data-select="district:${district.id}">Open ${util.esc(district.name)} district →</button></div>` : ""}
    `;
  }

  function installationHtml(inst) {
    if (!inst) return "";
    const t = data.installationTypes[inst.type];
    const district = data.districtById[inst.district];
    const coarse = inst.coords.map(v => Math.round(v * 10) / 10);
    return `
      <div class="p-eyebrow">${util.esc(t.label)} ${util.confidenceBadge(inst.confidence)}</div>
      <h2 class="p-title">${util.esc(inst.name)}</h2>
      <div class="tag-row"><span class="tag">${inst.status === "historical" ? "Historical" : "Active (as documented)"}</span>${inst.branch ? util.actorChip(inst.branch) : ""}</div>

      <div class="p-section">
        <dl class="fields">
          ${field("District", district ? district.name : null)}
          ${field("Position", util.formatCoords(coarse, 1) + (inst.precision === "district" ? " (district level)" : " (town level)"), { mono: true })}
        </dl>
      </div>

      <div class="p-section"><h3>What the sources say</h3><p class="p-text">${util.esc(inst.summary)}</p></div>
      ${inst.researchNote ? `<div class="p-section"><h3>Research relevance</h3><p class="p-text">${util.esc(inst.researchNote)}</p></div>` : ""}

      <div class="p-section"><h3>Sources</h3>${util.sourceList(inst.sources)}</div>

      <div class="p-section policy">This layer only shows fixed installations that are officially acknowledged or widely documented, at town or district level. It does not track operations, deployments, checkpoints or movements.</div>
    `;
  }

  function incidentHtml(inc) {
    if (!inc) return "";
    const att = data.attributionTypes[inc.attribution];
    const district = data.districtById[inc.district];
    return `
      <div class="p-eyebrow"><span class="dot" style="background:${att.color}"></span>${util.esc(att.label)} · <span class="mono">${util.esc(inc.date)}</span></div>
      <h2 class="p-title">${util.esc(inc.title)}</h2>
      <div class="p-section">
        <dl class="fields">
          ${field("Location", inc.placement || (district ? district.name + " district" : null))}
          ${field("Reported toll", inc.toll || null, { missingText: "Not applicable / not reported" })}
        </dl>
      </div>
      <div class="p-section"><h3>What the sources report</h3><p class="p-text">${util.esc(inc.text)}${util.cite(inc.sources)}</p></div>
      ${inc.actor ? `<div class="p-section"><h3>Actor</h3><div class="actor-list">${util.actorChip(inc.actor)}</div></div>` : ""}
      ${inc.conflicts ? `<div class="p-section"><h3>Where sources disagree</h3><ul class="conflicts">${inc.conflicts.map(c => `<li>${util.esc(c)}</li>`).join("")}</ul></div>` : ""}
      <div class="p-section"><h3>Sources</h3>${util.sourceList(inc.sources)}</div>
      <div class="p-section policy">Attribution records who is said to be responsible and on what basis (alleged, claimed or acknowledged). It is not a finding of guilt. Incidents are placed at district level.</div>
    `;
  }

  function actorHtml(actor) {
    if (!actor) return "";
    const t = data.actorTypes[actor.type];
    const sites = data.sites.filter(s => (s.actors || []).some(a => a.id === actor.id));
    const insts = data.installations.filter(i => i.branch === actor.id);
    const events = data.timeline.filter(e => (e.links || []).some(l => l.type === "actor" && l.id === actor.id));
    const incs = data.incidents.filter(i => i.actor === actor.id);
    return `
      <div class="p-eyebrow"><span class="dot" style="background:${t.color}"></span>${util.esc(t.label)} · ${util.esc(actor.country)}</div>
      <h2 class="p-title">${util.esc(actor.name)}</h2>
      <p class="p-sub">${util.esc(actor.summary)}${util.cite(actor.sources)}</p>

      ${sites.length ? `<div class="p-section"><h3>Linked sites</h3><ul class="mini-list">${sites.map(s => {
        const role = s.actors.find(a => a.id === actor.id).role;
        return `<li><button data-select="site:${s.id}">${util.mineralDot(s.minerals[0])}${util.esc(s.name)}<span class="muted">${util.esc(role)}</span></button></li>`;
      }).join("")}</ul></div>` : ""}

      ${insts.length ? `<div class="p-section"><h3>Documented installations</h3><ul class="mini-list">${insts.map(i =>
        `<li><button data-select="installation:${i.id}"><span class="dot" style="background:#e0574f"></span>${util.esc(i.name)}<span class="muted">${i.status}</span></button></li>`).join("")}</ul></div>` : ""}

      ${incs.length ? `<div class="p-section"><h3>Linked incidents</h3><ul class="mini-list">${incs.map(i =>
        `<li><button data-select="incident:${i.id}"><span class="dot" style="background:${data.attributionTypes[i.attribution].color}"></span>${util.esc(i.title)}<span class="muted">${util.esc(i.date)}</span></button></li>`).join("")}</ul></div>` : ""}

      ${events.length ? `<div class="p-section"><h3>Timeline</h3><ul class="conflicts">${events.map(e => `<li><span class="mono">${util.esc(e.date)}</span> ${util.esc(e.title)}${util.cite(e.sources)}</li>`).join("")}</ul></div>` : ""}

      <div class="p-section"><h3>Sources</h3>${util.sourceList(actor.sources)}</div>
    `;
  }

  function districtHtml(d) {
    if (!d) return "";
    const sites = util.sitesInDistrict(d.id);
    const insts = data.installations.filter(i => i.district === d.id);
    const minerals = [...new Set(sites.flatMap(s => s.minerals))];

    return `
      <div class="p-eyebrow">District · ${util.esc(d.division)} Division</div>
      <h2 class="p-title">${util.esc(d.name)}</h2>
      <p class="p-sub">${d.summary ? util.esc(d.summary) : "An overview has not been written yet."}</p>

      <div class="p-section">
        <h3>Overview</h3>
        <dl class="fields">
          ${field("Headquarters", d.hqName)}
          ${field("HQ coordinates", util.formatCoords(d.hq) + " (approx.)", { mono: true })}
          ${field("Division", d.division)}
          ${field("Population", d.population)}
          ${field("Area", d.area || null)}
        </dl>
      </div>

      <div class="p-section">
        <h3>Documented minerals in this dataset</h3>
        ${minerals.length
          ? `<div class="tag-row">${minerals.map(m => `<span class="tag">${util.mineralDot(m)}${util.esc(data.mineralById[m].label)}</span>`).join("")}</div>`
          : `<p class="p-text">No site records in this dataset yet. That does not mean the district has no mineral resources.</p>`}
      </div>

      ${sites.length ? `
      <div class="p-section">
        <h3>Sites (${sites.length})</h3>
        <ul class="mini-list">${sites.map(s => `
          <li><button data-select="site:${s.id}">${util.mineralDot(s.minerals[0])}${util.esc(s.name)}<span class="muted">${util.esc((data.confidenceById[s.confidence] || {}).label)}</span></button></li>`).join("")}
        </ul>
      </div>` : ""}

      ${insts.length ? `
      <div class="p-section">
        <h3>Documented installations (${insts.length})</h3>
        <ul class="mini-list">${insts.map(i => `
          <li><button data-select="installation:${i.id}"><span class="dot" style="background:#e0574f"></span>${util.esc(i.name)}<span class="muted">${i.status}</span></button></li>`).join("")}
        </ul>
      </div>` : ""}

      <div class="p-section">
        <h3>Still to integrate</h3>
        <p class="p-text">Census population (PBS 2023 district tables), infrastructure, major towns, historical background and economic indicators. Each will appear with its source once added.</p>
      </div>
    `;
  }

  function unmatchedHtml(name) {
    return `
      <div class="p-eyebrow">Boundary feature</div>
      <h2 class="p-title">${util.esc(name)}</h2>
      <div class="p-section callout">This boundary comes from the geoBoundaries dataset but doesn't match a district record here. Boundary editions often lag behind district splits and renames, so the two need reconciling.</div>
    `;
  }

  return { init };
})();
