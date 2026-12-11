/** Global search across districts, HQ towns, sites and mineral categories, with keyboard navigation. */
window.IB = window.IB || {};

IB.search = (function () {
  const { util, store, data } = IB;
  let input, list, results = [], cursor = -1;

  function buildIndex() {
    const idx = [];
    data.districts.forEach(d => {
      idx.push({ kind: "District", label: d.name, terms: [d.name, d.hqName, d.division, ...d.aliases], action: () => store.select("district", d.id) });
      if (d.hqName !== d.name) idx.push({ kind: "Town", label: `${d.hqName} (${d.name})`, terms: [d.hqName], action: () => store.select("district", d.id) });
    });
    data.sites.forEach(s => {
      idx.push({ kind: "Site", label: s.name, dot: s.minerals[0], terms: [s.name, ...s.minerals.map(m => data.mineralById[m].label)], action: () => store.select("site", s.id) });
    });
    data.installations.forEach(i => {
      idx.push({ kind: "Installation", label: i.name, terms: [i.name, data.installationTypes[i.type].label, data.districtById[i.district].name], action: () => store.select("installation", i.id) });
    });
    data.actors.forEach(a => {
      idx.push({ kind: "Actor", label: a.name, terms: [a.name, a.country, data.actorTypes[a.type].label, ...(a.name.match(/\(([^)]+)\)/) || []).slice(1)], action: () => store.select("actor", a.id) });
    });
    data.incidents.forEach(i => {
      idx.push({ kind: "Incident", label: `${i.title} (${i.date})`, terms: [i.title, i.date, data.districtById[i.district].name, data.attributionTypes[i.attribution].label], action: () => store.select("incident", i.id) });
    });
    data.minerals.forEach(m => {
      idx.push({ kind: "Mineral", label: `Show only ${m.label}`, dot: m.id, terms: [m.label, m.id], action: () => store.setMinerals([m.id]) });
    });
    return idx.map(item => ({ ...item, keys: item.terms.map(util.norm) }));
  }

  let index;

  function query(q) {
    const key = util.norm(q);
    if (!key) return [];
    return index
      .map(item => {
        let score = 0;
        item.keys.forEach(k => {
          if (k === key) score = Math.max(score, 3);
          else if (k.startsWith(key)) score = Math.max(score, 2);
          else if (k.includes(key)) score = Math.max(score, 1);
        });
        return { item, score };
      })
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
      .slice(0, 10)
      .map(r => r.item);
  }

  function render() {
    if (!input.value.trim()) return close();
    list.innerHTML = results.length
      ? results.map((r, i) => `
          <li class="search__item" role="option" id="sr-${i}" aria-selected="${i === cursor}" data-i="${i}">
            ${r.dot ? util.mineralDot(r.dot) : ""}<span>${util.esc(r.label)}</span><span class="search__kind">${r.kind}</span>
          </li>`).join("")
      : `<li class="search__empty">No matches in this dataset.</li>`;
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    input.setAttribute("aria-activedescendant", cursor >= 0 ? `sr-${cursor}` : "");
  }

  function close() {
    list.hidden = true;
    cursor = -1;
    input.setAttribute("aria-expanded", "false");
  }

  function choose(i) {
    const r = results[i];
    if (!r) return;
    IB.router.go("explore");
    IB.app.dismissIntro();
    r.action();
    input.value = "";
    input.blur();
    close();
  }

  function init() {
    index = buildIndex();
    input = document.getElementById("search-input");
    list = document.getElementById("search-results");

    input.addEventListener("input", () => { results = query(input.value); cursor = results.length ? 0 : -1; render(); });
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); cursor = Math.min(cursor + 1, results.length - 1); render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); cursor = Math.max(cursor - 1, 0); render(); }
      else if (e.key === "Enter") { e.preventDefault(); choose(cursor); }
      else if (e.key === "Escape") { close(); input.blur(); }
    });
    list.addEventListener("mousedown", e => {
      const li = e.target.closest("[data-i]");
      if (li) { e.preventDefault(); choose(+li.dataset.i); }
    });
    input.addEventListener("blur", () => setTimeout(close, 120));

    // "/" focuses search, like many map tools.
    document.addEventListener("keydown", e => {
      if (e.key === "/" && document.activeElement !== input && !/input|textarea|select/i.test(document.activeElement.tagName)) {
        e.preventDefault();
        input.focus();
      }
    });
  }

  return { init };
})();
