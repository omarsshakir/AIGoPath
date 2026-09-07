/* ============================================================
   AlgoPath — Light / Dark theme toggle
   ------------------------------------------------------------
   Dark is the default (no attribute on <html>) and is untouched.
   Light is opt-in via a data-theme="light" attribute, applied
   here and persisted in localStorage so it survives navigation
   between pages. The matching anti-flash snippet inline in each
   page's <head> applies the stored choice before CSS paints, so
   there's no flash of the wrong theme on load.

   This file also drives the premium animated toggle button
   (the moon/sun SVG in the header — see ".theme-toggle" and
   friends in style.css for the actual animation):
     - keeps the switch's aria-checked/aria-label in sync
     - briefly adds .theme-transitioning to <html> so the page's
       own colors crossfade in step with the icon's moon<->sun
       morph, instead of snapping instantly
     - (re)triggers the button's one-shot sparkle-burst animation
     - skips all of the above under prefers-reduced-motion, so the
       theme still switches instantly with no motion

   All animation timing is read from the --ttg-duration CSS custom
   property (defined once, in style.css), so retiming the
   animation there is all that's ever needed — nothing here has to
   change to stay in sync.
   ============================================================ */
(function () {
  var STORAGE_KEY = "algopath-theme";

  // Fallback used only if --ttg-duration is ever missing entirely.
  var FALLBACK_DURATION_MS = 700;

  function currentTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
    } catch (e) {
      return "dark";
    }
  }

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  // Reads the live --ttg-duration value (e.g. "700ms" or "0.7s") off
  // <html> so this file and style.css can never drift out of sync.
  function toggleDurationMs() {
    var raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--ttg-duration")
      .trim();
    var value = parseFloat(raw);
    if (!value) return FALLBACK_DURATION_MS;
    return raw.indexOf("ms") !== -1 ? value : value * 1000;
  }

  function applyTheme(theme) {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    var toggle = document.getElementById("themeToggle");
    if (toggle) {
      // role="switch" pairs with aria-checked, not aria-pressed.
      toggle.setAttribute("aria-checked", theme === "light" ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      );
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(currentTheme());

    var toggle = document.getElementById("themeToggle");
    if (!toggle) return;

    toggle.addEventListener("click", function () {
      var reduceMotion = prefersReducedMotion();
      var html = document.documentElement;
      var next = currentTheme() === "light" ? "dark" : "light";

      if (!reduceMotion) {
        // Sweep the page's own colors in sync with the icon morph.
        // Scoped to a short-lived class so the (fairly broad) transition
        // selector only ever costs anything during an actual switch.
        html.classList.add("theme-transitioning");
        window.setTimeout(function () {
          html.classList.remove("theme-transitioning");
        }, toggleDurationMs());

        // Play the sparkle burst. Remove-then-reflow-then-add so the
        // animation restarts cleanly even on rapid repeat clicks
        // (re-adding a class a browser already sees as "present" is a
        // no-op and would silently skip the animation otherwise).
        toggle.classList.remove("ttg-burst");
        void toggle.offsetWidth; // force a reflow between remove and add
        toggle.classList.add("ttg-burst");
        window.setTimeout(function () {
          toggle.classList.remove("ttg-burst");
        }, 700);
      }

      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
      applyTheme(next);
    });
  });
})();
