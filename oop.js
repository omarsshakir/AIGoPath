/* =========================================================
   AlgoPath — Objects & Data Model (LIST PAGE)
   Renders the searchable/filterable grid of concepts.
   Concept DATA lives in oop-data.js.
   Clicking a concept opens oop-concept.html?id=<id> — its OWN
   page — so the browser Back button returns here to the list
   instead of jumping to the site homepage.

   This is the same engine as fundamentals.js, pointed at a
   different data set and a different detail page.
   ========================================================= */
(function () {
  "use strict";

  const CONCEPTS = window.OOP_CONCEPTS || [];

  /* ---------------- Rendering ---------------- */
  const grid = document.getElementById("fc-grid");
  const chipsBox = document.getElementById("fc-chips");
  const countEl = document.getElementById("fc-count");
  const searchInput = document.getElementById("fc-search");
  if (!grid) return;

  if (countEl) countEl.textContent = CONCEPTS.length + " Concepts";

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---- Smart, typo-tolerant search ---- */
  function normalize(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }
  // Levenshtein edit distance (how many single-character edits between two words).
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = [];
    for (let j = 0; j <= n; j++) dp[j] = j;
    for (let i = 1; i <= m; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= n; j++) {
        const tmp = dp[j];
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        prev = tmp;
      }
    }
    return dp[n];
  }
  // Relevance score: lower = better match; 9999 means "no match". Tolerates typos.
  function scoreConcept(query, c) {
    const q = normalize(query);
    if (!q) return 0;
    const nameN = normalize(c.name);
    const hay = normalize(c.name + " " + c.stands + " " + c.tag + " " + c.blurb);
    if (hay.indexOf(q) !== -1) return nameN.indexOf(q) !== -1 ? 0 : 1; // exact substring
    const tokens = q.split(" ");
    const words = hay.split(" ");
    let total = 0;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (!t) continue;
      let best = Infinity;
      for (let k = 0; k < words.length; k++) {
        const w = words[k];
        if (!w || w.length < 3) continue;                                            // ignore tiny stopwords (a, in, of, to...)
        if (w.indexOf(t) !== -1) { best = Math.min(best, 0.5); continue; }          // word contains the typed text
        if (t.length >= 3 && t.indexOf(w) !== -1) { best = Math.min(best, 0.7); continue; } // typed text contains the word
        const base = Math.min(t.length, w.length);
        if (base < 3) continue;                                                       // too short to fuzzy-match safely
        const d = lev(t, w);                                                          // allow typos, scaled to word length
        const maxD = base <= 4 ? 1 : (base <= 7 ? 2 : Math.floor(base * 0.4));
        if (d <= maxD && d < base) best = Math.min(best, 1 + d);
      }
      if (best === Infinity) return 9999; // this word matched nothing -> reject
      total += best;
    }
    return 5 + total; // fuzzy matches rank below exact substring matches
  }

  // Category filter chips
  const categories = ["All"].concat(Array.from(new Set(CONCEPTS.map((c) => c.tag))));
  let activeCat = "All";

  function renderChips() {
    chipsBox.innerHTML = categories
      .map((cat) => '<button class="fc-chip' + (cat === activeCat ? " is-active" : "") +
        '" data-cat="' + escapeHtml(cat) + '">' + escapeHtml(cat) + "</button>")
      .join("");
  }

  function renderCards() {
    const q = searchInput ? searchInput.value.trim() : "";
    let list;
    if (q) {
      // Search across ALL concepts (so a category filter never hides a match), ranked by relevance.
      list = CONCEPTS
        .map((c) => ({ c: c, s: scoreConcept(q, c) }))
        .filter((x) => x.s < 9999)
        .sort((a, b) => a.s - b.s)
        .map((x) => x.c);
    } else {
      list = activeCat === "All" ? CONCEPTS : CONCEPTS.filter((c) => c.tag === activeCat);
    }
    if (list.length === 0) {
      grid.innerHTML = '<div class="fc-noresult">No concepts match “' + escapeHtml(q) +
        '”.<br>Try a simpler word like “class”, “operator”, or “iteration”.</div>';
      return;
    }
    grid.innerHTML = list
      .map((c) =>
        '<a class="fc-card" href="oop-concept.html?id=' + encodeURIComponent(c.id) + '">' +
          '<div class="fc-card-top">' +
            '<span class="fc-card-name">' + escapeHtml(c.name) + "</span>" +
            '<span class="fc-card-tag">' + escapeHtml(c.tag) + "</span>" +
          "</div>" +
          '<span class="fc-card-stands">' + escapeHtml(c.name.replace(/\(\)$/, "")) + " → " + escapeHtml(c.stands) + "</span>" +
          '<span class="fc-card-blurb">' + escapeHtml(c.blurb) + "</span>" +
          '<span class="fc-card-open">Explore →</span>' +
        "</a>")
      .join("");
  }

  /* ---------------- Events ---------------- */
  chipsBox.addEventListener("click", (e) => {
    const chip = e.target.closest(".fc-chip");
    if (!chip) return;
    activeCat = chip.dataset.cat;
    if (searchInput) searchInput.value = ""; // picking a category clears the search
    renderChips();
    renderCards();
  });

  if (searchInput) searchInput.addEventListener("input", renderCards);

  renderChips();
  renderCards();
})();
