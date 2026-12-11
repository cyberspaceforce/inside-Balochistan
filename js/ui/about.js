/** Data & Sources page: methodology, confidence scale, providers and limitations. */
window.IB = window.IB || {};

IB.about = (function () {
  const { util, data } = IB;

  function init() {
    document.getElementById("about-body").innerHTML = `
      <article class="prose">
        <p class="eyebrow">Methodology</p>
        <h1>Data &amp; sources</h1>
        <p>Inside Balochistan is a public-interest research platform. Every record says where its information should come from and how far it has been confirmed. Where information is missing, the platform says so instead of estimating.</p>

        <h2>Confidence scale</h2>
        <div class="conf-table">
          ${data.confidence.map(c => `<div>${util.confidenceBadge(c.id)}<span>${util.esc(c.description)}</span></div>`).join("")}
        </div>

        <h2>Current state of the data</h2>
        <ul>
          <li><strong>Site records (${data.sites.length})</strong>: ${data.sites.filter(s => s.researched).length} have been desk-researched from cited secondary sources (operator, ownership, status, conflicts). The rest are illustrative placeholders. Coordinates are approximate placements, not surveyed locations or licence boundaries.</li>
          <li><strong>Military installations (${data.installations.length})</strong>: fixed, documented installations and historical sites only, at town or district level. Operations, deployments and checkpoints are out of scope by design. See <a href="#research">Research → Method &amp; ethics</a>.</li>
          <li><strong>Districts (${data.districts.length})</strong> list headquarters towns with approximate coordinates. Population and area stay empty until they are integrated from PBS 2023 census tables.</li>
          <li><strong>Production, royalties and investment</strong>: none are shown. They will be added only from verifiable primary sources.</li>
          <li><strong>Boundaries</strong> are loaded live from geoBoundaries (CC BY 4.0). Their district edition may predate recent district splits.</li>
        </ul>

        <h2>Priority sources to integrate</h2>
        <ul>
          <li>Geological Survey of Pakistan: mineral occurrence maps and memoirs</li>
          <li>Pakistan Bureau of Statistics: 2023 census district tables and mineral production statistics</li>
          <li>Balochistan Mines &amp; Minerals Development Department: lease and licence records</li>
          <li>Company disclosures from listed operators (annual reports, technical reports)</li>
          <li>Environmental Impact Assessments filed with the Balochistan EPA</li>
          <li>Peer-reviewed geology literature and reputable investigative reporting</li>
        </ul>

        <h2>Map providers</h2>
        <ul>
          <li>Satellite: Esri World Imagery (with Esri reference labels)</li>
          <li>Terrain: OpenTopoMap · Dark: Esri Dark Gray Canvas</li>
        </ul>
        <p>Providers are defined in one file (<code>js/map/providers.js</code>), so they can be swapped without touching the rest of the app. Check each provider's terms before public deployment.</p>

        <h2>How to contribute a verified record</h2>
        <ol>
          <li>Find the primary document and add its URL to the record's <code>sources</code>.</li>
          <li>Set <code>confidence</code> to the matching level and <code>lastVerified</code> to today's date (ISO format).</li>
          <li>Replace approximate coordinates only with coordinates taken from that source, and set <code>coordPrecision</code> to match.</li>
        </ol>
      </article>`;
  }

  return { init };
})();
