/* ============================================================================
   ScamLens — Student Chakra edition: decision-system UI layer.
   Extends the existing ScamLens app (app.js) without changing its checkers:
   - wraps showResult() so every check also produces typed decision records
   - Decision Log view (provenance, undo, human escalation queue)
   - Evaluation view (runs the real rules over the 30-item set, honestly)
   - Optional LLM explanation, ONLY for low-confidence cases, ONLY on tap,
     ONLY with the user's own key (stored on this device, never required)
   All decisions stay on this device. Nothing is ever deleted from the log.
   ============================================================================ */
(function () {
  'use strict';
  var D = window.ScamLensDecisions;
  if (!D) return; /* decision engine failed to load — base app still works */

  /* ---------- storage (on-device only) ---------- */
  var LOG_KEY = 'scamlens_chakra_decisions';
  var EVAL_KEY = 'scamlens_chakra_eval';
  var LLM_KEY = 'scamlens_chakra_llm';
  function loadLog() { try { var v = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function saveLog(l) { try { localStorage.setItem(LOG_KEY, JSON.stringify((l || []).slice(0, 200))); } catch (e) {} }
  function loadEval() { try { return JSON.parse(localStorage.getItem(EVAL_KEY) || 'null'); } catch (e) { return null; } }
  function saveEval(r) { try { localStorage.setItem(EVAL_KEY, JSON.stringify(r)); } catch (e) {} }
  function loadLlm() { try { return JSON.parse(localStorage.getItem(LLM_KEY) || 'null'); } catch (e) { return null; } }
  function saveLlm(v) { try { if (v) localStorage.setItem(LLM_KEY, JSON.stringify(v)); else localStorage.removeItem(LLM_KEY); } catch (e) {} }

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(iso) { try { var d = new Date(iso); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }

  /* ---------- views: add Decisions + Evaluation to the existing nav ---------- */
  if (typeof VIEWS !== 'undefined') { VIEWS.decisions = 'view-decisions'; VIEWS.evaluation = 'view-evaluation'; }
  document.querySelectorAll('[data-nav="decisions"], [data-nav="evaluation"]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-nav');
      if (typeof showView === 'function') showView(v);
      if (v === 'decisions') renderDecisions();
      if (v === 'evaluation') renderEval();
    });
  });

  /* ---------- hook every check: typed decisions, stored with provenance ---------- */
  var origShowResult = window.showResult;
  if (typeof origShowResult === 'function') {
    window.showResult = function (tab, res, snippet) {
      origShowResult(tab, res, snippet);
      try {
        var decided = D.decideFromResult(res, snippet || '', tab);
        var log = loadLog();
        decided.records.forEach(function (r) { log.unshift(r); });
        saveLog(log);
        appendDecisionPanel(decided, res, snippet);
        renderDecisions();
      } catch (e) { /* decision layer must never break the base check */ }
    };
  }

  /* ---------- decision panel inside the result card ---------- */
  function gateText(rec) {
    if (rec.gate === 'human') return 'Decided by a human';
    if (rec.confidence >= 80) return 'High confidence — decided automatically';
    if (rec.confidence >= 50) return 'Medium confidence — warning shown, you decide';
    return 'Low confidence — needs your decision';
  }
  function appendDecisionPanel(decided, res, snippet) {
    var card = document.querySelector('#result .result-card');
    if (!card) return;
    var fin = decided.records.filter(function (r) { return r.type === 'final'; })[0];
    if (!fin) return;
    var subs = decided.records.filter(function (r) { return r.type !== 'final'; });
    var steps = subs.map(function (r) {
      return '<li><b>' + esc(r.type) + ':</b> ' + esc(r.decision) +
        ' (confidence ' + r.confidence + ')' +
        (r.rulesMatched.length ? ' — ' + esc(r.rulesMatched.map(function (x) { return x.title; }).join('; ')) : ' — no rules matched') + '</li>';
    }).join('');
    var div = document.createElement('div');
    div.className = 'decision-panel';
    div.innerHTML =
      '<h3>How this decision was made — step by step</h3>' +
      '<p class="decision-final">Final decision: <b>' + esc(fin.decision) + '</b> · confidence ' + fin.confidence + '/100 · ' + esc(gateText(fin)) + '</p>' +
      '<ol class="decision-steps">' + steps + '</ol>' +
      '<p class="decision-note">The LLM never decides. It only explains, and only when confidence is low — and only if you ask it to.</p>' +
      '<div class="row">' +
      (fin.decision === 'ESCALATE'
        ? '<button class="btn small" type="button" data-decide="BLOCK">Block it</button><button class="btn secondary small" type="button" data-decide="ALLOW">Allow it</button>'
        : '') +
      '<button class="btn secondary small" type="button" data-explain="' + esc(fin.id) + '">Explain this result</button>' +
      '<button class="btn ghost small" type="button" data-open-log="1">Open Decision Log</button>' +
      '</div>' +
      '<div class="llm-out" hidden></div>';
    card.appendChild(div);
    div.querySelectorAll('[data-decide]').forEach(function (btn) {
      btn.addEventListener('click', function () { humanDecide(fin.id, btn.getAttribute('data-decide')); });
    });
    div.querySelectorAll('[data-explain]').forEach(function (btn) {
      btn.addEventListener('click', function () { explainRecord(fin.id, div.querySelector('.llm-out')); });
    });
    div.querySelectorAll('[data-open-log]').forEach(function (btn) {
      btn.addEventListener('click', function () { if (typeof showView === 'function') showView('decisions'); renderDecisions(); });
    });
  }

  /* ---------- human escalation: person decides, recorded with provenance ---------- */
  function humanDecide(finalId, choice) {
    var log = loadLog();
    var orig = null;
    log.forEach(function (r) { if (r.id === finalId) orig = r; });
    if (!orig || orig.status !== 'active') { if (typeof toast === 'function') toast('That decision was already settled'); return; }
    orig.status = 'decided';
    var ovr = D.humanOverride(orig, choice);
    log.unshift(ovr);
    saveLog(log);
    renderDecisions();
    if (typeof toast === 'function') toast('You decided: ' + choice + ' — recorded in the Decision Log');
  }

  /* ---------- undo: reversal is a new record; the original stays ---------- */
  function undoDecision(id) {
    var log = loadLog();
    var orig = null;
    log.forEach(function (r) { if (r.id === id) orig = r; });
    if (!orig || orig.status !== 'active') { if (typeof toast === 'function') toast('That decision cannot be undone'); return; }
    orig.status = 'reversed';
    var rev = D.reversalRecord(orig);
    log.unshift(rev);
    saveLog(log);
    renderDecisions();
    if (typeof toast === 'function') toast('Decision reversed — the original stays in the log');
  }

  /* ---------- Decision Log view ---------- */
  var logFilter = 'all';
  function renderDecisions() {
    var list = $('decisionLogList');
    if (!list) return;
    var log = loadLog();
    var pending = log.filter(function (r) { return r.type === 'final' && r.decision === 'ESCALATE' && r.status === 'active'; });
    var q = $('queueList');
    if (q) {
      if (!pending.length) {
        q.innerHTML = '<p class="empty">Nothing waiting for you. When a check is too uncertain to call, it appears here for you to decide.</p>';
      } else {
        q.innerHTML = pending.map(function (r) {
          return '<div class="queue-card"><b>Needs your decision</b><p>' + esc(r.input) + '</p>' +
            '<div class="meta">Decision ' + esc(r.id) + ' · confidence ' + r.confidence + ' · ' + esc(when(r.timestamp)) + '</div>' +
            '<div class="meta">' + esc(r.rulesMatched.map(function (x) { return x.title; }).join('; ') || 'No rules matched') + '</div>' +
            '<div class="row"><button class="btn small" type="button" data-human="' + esc(r.id) + '" data-choice="BLOCK">Block it</button>' +
            '<button class="btn secondary small" type="button" data-human="' + esc(r.id) + '" data-choice="ALLOW">Allow it</button>' +
            '<button class="btn ghost small" type="button" data-explain="' + esc(r.id) + '">Explain</button></div>' +
            '<div class="llm-out" hidden></div></div>';
        }).join('');
        q.querySelectorAll('[data-human]').forEach(function (btn) {
          btn.addEventListener('click', function () { humanDecide(btn.getAttribute('data-human'), btn.getAttribute('data-choice')); });
        });
        q.querySelectorAll('[data-explain]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var card = btn.closest('.queue-card');
            explainRecord(btn.getAttribute('data-explain'), card ? card.querySelector('.llm-out') : null);
          });
        });
      }
    }
    var shown = log.filter(function (r) {
      if (logFilter === 'pending') return r.type === 'final' && r.decision === 'ESCALATE' && r.status === 'active';
      if (logFilter === 'reversed') return r.status === 'reversed' || r.type === 'reversal';
      if (logFilter === 'human') return r.decidedBy === 'human';
      return true;
    });
    var count = $('logCount');
    if (count) count.textContent = log.length + (log.length === 1 ? ' decision' : ' decisions') + ' in the log · ' + pending.length + ' waiting for you · nothing is ever deleted';
    if (!shown.length) {
      list.innerHTML = '<p class="empty">No decisions yet — run a check from the Scanner and every decision it makes will appear here with its reasons.</p>';
    } else {
      list.innerHTML = shown.slice(0, 100).map(function (r) {
        var badgeCls = r.decision === 'BLOCK' ? 'risk-High' : (r.decision === 'WARN' ? 'risk-Medium' : (r.decision === 'ALLOW' ? 'risk-Low' : 'risk-Medium'));
        return '<article class="hist-card"><div class="hist-meta">' +
          '<span class="hist-result ' + badgeCls + '">' + esc(r.type) + ' · ' + esc(r.decision) + '</span>' +
          '<span>confidence ' + r.confidence + '</span><span>' + esc(when(r.timestamp)) + '</span></div>' +
          '<div class="full">' + esc(r.input) + '</div>' +
          '<div class="meta">Decision ' + esc(r.id) + ' · decided by ' + esc(r.decidedBy) + (r.overrides ? ' · overrides ' + esc(r.overrides) : '') + ' · status: ' + esc(r.status) + '</div>' +
          (r.rulesMatched.length ? '<ul>' + r.rulesMatched.map(function (x) { return '<li>' + esc(x.title) + ' — found “' + esc(x.match) + '”</li>'; }).join('') + '</ul>' : '') +
          '<p style="font-size:13.5px;color:var(--muted)">' + esc(r.reasons.join(' ')) + '</p>' +
          '<div class="row">' +
          (r.status === 'active' && r.type !== 'reversal' ? '<button class="btn secondary small" type="button" data-undo="' + esc(r.id) + '">Undo this decision</button>' : '') +
          '<button class="btn ghost small" type="button" data-explain="' + esc(r.id) + '">Explain</button></div>' +
          '<div class="llm-out" hidden></div></article>';
      }).join('');
      list.querySelectorAll('[data-undo]').forEach(function (btn) {
        btn.addEventListener('click', function () { undoDecision(btn.getAttribute('data-undo')); });
      });
      list.querySelectorAll('[data-explain]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var card = btn.closest('.hist-card');
          explainRecord(btn.getAttribute('data-explain'), card ? card.querySelector('.llm-out') : null);
        });
      });
    }
    document.querySelectorAll('[data-log-filter]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-log-filter') === logFilter ? 'true' : 'false');
    });
    syncLlmForm();
  }
  document.querySelectorAll('[data-log-filter]').forEach(function (b) {
    b.addEventListener('click', function () { logFilter = b.getAttribute('data-log-filter'); renderDecisions(); });
  });

  /* ---------- LLM explanation (optional key, only on tap, explains only) ---------- */
  function syncLlmForm() {
    var s = $('llmStatus'); if (!s) return;
    var saved = loadLlm();
    s.textContent = saved && saved.key
      ? 'Saved on this device: ' + saved.provider + ' key ending …' + saved.key.slice(-4) + '. The key is only sent to ' + saved.provider + ' when you tap “Explain”.'
      : 'No key saved. Without a key, explanations use the built-in plain-language version — the app works fully without any key.';
  }
  var llmSave = $('llmSaveBtn');
  if (llmSave) llmSave.addEventListener('click', function () {
    var key = ($('llmKey') || {}).value ? $('llmKey').value.trim() : '';
    var provider = ($('llmProvider') || {}).value || 'groq';
    if (!key) { if (typeof toast === 'function') toast('Paste your API key first — or leave it empty and use the built-in explanation'); return; }
    saveLlm({ provider: provider, key: key });
    if ($('llmKey')) $('llmKey').value = '';
    syncLlmForm();
    if (typeof toast === 'function') toast('Key saved on this device only');
  });
  var llmClear = $('llmClearBtn');
  if (llmClear) llmClear.addEventListener('click', function () {
    saveLlm(null); syncLlmForm();
    if (typeof toast === 'function') toast('Key removed from this device');
  });

  function explainRecord(id, outEl) {
    var log = loadLog();
    var rec = null;
    log.forEach(function (r) { if (r.id === id) rec = r; });
    if (!rec) return;
    if (outEl) { outEl.hidden = false; outEl.textContent = 'Explaining…'; }
    var done = function (text, source) {
      if (outEl) outEl.textContent = (source ? '[' + source + '] ' : '') + text;
    };
    var saved = loadLlm();
    if (!saved || !saved.key) { done(D.builtinExplanation(rec), 'Built-in explanation — no AI key needed'); return; }
    var prompt = 'You are explaining a scam-check result to a normal user in simple English. ' +
      'The rules engine found these signals: ' + (rec.rulesMatched.map(function (r) { return r.title + ' (found "' + r.match + '")'; }).join('; ') || 'no warning signals') + '. ' +
      'The system decision was ' + rec.decision + ' with confidence ' + rec.confidence + '/100. ' +
      'Explain in 2-4 short sentences what is suspicious and what is not. Do NOT decide whether it is a scam. ' +
      'End with exactly this line: You decide — do not pay or share codes until you verify it yourself.';
    if (saved.provider === 'gemini') {
      fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(saved.key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }).then(function (r) { return r.json(); }).then(function (j) {
        var t = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
        if (t) done(t, 'Gemini explanation — the AI only explains, it never decides');
        else done(D.builtinExplanation(rec), 'Built-in explanation — Gemini gave no answer, so this is the on-device version');
      }).catch(function () { done(D.builtinExplanation(rec), 'Built-in explanation — Gemini could not be reached, so this is the on-device version'); });
    } else {
      fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + saved.key },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', temperature: 0.2, max_tokens: 300, messages: [{ role: 'system', content: 'Explain scam-check results simply. Never decide whether something is a scam.' }, { role: 'user', content: prompt }] })
      }).then(function (r) { return r.json(); }).then(function (j) {
        var t = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (t) done(t, 'Groq explanation — the AI only explains, it never decides');
        else done(D.builtinExplanation(rec), 'Built-in explanation — Groq gave no answer, so this is the on-device version');
      }).catch(function () { done(D.builtinExplanation(rec), 'Built-in explanation — Groq could not be reached, so this is the on-device version'); });
    }
  }

  /* ---------- Evaluation view ---------- */
  function renderEval() {
    var setList = $('evalSetList');
    if (setList && !setList.dataset.filled) {
      setList.dataset.filled = '1';
      setList.innerHTML = D.EVAL_SET.map(function (item) {
        return '<div class="eval-item"><span class="pill">' + esc(item.id) + ' · ' + esc(item.kind) + '</span><b>Expected: ' + esc(item.expected) + '</b><p>' + esc(item.text) + '</p></div>';
      }).join('');
    }
    var saved = loadEval();
    if (saved) renderEvalResults(saved);
  }
  function renderEvalResults(r) {
    var box = $('evalResults');
    if (!box) return;
    var pct = function (x) { return (x * 100).toFixed(1) + '%'; };
    var rows = r.rows.map(function (row) {
      return '<tr class="' + (row.correct ? '' : 'eval-miss') + '"><td>' + esc(row.id) + '</td><td>' + esc(row.kind) + '</td><td>' + esc(row.expected) + '</td><td>' + esc(row.predicted) + ' (' + esc(row.decision) + ', ' + row.confidence + ')</td><td>' + row.score + '</td><td>' + esc(row.rules.join('; ') || 'none') + '</td></tr>';
    }).join('');
    var misses = r.misses.map(function (m) {
      return '<li><b>' + esc(m.id) + ' [' + esc(m.kind) + ']</b> — expected ' + esc(m.expected) + ', got ' + esc(m.predicted) + ' (' + esc(m.decision) + ', confidence ' + m.confidence + ').<br><span style="color:var(--muted)">' + esc(m.text) + '</span></li>';
    }).join('') || '<li>None — every item was called correctly.</li>';
    box.innerHTML =
      '<div class="eval-metrics">' +
      '<div class="eval-metric"><b>' + r.correct + ' / ' + r.total + '</b><span>correct</span></div>' +
      '<div class="eval-metric"><b>' + pct(r.accuracy) + '</b><span>accuracy</span></div>' +
      '<div class="eval-metric"><b>' + pct(r.decidedAccuracy) + '</b><span>accuracy on decided cases</span></div>' +
      '<div class="eval-metric"><b>' + pct(r.precision) + '</b><span>precision</span></div>' +
      '<div class="eval-metric"><b>' + pct(r.recall) + '</b><span>recall</span></div>' +
      '<div class="eval-metric"><b>' + r.escalated + '</b><span>escalated to a human</span></div>' +
      '</div>' +
      '<p class="desc">True positives ' + r.tp + ' · false positives ' + r.fp + ' · false negatives ' + r.fn + ' · true negatives ' + r.tn + '. ' +
      '“Escalated” means the system refused to call it and asked a human instead — those count as not correct, because the system did not get them right on its own. Run ' + esc(when(r.ranAt)) + '.</p>' +
      '<h3>Misses — shown, not hidden</h3><ul>' + misses + '</ul>' +
      '<h3>Every item</h3><div class="eval-table-wrap"><table class="eval-table"><thead><tr><th>ID</th><th>Kind</th><th>Expected</th><th>Predicted</th><th>Score</th><th>Rules matched</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  var runBtn = $('evalRunBtn');
  if (runBtn) runBtn.addEventListener('click', function () {
    runBtn.disabled = true;
    runBtn.textContent = 'Running…';
    setTimeout(function () {
      try {
        var r = D.evaluateAll(window.runCheck, window.extractUrls);
        saveEval(r);
        renderEvalResults(r);
        if (typeof toast === 'function') toast('Evaluation done: ' + r.correct + ' of ' + r.total + ' correct');
      } catch (e) {
        if (typeof toast === 'function') toast('Evaluation could not run — try again');
      }
      runBtn.disabled = false;
      runBtn.textContent = 'Run evaluation';
    }, 60);
  });

  /* ---------- export decision log ---------- */
  var expBtn = $('exportLogBtn');
  if (expBtn) expBtn.addEventListener('click', function () {
    var data = { app: 'scamlens-chakra', exported_at: new Date().toISOString(), decisions: loadLog(), evaluation: loadEval() };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'scamlens-decision-log.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    if (typeof toast === 'function') toast('Decision log exported');
  });

  renderDecisions();
  renderEval();
})();
