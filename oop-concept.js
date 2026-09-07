/* =========================================================
   AlgoPath — Objects & Data Model (SINGLE CONCEPT PAGE)
   Its own page (oop-concept.html?id=<id>) so the browser Back
   button returns to the Objects list, not the homepage.
   Concept DATA comes from oop-data.js.

   Same renderer as concept.js, pointed at a different data set.
   ========================================================= */
(function () {
  "use strict";

  const LIST_URL = "python-objects.html";
  const CONCEPTS = window.OOP_CONCEPTS || [];
  const detailView = document.getElementById("fc-detail");
  if (!detailView) return;

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Python syntax highlighter — VS Code Dark+ colour scheme
     (identical to the one used on the level playground terminals). */
  function syntaxHighlightPython(line) {
    const KW = new Set([
      'False','None','True','and','as','assert','async','await','break',
      'class','continue','def','del','elif','else','except','finally',
      'for','from','global','if','import','in','is','lambda','nonlocal',
      'not','or','pass','raise','return','try','while','with','yield'
    ]);
    const BUILTIN = new Set([
      'abs','all','any','ascii','bin','bool','bytearray','bytes','callable',
      'chr','classmethod','compile','complex','delattr','dict','dir','divmod',
      'enumerate','eval','exec','filter','float','format','frozenset','getattr',
      'globals','hasattr','hash','help','hex','id','input','int','isinstance',
      'issubclass','iter','len','list','locals','map','max','memoryview','min',
      'next','object','oct','open','ord','pow','print','property','range',
      'repr','reversed','round','set','setattr','slice','sorted','staticmethod',
      'str','sum','super','tuple','type','vars','zip',
      'ArithmeticError','AssertionError','AttributeError','BaseException',
      'BufferError','ChildProcessError','ConnectionError','DeprecationWarning',
      'EOFError','EnvironmentError','Exception','FileExistsError',
      'FileNotFoundError','FloatingPointError','FutureWarning','GeneratorExit',
      'IOError','ImportError','ImportWarning','IndentationError','IndexError',
      'InterruptedError','IsADirectoryError','KeyError','KeyboardInterrupt',
      'LookupError','MemoryError','ModuleNotFoundError','NameError',
      'NotADirectoryError','NotImplemented','NotImplementedError','OSError',
      'OverflowError','PermissionError','RecursionError','ReferenceError',
      'RuntimeError','RuntimeWarning','StopAsyncIteration','StopIteration',
      'SyntaxError','SyntaxWarning','SystemError','SystemExit','TabError',
      'TimeoutError','TypeError','UnboundLocalError','UnicodeDecodeError',
      'UnicodeEncodeError','UnicodeError','UnicodeWarning','UserWarning',
      'ValueError','Warning','ZeroDivisionError'
    ]);
    const C = {
      kw:  '#569CD6', str: '#CE9178', num: '#B5CEA8', cmt: '#6A9955',
      fn:  '#DCDCAA', tp:  '#4EC9B0', slf: '#9CDCFE', dec: '#C586C0', def: '#D4D4D4',
    };
    function esc(t) { return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
    function tok(c, t, ital) {
      return '<span style="color:' + c + (ital ? ';font-style:italic' : '') + '">' + esc(t).replace(/ /g,'&nbsp;') + '</span>';
    }
    let out = '', i = 0;
    const s = line, n = line.length;
    let defNext = false, clsNext = false;
    while (i < n) {
      const ch = s[i];
      if (ch === ' ') { out += '&nbsp;'; i++; continue; }
      if (ch === '#') { out += tok(C.cmt, s.slice(i), true); break; }
      {
        let pl = 0;
        const isQuote = (c) => c === '"' || c === "'";
        if (/[fFbBrRuU]/.test(ch)) {
          if (isQuote(s[i+1])) pl = 1;
          else if (/[fFbBrRuU]/.test(s[i+1]||'') && isQuote(s[i+2])) pl = 2;
        }
        const qi = i + pl;
        if (pl > 0 || isQuote(ch)) {
          if (isQuote(s[qi])) {
            const q = s[qi];
            const triple = s.slice(qi, qi+3) === q.repeat(3);
            const close = triple ? q.repeat(3) : q;
            let j = qi + close.length;
            while (j < n) {
              if (s[j] === '\\') { j += 2; continue; }
              if (s.slice(j, j + close.length) === close) { j += close.length; break; }
              j++;
            }
            out += tok(C.str, s.slice(i, j));
            i = j; defNext = clsNext = false; continue;
          }
        }
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(s[i+1]||''))) {
        let j = i;
        if (ch === '0' && /[xXoObB]/.test(s[i+1]||'')) {
          j += 2; while (j < n && /[0-9a-fA-F_]/.test(s[j])) j++;
        } else {
          while (j < n && /[0-9_]/.test(s[j])) j++;
          if (j < n && s[j] === '.') { j++; while (j < n && /[0-9_]/.test(s[j])) j++; }
          if (j < n && /[eE]/.test(s[j])) {
            j++;
            if (j < n && /[+-]/.test(s[j])) j++;
            while (j < n && /[0-9_]/.test(s[j])) j++;
          }
          if (j < n && /[jJ]/.test(s[j])) j++;
        }
        out += tok(C.num, s.slice(i, j));
        i = j; defNext = clsNext = false; continue;
      }
      if (ch === '@') {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_.]/.test(s[j])) j++;
        out += tok(C.dec, s.slice(i, j));
        i = j; continue;
      }
      if (/[a-zA-Z_]/.test(ch)) {
        let j = i;
        while (j < n && /[a-zA-Z0-9_]/.test(s[j])) j++;
        const w = s.slice(i, j);
        if (defNext)          { out += tok(C.fn,  w); defNext = false; }
        else if (clsNext)     { out += tok(C.tp,  w); clsNext = false; }
        else if (KW.has(w))   {
          out += tok(C.kw, w);
          if (w === 'def')   defNext = true;
          if (w === 'class') clsNext = true;
        }
        else if (w === 'self' || w === 'cls') { out += tok(C.slf, w); }
        else if (BUILTIN.has(w))              { out += tok(C.tp,  w); }
        else                                  { out += tok(C.def, w); }
        i = j; continue;
      }
      out += esc(ch); i++;
    }
    return out;
  }

  function highlightCode(code) {
    return String(code).split("\n").map(syntaxHighlightPython).join("\n");
  }

  function exampleHTML(ex) {
    const outHTML = escapeHtml(ex.output).replace(/\n/g, "<br>");
    return (
      '<div class="fc-demo">' +
        '<div class="fc-demo-label">' + escapeHtml(ex.label) + "</div>" +
        '<div class="code-display-box">' +
          '<div class="code-display-topbar fc-codebar">' +
            '<span class="window-dot dot-red"></span>' +
            '<span class="window-dot dot-yellow"></span>' +
            '<span class="window-dot dot-green"></span>' +
            '<span class="code-filename">example.py</span>' +
            '<button class="fc-copy" type="button">Copy</button>' +
          "</div>" +
          '<pre class="python-code"><code>' + highlightCode(ex.code) + "</code></pre>" +
          '<div class="vsc-terminal" style="display:none;">' +
            '<div class="vsc-terminal-bar"><div class="vsc-terminal-tabs">' +
              '<span class="vsc-terminal-dot vsc-dot-red"></span>' +
              '<span class="vsc-terminal-dot vsc-dot-yellow"></span>' +
              '<span class="vsc-terminal-dot vsc-dot-green"></span>' +
              '<span class="vsc-terminal-tab-label">TERMINAL</span></div>' +
              '<span class="vsc-terminal-cmd">python&nbsp;example.py</span></div>' +
            '<div class="vsc-terminal-body">' +
              '<div class="vsc-terminal-prompt-row"><span class="vsc-term-ps">PS</span>' +
                '<span class="vsc-term-path">&nbsp;C:\\AlgoPath&gt;</span>' +
                '<span class="vsc-term-cmd">&nbsp;python example.py</span></div>' +
              '<div class="vsc-terminal-output">' + outHTML + "</div>" +
              '<div class="vsc-terminal-cursor-row"><span class="vsc-term-ps">PS</span>' +
                '<span class="vsc-term-path">&nbsp;C:\\AlgoPath&gt;</span>' +
                '<span class="vsc-terminal-cursor">▋</span></div>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<button class="fc-run" type="button">▶ Run Code</button>' +
      "</div>"
    );
  }

  function conceptURL(id) {
    return "oop-concept.html?id=" + encodeURIComponent(id);
  }

  function renderDetail(concept) {
    const idx = CONCEPTS.indexOf(concept);
    const prev = CONCEPTS[idx - 1];
    const next = CONCEPTS[idx + 1];
    const standsName = concept.name.replace(/\(\)$/, "");

    document.title = concept.name + " — Objects & Data Model — AlgoPath";

    detailView.innerHTML =
      '<a class="fc-back" href="' + LIST_URL + '">← All concepts</a>' +
      '<div class="fc-detail-head">' +
        '<span class="fc-detail-name">' + escapeHtml(concept.name) + "</span>" +
        '<span class="fc-detail-tag">' + escapeHtml(concept.tag) + "</span>" +
      "</div>" +
      '<p class="fc-detail-stands"><strong>' + escapeHtml(standsName) + "</strong> stands for <strong>" + escapeHtml(concept.stands) + "</strong></p>" +

      '<div class="fc-section">' +
        '<h3><span class="fc-ico">💡</span> What is it?</h3>' +
        "<p>" + escapeHtml(concept.what) + "</p>" +
        "<p><strong>Why does Python have it?</strong> " + escapeHtml(concept.why) + "</p>" +
      "</div>" +

      '<div class="fc-section">' +
        '<h3><span class="fc-ico">🛠️</span> How &amp; when to use it</h3>' +
        "<p><strong>How:</strong> " + escapeHtml(concept.how) + "</p>" +
        "<p><strong>When:</strong> " + escapeHtml(concept.when) + "</p>" +
      "</div>" +

      '<div class="fc-section">' +
        '<h3><span class="fc-ico">⚠️</span> Common beginner mistakes</h3>' +
        '<ul class="fc-mistakes">' + concept.mistakes.map((m) => "<li>" + escapeHtml(m) + "</li>").join("") + "</ul>" +
      "</div>" +

      '<div class="fc-section">' +
        '<h3><span class="fc-ico">▶️</span> Try it yourself</h3>' +
        concept.examples.map(exampleHTML).join("") +
      "</div>" +

      '<div class="fc-pager">' +
        (prev
          ? '<a class="fc-pager-btn" href="' + conceptURL(prev.id) + '">' +
              '<span class="fc-pg-label">← Previous</span>' +
              '<span class="fc-pg-name">' + escapeHtml(prev.name) + "</span></a>"
          : '<button class="fc-pager-btn" disabled><span class="fc-pg-label">← Previous</span><span class="fc-pg-name">—</span></button>') +
        (next
          ? '<a class="fc-pager-btn" href="' + conceptURL(next.id) + '">' +
              '<span class="fc-pg-label">Next →</span>' +
              '<span class="fc-pg-name">' + escapeHtml(next.name) + "</span></a>"
          : '<button class="fc-pager-btn" disabled><span class="fc-pg-label">Next →</span><span class="fc-pg-name">—</span></button>') +
      "</div>";

    detailView.classList.add("is-open");
  }

  function renderNotFound(id) {
    document.title = "Concept not found — AlgoPath";
    detailView.innerHTML =
      '<a class="fc-back" href="' + LIST_URL + '">← All concepts</a>' +
      '<div class="fc-section">' +
        '<h3><span class="fc-ico">🤔</span> Concept not found</h3>' +
        "<p>We couldn't find a concept called <code>" + escapeHtml(id || "") + "</code>.</p>" +
        '<p><a class="fc-card-open" href="' + LIST_URL + '">Browse all concepts →</a></p>' +
      "</div>";
    detailView.classList.add("is-open");
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
    ta.remove();
  }

  // Run / Copy inside the showcase (event delegation)
  detailView.addEventListener("click", (e) => {
    const runBtn = e.target.closest(".fc-run");
    if (runBtn) {
      const box = runBtn.previousElementSibling; // .code-display-box
      const term = box && box.querySelector(".vsc-terminal");
      if (term) {
        term.style.display = "block";
        runBtn.textContent = "✓ Output shown";
        setTimeout(() => { runBtn.textContent = "▶ Run Again"; }, 1200);
      }
      return;
    }
    const copyBtn = e.target.closest(".fc-copy");
    if (copyBtn) {
      const codeEl = copyBtn.closest(".code-display-box").querySelector("code");
      // The syntax highlighter renders spaces as literal &nbsp; entities so the
      // browser doesn't collapse indentation; .textContent resolves those back
      // to real U+00A0 non-breaking-space characters, not regular spaces. Left
      // uncorrected, pasted code looks identical on screen but fails to parse
      // in a real interpreter/editor ("invalid character in identifier").
      const text = codeEl ? codeEl.textContent.replace(/\u00a0/g, " ") : "";
      const done = () => {
        copyBtn.textContent = "✓ Copied";
        copyBtn.classList.add("is-copied");
        setTimeout(() => { copyBtn.textContent = "Copy"; copyBtn.classList.remove("is-copied"); }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    }
  });

  /* ---------------- Boot ---------------- */
  const id = new URLSearchParams(window.location.search).get("id");
  const concept = CONCEPTS.find((c) => c.id === id);
  if (concept) {
    renderDetail(concept);
  } else {
    renderNotFound(id);
  }
})();
