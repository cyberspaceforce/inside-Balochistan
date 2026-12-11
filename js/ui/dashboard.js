/**
 * Resource dashboard. Every chart counts RECORDS in the dataset, not production or reserves.
 * Charts are built lazily the first time the view opens (Chart.js needs a visible canvas).
 */
window.IB = window.IB || {};

IB.dashboard = (function () {
  const { util, store, data } = IB;
  let built = false;

  const axis = { ticks: { color: "#8a94a6", precision: 0 }, grid: { color: "rgba(255,255,255,0.06)" } };
  const base = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: "#141a22", borderColor: "rgba(255,255,255,0.16)", borderWidth: 1 } }
  };

  function bar(id, labels, values, colors, horizontal = false) {
    new Chart(document.getElementById(id), {
      type: "bar",
      data: { labels, datasets: [{ data: values, backgroundColor: colors, borderRadius: 4, maxBarThickness: 28 }] },
      options: { ...base, indexAxis: horizontal ? "y" : "x", scales: { x: { ...axis }, y: { ...axis } } }
    });
  }

  function doughnut(id, labels, values, colors) {
    new Chart(document.getElementById(id), {
      type: "doughnut",
      data: { labels, datasets: [{ data: values, backgroundColor: colors, borderColor: "#0d1117", borderWidth: 2 }] },
      options: { ...base, cutout: "62%", plugins: { ...base.plugins, legend: { display: true, position: "right", labels: { color: "#c3cad5", boxWidth: 10 } } } }
    });
  }

  function kpis() {
    const sites = data.sites;
    const verified = sites.filter(s => s.confidence === "verified").length;
    const items = [
      { value: sites.length, label: "Site records in dataset" },
      { value: new Set(sites.flatMap(s => s.minerals)).size, label: "Mineral categories represented" },
      { value: new Set(sites.map(s => s.district)).size, label: `Districts with records (of ${data.districts.length})` },
      { value: verified, label: "Records verified against a source" }
    ];
    document.getElementById("kpis").innerHTML = items.map(k => `
      <div class="kpi"><div class="stat__value">${k.value}</div><div class="stat__label">${util.esc(k.label)}</div></div>`).join("");
  }

  function table() {
    const rows = [...data.sites].sort((a, b) => a.name.localeCompare(b.name));
    document.getElementById("site-table").innerHTML = `
      <thead><tr><th>Site</th><th>Minerals</th><th>District</th><th>Status</th><th>Confidence</th></tr></thead>
      <tbody>${rows.map(s => `
        <tr data-site="${s.id}">
          <td>${util.esc(s.name)}</td>
          <td>${s.minerals.map(m => util.esc(data.mineralById[m].label)).join(", ")}</td>
          <td>${util.esc(data.districtById[s.district].name)}</td>
          <td>${s.status ? util.esc(s.status.split(/[.(]/)[0].trim()) : '<span style="color:var(--text-3)">—</span>'}</td>
          <td>${util.confidenceBadge(s.confidence)}</td>
        </tr>`).join("")}
      </tbody>`;
    document.getElementById("site-table").addEventListener("click", e => {
      const tr = e.target.closest("[data-site]");
      if (!tr) return;
      IB.router.go("explore");
      IB.app.dismissIntro();
      store.select("site", tr.dataset.site);
    });
  }

  function build() {
    if (built || !window.Chart) return;
    built = true;
    Chart.defaults.font.family = "'IBM Plex Mono', ui-monospace, monospace";
    Chart.defaults.color = "#c3cad5";

    kpis();

    const byMineral = util.countBy(data.sites, s => s.minerals);
    const minerals = data.minerals.filter(m => byMineral.get(m.id));
    bar("chart-minerals", minerals.map(m => m.label), minerals.map(m => byMineral.get(m.id)), minerals.map(m => m.color));

    const byDistrict = [...util.countBy(data.sites, s => s.district)].sort((a, b) => b[1] - a[1]);
    bar("chart-districts", byDistrict.map(([id]) => data.districtById[id].name), byDistrict.map(([, n]) => n), "#e0a458", true);

    const byConf = util.countBy(data.sites, s => s.confidence);
    const conf = data.confidence.filter(c => byConf.get(c.id));
    doughnut("chart-confidence", conf.map(c => c.label), conf.map(c => byConf.get(c.id)), conf.map(c => c.color));

    const byStatus = util.countBy(data.sites, s => s.status ? s.status.split(/[.(:]/)[0].trim() : "Unknown / not sourced");
    const statusPalette = ["#3fb68b", "#4f8cff", "#a77bff", "#2bb3c0", "#e0a458", "#6b7280"];
    const statuses = [...byStatus.keys()];
    doughnut("chart-status", statuses, statuses.map(k => byStatus.get(k)), statuses.map((k, i) => k.startsWith("Unknown") ? "#3a4250" : statusPalette[i % statusPalette.length]));

    table();
  }

  function init() {
    store.on("view:changed", view => { if (view === "dashboard") build(); });
  }

  return { init };
})();
