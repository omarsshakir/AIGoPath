/* =========================================================
   AlgoPath Exam Hall — page logic.

   Built ON the Bug Bounty machinery rather than beside it: the
   same Pyodide worker file, the same editor shell, the same
   panel CSS. What changes is the goal. Bug Bounty asks you to
   repair a program and grades the repair. The Exam Hall shows
   you a working program and asks whether you know what it does.

   THE ONE RULE THAT MAKES IT AN EXAM
   ----------------------------------
   The interpreter is SEALED until you commit to an answer.
   A question like "what does this print?" answers itself the
   moment you press Run, so running first isn't studying — it's
   copying. So the order is fixed:

       predict  →  answer  →  then run, edit, break, verify

   Once you've answered, the editor unlocks completely and the
   explanation is on screen: that is the moment when pulling a
   dunder method out and re-running actually teaches you
   something, because you now have a claim to test.

   There is still an escape hatch — "Reveal output" — for when
   someone is genuinely stuck rather than lazy. It costs the
   point: the question still gets answered and explained, but it
   no longer counts toward the unaided score, and it is marked
   as revealed everywhere so revision knows to come back to it.
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const STORAGE_KEY = "algopath-exam-v1";
  const ENGINE_STARTED_KEY = "algopath-exam-engine-started";
  const RUN_TIMEOUT_MS = 8000;

  const questions = (window.EXAM_QUESTIONS || []).slice();
  const total = questions.length;

  const $ = (id) => document.getElementById(id);

  const heroCountEl = $("ex-count");
  if (heroCountEl) heroCountEl.textContent = total + " Questions";

  const dom = {
    gateSection: $("ex-gate-section"),
    gate: $("ex-gate"),
    loading: $("ex-loading"),
    loadError: $("ex-load-error"),
    loadErrorText: $("ex-load-error-text"),
    startBtn: $("ex-start-btn"),
    retryBtn: $("ex-retry-btn"),
    examSection: $("exam"),

    /* sidebar */
    cardList: $("ex-card-list"),
    filters: $("ex-filters"),
    empty: $("ex-empty"),
    progressValue: $("ex-progress-value"),
    scoreBar: $("ex-score-bar"),
    summaryAnswered: $("ex-summary-answered"),
    summaryAccuracy: $("ex-summary-accuracy"),
    progressBtn: $("ex-progress-btn"),

    /* question panel */
    title: $("ex-title"),
    difficulty: $("ex-difficulty"),
    description: $("ex-description"),
    concepts: $("ex-concepts"),
    editorShell: $("ex-editor-shell"),
    editorTextarea: $("ex-editor"),
    lockBadge: $("ex-lock-badge"),
    runBtn: $("ex-run-btn"),
    resetBtn: $("ex-reset-btn"),
    revealBtn: $("ex-reveal-btn"),
    sealNote: $("ex-seal-note"),
    sealNoteText: $("ex-seal-note-text"),
    sealNoteIcon: $("ex-seal-note-icon"),
    terminalOutput: $("ex-terminal-output"),
    questionText: $("ex-question-text"),
    options: $("ex-options"),
    submitBtn: $("ex-submit-btn"),
    nextBtn: $("ex-next-btn"),
    verdict: $("ex-verdict"),
    verdictTitle: $("ex-verdict-title"),
    verdictBody: $("ex-verdict-body"),
    dirtyNote: $("ex-dirty-note"),

    /* progress dashboard */
    modal: $("ex-modal"),
    modalPanel: $("ex-modal-panel"),
    modalClose: $("ex-modal-close"),
    modalBackdrop: $("ex-modal-backdrop"),
    ringFill: $("ex-ring-fill"),
    ringPct: $("ex-ring-pct"),
    ringSub: $("ex-ring-sub"),
    stats: $("ex-stats"),
    map: $("ex-map"),
    diffBars: $("ex-diff-bars"),
    topicBars: $("ex-topic-bars"),
  };

  /* ---------- topic grouping -------------------------------------------
     Questions carry fine-grained concept tags — 58 distinct ones — which
     is the right grain for a chip under the title and far too fine for a
     progress chart. Each question is folded into one topic by the first
     rule that matches its tags, most specific rule first, so a question
     about ABCs lands under metaprogramming rather than under "classes"
     merely because it also happens to mention a class. */
  const TOPIC_RULES = [
    ["Metaprogramming & ABCs",     /metaclass|abstract|\babc\b|__init_subclass__|dataclass|__mro__/i],
    ["Async Protocols",            /async|await|__a(enter|exit|iter|next)/i],
    ["Attributes & Descriptors",   /__(get|set|del)attr|__getattribute__|__dir__|__slots__|descriptor|propert|attribute/i],
    ["Callables & Context",        /__call__|__enter__|__exit__|context manager|callable/i],
    ["Hashing & Truthiness",       /__hash__|hashab|__bool__|truth/i],
    ["Containers & Iteration",     /__(get|set|del)item__|__len__|__contains__|__iter__|__next__|__reversed__|slice|sequence|container|generator|iterat|stopiteration/i],
    ["Operators",                  /__(add|radd|iadd|sub|rsub|mul|rmul|truediv|floordiv|mod|pow|matmul|neg|pos|abs|invert|lt|le|gt|ge|eq|ne)__|operator|arithmetic|comparison|unary|reflected|in-place|notimplemented|total_ordering/i],
    ["Representation",             /__str__|__repr__|__format__|represent/i],
    ["Duck Typing & Polymorphism", /duck|polymorph|protocol|interface/i],
  ];
  const TOPIC_FALLBACK = "Classes & Instances";

  function topicOf(q) {
    const hay = (q.concepts || []).join(" | ");
    for (let i = 0; i < TOPIC_RULES.length; i++) {
      if (TOPIC_RULES[i][1].test(hay)) return TOPIC_RULES[i][0];
    }
    return TOPIC_FALLBACK;
  }
  questions.forEach((q) => { q._topic = topicOf(q); });

  /* ---------- progress persistence -------------------------------------
     Its own key. It never touches the course's algopath-progress-v1 or
     Bug Bounty's algopath-bugbounty-v1. Three sets are kept:

       correct   — answered right
       attempted — answered at all, so a miss reads as *seen* rather than
                   as untouched, which is the more useful thing to know
                   when revising
       revealed  — the interpreter was unsealed before answering, so the
                   question is excluded from the unaided score

     Older saves have no `revealed` key; it simply starts empty. */
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      const set = (v) => new Set(Array.isArray(v) ? v : []);
      return { correct: set(data.correct), attempted: set(data.attempted), revealed: set(data.revealed) };
    } catch {
      return { correct: new Set(), attempted: new Set(), revealed: new Set() };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        correct: Array.from(correct),
        attempted: Array.from(attempted),
        revealed: Array.from(revealed),
      }));
    } catch {
      /* private browsing or storage disabled — progress just won't persist */
    }
  }

  const stored = loadProgress();
  const correct = stored.correct;
  const attempted = stored.attempted;
  const revealed = stored.revealed;

  const unaidedCount = () => {
    let n = 0;
    correct.forEach((id) => { if (!revealed.has(id)) n += 1; });
    return n;
  };

  /* ---------- editor: real CodeMirror, or a plain textarea if the CDN
     script failed to load ---------- */
  let cm = null;

  function initEditor() {
    if (!window.CodeMirror) return;
    try {
      cm = window.CodeMirror.fromTextArea(dom.editorTextarea, {
        mode: "python",
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        indentWithTabs: false,
        viewportMargin: Infinity,
        styleActiveLine: true,
        matchBrackets: true,
        cursorBlinkRate: 530,
      });
      cm.on("change", markDirty);
    } catch {
      cm = null;
    }
  }

  const getCode = () => (cm ? cm.getValue() : dom.editorTextarea.value);

  function setCode(value) {
    if (cm) cm.setValue(value);
    else dom.editorTextarea.value = value;
  }

  /* readOnly: true rather than "nocursor" — the text stays selectable and
     copyable while sealed, which is what you want when you are reading it
     closely. It just cannot be changed, and it cannot be run. */
  function setEditorReadOnly(ro) {
    if (cm) cm.setOption("readOnly", ro);
    else dom.editorTextarea.readOnly = ro;
    dom.editorShell.classList.toggle("is-sealed", ro);
  }

  function markDirty() {
    if (!currentQuestion) return;
    dom.dirtyNote.classList.toggle("is-visible", getCode() !== currentQuestion.code);
  }

  /* ---------- worker lifecycle (shares Bug Bounty's worker file) --------
     Same file, same Pyodide build, so the browser serves it from cache if
     the learner has already opened the debugging arena this session. */
  let worker = null;
  let workerReady = false;
  let runCounter = 0;
  let pendingRunId = null;
  let watchdogTimer = null;

  function initWorker() {
    return new Promise((resolve, reject) => {
      worker = new Worker("bug-bounty-worker.js");
      worker.onmessage = (event) => handleWorkerMessage(event, resolve, reject);
      worker.onerror = (err) => reject(new Error(err.message || "Worker failed to start."));
      worker.postMessage({ type: "init" });
    });
  }

  function handleWorkerMessage(event, initResolve, initReject) {
    const msg = event.data || {};

    if (msg.type === "ready") {
      workerReady = true;
      if (initResolve) initResolve();
      return;
    }
    if (msg.type === "init-error") {
      workerReady = false;
      if (initReject) initReject(new Error(msg.message || "Pyodide failed to load."));
      return;
    }
    if (msg.type === "result" && msg.runId === pendingRunId) {
      clearTimeout(watchdogTimer);
      pendingRunId = null;
      if (isUnsealed()) dom.runBtn.disabled = false;
      renderRunResult(msg);
    }
  }

  function restartWorker() {
    workerReady = false;
    if (worker) {
      try { worker.terminate(); } catch { /* already gone */ }
    }
    return initWorker();
  }

  /* ---------- helpers ---------- */
  const difficultyClass = (d) => "diff-" + String(d || "").toLowerCase();

  function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value === undefined || value === null ? "" : value);
    return div.innerHTML;
  }

  let currentQuestion = null;
  let selectedIndex = null;
  let locked = false;          // this question has been submitted
  let activeFilter = "all";

  /* A question's interpreter is unsealed once it has been answered, or
     once the learner has spent the point to reveal it. */
  const isUnsealed = () =>
    !!currentQuestion && (locked || attempted.has(currentQuestion.id) || revealed.has(currentQuestion.id));

  function stateOf(id) {
    if (correct.has(id)) return revealed.has(id) ? "revealed" : "solved";
    if (attempted.has(id)) return "missed";
    if (revealed.has(id)) return "revealed";
    return "todo";
  }

  const STATE_LABEL = {
    solved:   "Solved unaided",
    revealed: "Answered after a reveal",
    missed:   "Missed — worth another look",
    todo:     "Not answered yet",
  };
  const STATE_GLYPH = { solved: "✓", revealed: "👁", missed: "!", todo: "" };

  /* =========================================================
     SIDEBAR
     ========================================================= */
  function renderSidebar() {
    dom.cardList.innerHTML = "";

    questions.forEach((q, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ex-card";
      card.dataset.id = q.id;
      card.innerHTML =
        '<span class="ex-card-num">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<span class="ex-card-body">' +
          '<span class="ex-card-title">' + escapeHtml(q.title) + "</span>" +
          '<span class="ex-card-meta">' +
            '<span class="bb-diff-badge ' + difficultyClass(q.difficulty) + '">' +
              escapeHtml(q.difficulty) +
            "</span>" +
            '<span class="ex-card-topic">' + escapeHtml(q._topic) + "</span>" +
          "</span>" +
        "</span>" +
        '<span class="ex-card-state" aria-hidden="true"></span>';
      card.addEventListener("click", () => selectQuestion(q.id));
      dom.cardList.appendChild(card);
    });

    updateSidebarState();
  }

  function updateSidebarState() {
    const counts = { all: total, todo: 0, missed: 0, solved: 0 };

    dom.cardList.querySelectorAll(".ex-card").forEach((card) => {
      const id = Number(card.dataset.id);
      const state = stateOf(id);

      card.classList.remove("is-solved", "is-missed", "is-revealed", "is-todo");
      card.classList.add("is-" + state);
      card.classList.toggle("is-active", currentQuestion !== null && id === currentQuestion.id);
      card.querySelector(".ex-card-state").textContent = STATE_GLYPH[state];
      card.title = STATE_LABEL[state];

      if (state === "todo") counts.todo += 1;
      else if (state === "missed") counts.missed += 1;
      else counts.solved += 1;              // solved and revealed both count as done

      const shown =
        activeFilter === "all" ||
        (activeFilter === "todo" && state === "todo") ||
        (activeFilter === "missed" && state === "missed") ||
        (activeFilter === "solved" && (state === "solved" || state === "revealed"));
      card.classList.toggle("is-filtered-out", !shown);
    });

    dom.filters.querySelectorAll(".ex-filter").forEach((b) => {
      const n = counts[b.dataset.filter];
      const badge = b.querySelector(".ex-filter-n");
      if (badge) badge.textContent = n;
      b.classList.toggle("is-active", b.dataset.filter === activeFilter);
    });

    const visible = dom.cardList.querySelectorAll(".ex-card:not(.is-filtered-out)").length;
    dom.empty.classList.toggle("bb-hidden", visible > 0);

    /* Headline is the unaided score — the number the seal exists to protect. */
    const unaided = unaidedCount();
    dom.progressValue.textContent = unaided + " / " + total;
    if (dom.scoreBar) dom.scoreBar.style.width = (total ? (unaided / total) * 100 : 0) + "%";
    dom.summaryAnswered.textContent = attempted.size + " answered";
    dom.summaryAccuracy.textContent = attempted.size
      ? Math.round((correct.size / attempted.size) * 100) + "% accuracy"
      : "not started";
  }

  dom.filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".ex-filter");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    updateSidebarState();
  });

  /* =========================================================
     QUESTION PANEL
     ========================================================= */
  function renderOptions(q) {
    dom.options.innerHTML = q.options
      .map((opt, i) => {
        const key = q.type === "truefalse"
          ? (i === 0 ? "T" : "F")
          : String.fromCharCode(65 + i);
        // Output-prediction answers are code and keep their line breaks.
        const codeCls = q.codeOptions ? " is-code" : "";
        return '<button type="button" class="ex-option' + codeCls + '" data-index="' + i + '">' +
          '<span class="ex-option-key">' + key + "</span>" +
          '<span class="ex-option-text">' + escapeHtml(opt) + "</span>" +
          '<span class="ex-option-mark" aria-hidden="true"></span>' +
        "</button>";
      })
      .join("");
    dom.options.classList.toggle("is-truefalse", q.type === "truefalse");
  }

  /* The seal is the whole pedagogy of the section, so it is explained in
     place and in plain words rather than left as a mysterious grey button. */
  function applySealState() {
    const unsealed = isUnsealed();
    const wasRevealed = currentQuestion && revealed.has(currentQuestion.id);

    dom.runBtn.disabled = !unsealed || pendingRunId !== null;
    dom.runBtn.textContent = unsealed ? "▶ Run code" : "🔒 Run code";
    dom.resetBtn.disabled = !unsealed;
    setEditorReadOnly(!unsealed);

    dom.revealBtn.classList.toggle("bb-hidden", unsealed);
    dom.lockBadge.classList.toggle("bb-hidden", unsealed);

    dom.sealNote.classList.remove("is-open", "is-revealed");
    if (!unsealed) {
      dom.sealNoteIcon.textContent = "🔒";
      dom.sealNoteText.innerHTML =
        "<strong>The interpreter is sealed.</strong> Read the program and work out what it does — " +
        "running it first would just hand you the answer. Submit your answer and the editor unlocks: " +
        "then you can run it, change it and break it to see whether you were right for the right reason.";
    } else if (wasRevealed) {
      dom.sealNote.classList.add("is-revealed");
      dom.sealNoteIcon.textContent = "👁";
      dom.sealNoteText.innerHTML =
        "<strong>You revealed the output.</strong> Run and edit freely — but this question no longer " +
        "counts toward your unaided score, and it stays flagged in your progress so you know to come back to it.";
    } else {
      dom.sealNote.classList.add("is-open");
      dom.sealNoteIcon.textContent = "🔓";
      dom.sealNoteText.innerHTML =
        "<strong>Unlocked.</strong> Now is the useful moment: run it, delete a dunder method, change a value, " +
        "run it again. You have a claim to test, so the interpreter can tell you something you didn't already know.";
    }
  }

  function selectQuestion(id) {
    const q = questions.find((e) => e.id === id);
    if (!q) return;

    currentQuestion = q;
    selectedIndex = null;
    locked = attempted.has(q.id);

    const index = questions.indexOf(q);
    dom.title.textContent = (index + 1) + ". " + q.title;
    dom.difficulty.textContent = q.difficulty;
    dom.difficulty.className = "bb-diff-badge " + difficultyClass(q.difficulty);
    dom.description.textContent = q.description;
    dom.concepts.innerHTML = (q.concepts || [])
      .map((c) => '<span class="bb-concept-chip">' + escapeHtml(c) + "</span>")
      .join("");

    setCode(q.code);
    dom.dirtyNote.classList.remove("is-visible");

    dom.questionText.textContent = q.question;
    renderOptions(q);

    dom.nextBtn.classList.toggle("bb-hidden", index >= total - 1);
    dom.verdict.classList.remove("is-visible", "is-right", "is-wrong");
    dom.terminalOutput.innerHTML =
      '<span class="vsc-out-line">' +
      (isUnsealed() ? "Press “Run code” to execute this program…"
                    : "Sealed until you answer.") +
      "</span>";

    /* Coming back to a question already answered: show how it went rather
       than offering a second, free attempt at it. */
    if (locked) {
      dom.submitBtn.disabled = true;
      dom.submitBtn.textContent = "Answered";
      const right = correct.has(q.id);
      dom.options.querySelectorAll(".ex-option").forEach((o) => {
        if (Number(o.dataset.index) === q.answer) o.classList.add("is-correct");
        o.disabled = true;
      });
      dom.verdict.classList.add("is-visible");
      dom.verdict.classList.toggle("is-right", right);
      dom.verdict.classList.toggle("is-wrong", !right);
      dom.verdictTitle.textContent = right ? "✓ You answered this correctly" : "✗ You missed this one";
      dom.verdictBody.textContent = q.explanation;
      dom.nextBtn.classList.toggle("bb-hidden", index >= total - 1);
    } else {
      dom.submitBtn.disabled = true;
      dom.submitBtn.textContent = "Submit answer";
      dom.nextBtn.classList.add("bb-hidden");
    }

    applySealState();
    updateSidebarState();

    const card = dom.cardList.querySelector('.ex-card[data-id="' + q.id + '"]');
    if (card) card.scrollIntoView({ block: "nearest" });
  }

  /* =========================================================
     TERMINAL
     ========================================================= */
  function renderTerminal(stdout) {
    dom.terminalOutput.innerHTML = "";
    const lines = (stdout || "").split("\n");
    // Drop one trailing empty line produced by a final newline, if present.
    if (lines.length && lines[lines.length - 1] === "") lines.pop();

    if (lines.length === 0) {
      const empty = document.createElement("span");
      empty.className = "vsc-out-line";
      empty.textContent = "(no output)";
      dom.terminalOutput.appendChild(empty);
      return;
    }

    lines.forEach((line) => {
      const span = document.createElement("span");
      span.className = "vsc-out-line";
      span.textContent = line;
      dom.terminalOutput.appendChild(span);
    });
  }

  function renderRunResult(msg) {
    renderTerminal(msg.stdout);

    // A crash is a legitimate result here — several questions ask which
    // exception a program raises — so it is reported the way Python reports
    // it rather than treated as a failure of the exercise.
    if (!msg.success && msg.error) {
      const span = document.createElement("span");
      span.className = "vsc-out-line ex-traceback";
      span.textContent = msg.error;
      dom.terminalOutput.appendChild(span);
    }

    const caret = document.createElement("span");
    caret.className = "vsc-out-line";
    const cursor = document.createElement("span");
    cursor.className = "vsc-terminal-cursor";
    cursor.textContent = "█";
    caret.appendChild(cursor);
    dom.terminalOutput.appendChild(caret);
  }

  /* =========================================================
     RUNNING
     ========================================================= */
  async function runCode() {
    if (!currentQuestion || !isUnsealed() || pendingRunId !== null) return;

    dom.runBtn.disabled = true;
    dom.terminalOutput.innerHTML = '<span class="vsc-out-line">Running…</span>';

    runCounter += 1;
    const runId = runCounter;
    pendingRunId = runId;

    if (!workerReady) {
      try {
        await restartWorker();
      } catch (e) {
        pendingRunId = null;
        applySealState();
        showLoadError(e.message);
        return;
      }
    }

    // No test code: the Exam Hall only ever needs the program's own output.
    worker.postMessage({ type: "run", runId, userCode: getCode(), testCode: "" });

    watchdogTimer = setTimeout(async () => {
      if (pendingRunId !== runId) return;
      pendingRunId = null;
      dom.terminalOutput.innerHTML =
        '<span class="vsc-out-line ex-traceback">Timed out — usually an infinite loop. ' +
        "Restarting the engine…</span>";
      try { await restartWorker(); } catch { /* user can press Run to retry */ }
      applySealState();
    }, RUN_TIMEOUT_MS);
  }

  function resetCode() {
    if (!currentQuestion || !isUnsealed()) return;
    setCode(currentQuestion.code);
    dom.dirtyNote.classList.remove("is-visible");
    dom.terminalOutput.innerHTML =
      '<span class="vsc-out-line">Press “Run code” to execute this program…</span>';
  }

  /* The escape hatch. Deliberately a two-step: the point is not to make it
     hard to reach, it is to make sure nobody unseals a question by reflex
     and then wonders why their score stopped moving. */
  function revealOutput() {
    if (!currentQuestion || isUnsealed()) return;
    const ok = window.confirm(
      "Reveal the output?\n\n" +
      "You can still answer and you'll still get the explanation, but this question " +
      "won't count toward your unaided score, and it will stay flagged in your progress.\n\n" +
      "If you have any prediction at all, answering first is worth more — a wrong answer " +
      "you understand teaches more than a right one you copied."
    );
    if (!ok) return;

    revealed.add(currentQuestion.id);
    saveProgress();
    applySealState();
    updateSidebarState();
    runCode();
  }

  /* =========================================================
     ANSWERING
     ========================================================= */
  dom.options.addEventListener("click", (e) => {
    const btn = e.target.closest(".ex-option");
    if (!btn || locked) return;
    selectedIndex = Number(btn.dataset.index);
    dom.options.querySelectorAll(".ex-option").forEach((o) => {
      o.classList.toggle("is-picked", o === btn);
    });
    dom.submitBtn.disabled = false;
  });

  function submitAnswer() {
    if (!currentQuestion || selectedIndex === null || locked) return;

    locked = true;
    dom.submitBtn.disabled = true;
    dom.submitBtn.textContent = "Answered";
    const q = currentQuestion;
    const right = selectedIndex === q.answer;

    // Both the right answer and the one that was picked are marked, so a
    // wrong guess teaches something instead of just going red.
    dom.options.querySelectorAll(".ex-option").forEach((o) => {
      const i = Number(o.dataset.index);
      o.classList.remove("is-picked");
      if (i === q.answer) o.classList.add("is-correct");
      else if (i === selectedIndex) o.classList.add("is-wrong");
      o.disabled = true;
    });

    attempted.add(q.id);
    if (right) correct.add(q.id);
    saveProgress();
    updateSidebarState();

    dom.verdict.classList.add("is-visible");
    dom.verdict.classList.toggle("is-right", right);
    dom.verdict.classList.toggle("is-wrong", !right);
    dom.verdictTitle.textContent = right ? "✓ Correct" : "✗ Not this time";
    dom.verdictBody.textContent = q.explanation;

    // The reward for answering is the interpreter.
    applySealState();
    dom.terminalOutput.innerHTML =
      '<span class="vsc-out-line">Editor unlocked — press “Run code” to check it yourself…</span>';

    if (questions.indexOf(q) < total - 1) dom.nextBtn.classList.remove("bb-hidden");
  }

  function nextQuestion() {
    if (!currentQuestion) return;
    const next = questions[questions.indexOf(currentQuestion) + 1];
    if (!next) return;
    selectQuestion(next.id);
    dom.examSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* =========================================================
     PROGRESS DASHBOARD
     -------------------------------------------------------
     Four readings of the same 50 answers, because "37/50" on its own
     tells you that you are behind without telling you on what. The map
     says which questions, the difficulty bars say whether the advanced
     ones are the problem, and the topic bars say whether it is really
     one subject — which is the reading that changes what you revise next.
     ========================================================= */
  const RING_CIRCUMFERENCE = 2 * Math.PI * 52;

  function bar(label, done, of, extra) {
    const pct = of ? (done / of) * 100 : 0;
    return '<div class="ex-bar">' +
      '<div class="ex-bar-head">' +
        '<span class="ex-bar-label">' + escapeHtml(label) + "</span>" +
        '<span class="ex-bar-value">' + done + " / " + of + "</span>" +
      "</div>" +
      '<div class="ex-bar-track">' +
        '<span class="ex-bar-fill" style="width:' + pct + '%"></span>' +
        (extra ? '<span class="ex-bar-ghost" style="width:' + extra + '%"></span>' : "") +
      "</div>" +
    "</div>";
  }

  function groupStats(keyFn, order) {
    const groups = new Map();
    (order || []).forEach((k) => groups.set(k, { done: 0, of: 0 }));
    questions.forEach((q) => {
      const k = keyFn(q);
      if (!groups.has(k)) groups.set(k, { done: 0, of: 0 });
      const g = groups.get(k);
      g.of += 1;
      if (correct.has(q.id) && !revealed.has(q.id)) g.done += 1;
    });
    return groups;
  }

  function renderProgress() {
    const unaided = unaidedCount();
    const pct = total ? unaided / total : 0;

    dom.ringFill.style.strokeDasharray = RING_CIRCUMFERENCE;
    dom.ringFill.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - pct);
    dom.ringPct.textContent = Math.round(pct * 100) + "%";
    dom.ringSub.textContent = unaided + " of " + total + " unaided";

    const revealedCorrect = Array.from(correct).filter((id) => revealed.has(id)).length;
    const accuracy = attempted.size ? Math.round((correct.size / attempted.size) * 100) + "%" : "—";

    const tiles = [
      ["Answered",       attempted.size + " / " + total, "Questions you have committed to"],
      ["Accuracy",       accuracy,                       "Right answers out of answers given"],
      ["Solved unaided", unaided,                        "Answered right with the interpreter still sealed"],
      ["After a reveal", revealedCorrect,                "Right, but you unsealed the output first"],
      ["Missed",         attempted.size - correct.size,  "Answered wrong — worth another look"],
      ["Untouched",      total - attempted.size,         "Not opened or not answered yet"],
    ];
    dom.stats.innerHTML = tiles.map((t) =>
      '<div class="ex-stat" title="' + escapeHtml(t[2]) + '">' +
        '<div class="ex-stat-value">' + escapeHtml(String(t[1])) + "</div>" +
        '<div class="ex-stat-label">' + escapeHtml(t[0]) + "</div>" +
      "</div>"
    ).join("");

    dom.map.innerHTML = questions.map((q, i) => {
      const state = stateOf(q.id);
      return '<button type="button" class="ex-map-cell is-' + state + '" data-id="' + q.id + '" ' +
        'title="' + escapeHtml((i + 1) + ". " + q.title + " — " + STATE_LABEL[state]) + '">' +
        (i + 1) + "</button>";
    }).join("");

    const diffOrder = ["Beginner", "Intermediate", "Advanced"];
    const byDiff = groupStats((q) => q.difficulty, diffOrder);
    dom.diffBars.innerHTML = diffOrder
      .map((d) => bar(d, byDiff.get(d).done, byDiff.get(d).of))
      .join("");

    const byTopic = groupStats((q) => q._topic);
    dom.topicBars.innerHTML = Array.from(byTopic.entries())
      .sort((a, b) => (b[1].done / b[1].of) - (a[1].done / a[1].of) || b[1].of - a[1].of)
      .map(([name, g]) => bar(name, g.done, g.of))
      .join("");
  }

  let lastFocus = null;

  function openProgress() {
    lastFocus = document.activeElement;
    renderProgress();
    dom.modal.classList.remove("bb-hidden");
    document.body.classList.add("ex-modal-open");
    dom.modalClose.focus();
  }

  function closeProgress() {
    dom.modal.classList.add("bb-hidden");
    document.body.classList.remove("ex-modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  dom.progressBtn.addEventListener("click", openProgress);
  dom.modalClose.addEventListener("click", closeProgress);
  dom.modalBackdrop.addEventListener("click", closeProgress);
  dom.map.addEventListener("click", (e) => {
    const cell = e.target.closest(".ex-map-cell");
    if (!cell) return;
    closeProgress();
    selectQuestion(Number(cell.dataset.id));
    dom.examSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* =========================================================
     KEYBOARD
     ========================================================= */
  document.addEventListener("keydown", (e) => {
    if (!dom.modal.classList.contains("bb-hidden")) {
      if (e.key === "Escape") closeProgress();
      return;
    }
    // Never steal a keystroke that belongs to the editor or a form field.
    // e.target is `document` itself when nothing is focused, and document
    // has no .closest — so the guard has to be checked, not assumed.
    const t = e.target;
    if (t && typeof t.closest === "function" &&
        (t.closest(".CodeMirror") || /^(input|textarea|select)$/i.test(t.tagName))) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (dom.examSection.classList.contains("bb-hidden") || !currentQuestion) return;

    const opts = dom.options.querySelectorAll(".ex-option");
    const key = e.key.toLowerCase();
    const letter = "abcd".indexOf(key);
    const digit = "1234".indexOf(key);
    const idx = letter >= 0 ? letter : digit;

    if (idx >= 0 && idx < opts.length && !locked) {
      e.preventDefault();
      opts[idx].click();
    } else if (key === "enter" && !dom.submitBtn.disabled) {
      e.preventDefault();
      submitAnswer();
    } else if (key === "n" && !dom.nextBtn.classList.contains("bb-hidden")) {
      e.preventDefault();
      nextQuestion();
    } else if (key === "r" && isUnsealed() && !dom.runBtn.disabled) {
      e.preventDefault();
      runCode();
    } else if (key === "p") {
      e.preventDefault();
      openProgress();
    }
  });

  /* =========================================================
     START GATE
     ========================================================= */
  function showGate() {
    dom.gate.classList.remove("bb-hidden");
    dom.loading.classList.add("bb-hidden");
    dom.loadError.classList.add("bb-hidden");
    dom.examSection.classList.add("bb-hidden");
  }

  function showLoading() {
    dom.gate.classList.add("bb-hidden");
    dom.loading.classList.remove("bb-hidden");
    dom.loadError.classList.add("bb-hidden");
    dom.examSection.classList.add("bb-hidden");
  }

  function showLoadError(message) {
    dom.gate.classList.add("bb-hidden");
    dom.loading.classList.add("bb-hidden");
    dom.loadError.classList.remove("bb-hidden");
    dom.examSection.classList.add("bb-hidden");
    dom.loadErrorText.textContent = message
      ? "Details: " + message
      : "Something went wrong downloading Pyodide. Check your connection and try again.";
  }

  function showExam() {
    dom.gateSection.classList.add("bb-hidden");
    dom.examSection.classList.remove("bb-hidden");
  }

  async function startEngine() {
    showLoading();
    try {
      await initWorker();
      renderSidebar();
      showExam();
      // CodeMirror measures its gutter at creation time, so it can only be
      // built once its container is actually visible — the same constraint
      // Bug Bounty works around.
      initEditor();
      if (cm) cm.refresh();
      if (total) {
        // Resume where the learner stopped rather than always at question 1.
        const nextUp = questions.find((q) => !attempted.has(q.id)) || questions[0];
        selectQuestion(nextUp.id);
      }
      try { sessionStorage.setItem(ENGINE_STARTED_KEY, "1"); } catch { /* fine */ }
    } catch (e) {
      showLoadError(e.message);
    }
  }

  dom.startBtn.addEventListener("click", startEngine);
  dom.retryBtn.addEventListener("click", startEngine);
  dom.runBtn.addEventListener("click", runCode);
  dom.resetBtn.addEventListener("click", resetCode);
  dom.revealBtn.addEventListener("click", revealOutput);
  dom.submitBtn.addEventListener("click", submitAnswer);
  dom.nextBtn.addEventListener("click", nextQuestion);
  if (dom.editorTextarea) dom.editorTextarea.addEventListener("input", markDirty);

  let alreadyStarted = false;
  try { alreadyStarted = sessionStorage.getItem(ENGINE_STARTED_KEY) === "1"; } catch { /* fine */ }

  if (alreadyStarted) startEngine();
  else showGate();
});
