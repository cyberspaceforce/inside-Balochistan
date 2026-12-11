/** District explorer grid. Selecting a card opens that district on the map. */
window.IB = window.IB || {};

IB.districtsView = (function () {
  const { util, store, data } = IB;

  function render() {
    const q = util.norm(document.getElementById("district-filter").value);
    const div = document.getElementById("division-filter").value;
    const list = data.districts
      .filter(d => !div || d.division === div)
      .filter(d => !q || [d.name, d.hqName, ...d.aliases].some(t => util.norm(t).includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));

    document.getElementById("district-grid").innerHTML = list.length ? list.map(d => {
      const sites = util.sitesInDistrict(d.id);
      const minerals = [...new Set(sites.flatMap(s => s.minerals))];
      return `
        <button class="card district-card" data-district="${d.id}">
          <span class="meta">${util.esc(d.division)} Division</span>
          <h3>${util.esc(d.name)}</h3>
          <span class="meta">HQ: ${util.esc(d.hqName)} · ${sites.length} site record${sites.length === 1 ? "" : "s"}</span>
          <div class="tag-row">${minerals.map(m => `<span class="tag">${util.mineralDot(m)}${util.esc(data.mineralById[m].label)}</span>`).join("") || '<span class="meta">No site records yet</span>'}</div>
        </button>`;
    }).join("") : `<div class="empty">No districts match.</div>`;
  }

  function init() {
    const sel = document.getElementById("division-filter");
    sel.innerHTML = `<option value="">All divisions</option>` + data.divisions.map(d => `<option>${util.esc(d)}</option>`).join("");
    document.getElementById("district-filter").addEventListener("input", render);
    sel.addEventListener("change", render);
    document.getElementById("district-grid").addEventListener("click", e => {
      const card = e.target.closest("[data-district]");
      if (!card) return;
      IB.router.go("explore");
      IB.app.dismissIntro();
      store.select("district", card.dataset.district);
    });
    render();
  }

  return { init };
})();
