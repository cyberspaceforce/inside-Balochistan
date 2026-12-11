/** GitHub star button: fills in the repo's live star count (cached for the session). */
window.IB = window.IB || {};

IB.ghStars = (function () {
  const REPO = "cyberspaceforce/inside-Balochistan";
  const CACHE_KEY = "ib_gh_stars";

  function show(n) {
    const el = document.querySelector("#gh-star .gh-star__count");
    if (!el || typeof n !== "number") return;
    el.textContent = n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n);
    el.hidden = false;
    document.getElementById("gh-star").title = `${n.toLocaleString("en")} stars on GitHub`;
  }

  function init() {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached !== null) return show(Number(cached));
    } catch (e) { /* storage blocked */ }

    fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: "application/vnd.github+json" } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d || typeof d.stargazers_count !== "number") return;
        try { sessionStorage.setItem(CACHE_KEY, String(d.stargazers_count)); } catch (e) { /* ignore */ }
        show(d.stargazers_count);
      })
      .catch(() => {});
  }

  return { init };
})();
