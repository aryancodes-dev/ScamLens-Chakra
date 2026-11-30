/* ============================================================================
   ScamLens — Student Chakra edition: dependable decision engine.
   Pure logic, no DOM: works in the browser and in Node (for testing).
   The rules engine (RULES / runCheck in app.js) does the fast judgment;
   this file turns a runCheck result into typed, gated, reversible decisions
   and runs the built-in evaluation set. Nothing here is faked — every
   number in the evaluation is computed from a real run of the rules.
   ============================================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ScamLensDecisions = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---- Rule ids from app.js, grouped by decision type -------------------- */
  var TEXT_RULE_IDS = ['urgency', 'otp', 'advance', 'prize', 'impersonation',
    'impersonation2', 'jobscam', 'investment', 'credentials', 'upi', 'qr',
    'kyc', 'unknownsender'];
  var URL_RULE_IDS = ['nonhttps', 'ipurl', 'shortener', 'oddhost', 'mismatch'];
  var BRAND_RULE_IDS = ['lookalike', 'lookalike2'];

  function isText(id) { return TEXT_RULE_IDS.indexOf(id) !== -1; }
  function isUrl(id) { return URL_RULE_IDS.indexOf(id) !== -1; }
  function isBrand(id) { return BRAND_RULE_IDS.indexOf(id) !== -1; }

  function newId(prefix) {
    return prefix + '-' + Date.now().toString(36) +
      Math.floor(Math.random() * 1296).toString(36);
  }

  /* ---- Confidence + gate for one group of indicators ----------------------
     Rules can never prove something is safe, so a clean check caps at 85.
     score 0      -> ALLOW,     confidence 85 (nothing found — not proof)
     score 1-2    -> ESCALATE,  confidence 44-48 (too weak to call either way)
     score 3-5    -> WARN,      confidence 55-75
     score 6-9    -> BLOCK,     confidence 80-87 (auto, high confidence)
     score 10+    -> BLOCK,     confidence 88-97
     2+ sev-3 signs also push to BLOCK at 80+.                              */
  function gateFor(indicators) {
    var score = 0, high = 0;
    indicators.forEach(function (i) { score += i.sev || 0; if (i.sev === 3) high++; });
    if (score === 0) return { decision: 'ALLOW', confidence: 85 };
    if (score >= 10 || high >= 3)
      return { decision: 'BLOCK', confidence: Math.min(97, 88 + (score - 10)) };
    if (score >= 6 || high >= 2)
      return { decision: 'BLOCK', confidence: Math.min(87, 80 + (score - 6)) };
    if (score >= 3)
      return { decision: 'WARN', confidence: Math.min(75, 55 + (score - 3) * 5) };
    return { decision: 'ESCALATE', confidence: 40 + score * 4 };
  }

  function gateName(confidence) {
    if (confidence >= 80) return 'auto';
    if (confidence >= 50) return 'warn';
    return 'escalate';
  }

  function plainReasons(indicators) {
    return indicators.map(function (i) {
      return i.title + ' — ' + i.why;
    });
  }

  /* ---- Turn one runCheck result into typed decision records --------------
     Returns { groupId, records: [text?, link?, brand?, final] }.
     The final decision is derived from the sub-decisions, step by step.   */
  function decideFromResult(res, input, tab) {
    var groupId = newId('G');
    var now = new Date().toISOString();
    var text = String(input || '').slice(0, 300);
    var records = [];

    function subDecision(type, indicators, reasonWhenEmpty) {
      var g = gateFor(indicators);
      var rec = {
        id: newId('D'), groupId: groupId, type: type,
        input: text, tab: tab || 'message',
        decision: g.decision, confidence: g.confidence,
        gate: gateName(g.confidence),
        rulesMatched: indicators.map(function (i) {
          return { id: i.id, title: i.title, sev: i.sev, match: String(i.match || '').slice(0, 80) };
        }),
        reasons: indicators.length ? plainReasons(indicators) : [reasonWhenEmpty],
        timestamp: now, status: 'active', decidedBy: 'rules',
        overrides: null, reversedBy: null
      };
      records.push(rec);
      return rec;
    }

    var textInd = res.indicators.filter(function (i) { return isText(i.id); });
    var urlInd = res.indicators.filter(function (i) { return isUrl(i.id); });
    var brandInd = res.indicators.filter(function (i) { return isBrand(i.id); });
    /* URL indicators that are not brand checks also feed the text record's
       score through runCheck already; keep groups clean and non-overlapping. */

    var textRec = subDecision('text', textInd,
      'No warning patterns were found in the words of this message.');
    var linkRec = null, brandRec = null;
    var hadLink = /https?:\/\/|www\./i.test(text);
    if (hadLink || urlInd.length) {
      linkRec = subDecision('link', urlInd,
        'The link was checked and no URL warning signs were found.');
    }
    if (brandInd.length) {
      brandRec = subDecision('brand', brandInd,
        'No brand-impersonation signs were found.');
    }

    /* Final decision: the strongest sub-decision wins, in order
       BLOCK > ESCALATE > WARN > ALLOW. Confidence comes from the
       sub-decision that decided it. */
    var subs = records.slice();
    var final = null, finalConf = 85, finalReasons = [];
    var blocker = subs.filter(function (r) { return r.decision === 'BLOCK'; })[0];
    var escalator = subs.filter(function (r) { return r.decision === 'ESCALATE'; })[0];
    var warner = subs.filter(function (r) { return r.decision === 'WARN'; })[0];
    if (res.label === 'Unable to verify') {
      final = 'ESCALATE'; finalConf = 30;
      finalReasons = ['There was not enough text or information to judge. That is not the same as safe — a human needs to decide.'];
    } else if (res.matchedReport || res.label === 'Matches known scam patterns' || res.label === 'Known reported') {
      final = 'BLOCK'; finalConf = 92;
      finalReasons = [res.label === 'Known reported'
        ? 'This text matches a pattern already reported on this device.'
        : 'The words here match a combination real scams use (for example, asking for an OTP together with an advance payment).'];
    } else if (blocker) {
      final = 'BLOCK'; finalConf = blocker.confidence;
      finalReasons = blocker.reasons;
    } else if (escalator) {
      final = 'ESCALATE'; finalConf = escalator.confidence;
      finalReasons = ['The signals are too weak to call this safe or a scam automatically — ' + escalator.reasons[0]];
    } else if (warner) {
      final = 'WARN'; finalConf = warner.confidence;
      finalReasons = warner.reasons;
    } else {
      final = 'ALLOW'; finalConf = 85;
      finalReasons = ['None of the known warning patterns were found. This is not a guarantee of safety — scams change every day.'];
    }

    records.push({
      id: newId('D'), groupId: groupId, type: 'final',
      input: text, tab: tab || 'message',
      decision: final, confidence: finalConf, gate: gateName(finalConf),
      rulesMatched: res.indicators.map(function (i) {
        return { id: i.id, title: i.title, sev: i.sev, match: String(i.match || '').slice(0, 80) };
      }),
      reasons: finalReasons,
      timestamp: now, status: 'active', decidedBy: 'rules',
      overrides: null, reversedBy: null,
      ruleLabel: res.label, ruleRisk: res.risk, ruleScore: res.score
    });

    return { groupId: groupId, records: records };
  }

  /* ---- Human override: a person decides an escalated case ---------------- */
  function humanOverride(finalRecord, choice) {
    return {
      id: newId('D'), groupId: finalRecord.groupId, type: 'final',
      input: finalRecord.input, tab: finalRecord.tab,
      decision: choice === 'BLOCK' ? 'BLOCK' : 'ALLOW',
      confidence: 100, gate: 'human',
      rulesMatched: finalRecord.rulesMatched,
      reasons: ['Decided by a human, not by the rules. The human saw the same evidence: ' +
        finalRecord.rulesMatched.map(function (r) { return r.title; }).join('; ') + '.'],
      timestamp: new Date().toISOString(), status: 'active',
      decidedBy: 'human', overrides: finalRecord.id, reversedBy: null,
      ruleLabel: finalRecord.ruleLabel, ruleRisk: finalRecord.ruleRisk,
      ruleScore: finalRecord.ruleScore
    };
  }

  /* ---- Reversal: undo a decision without deleting anything --------------- */
  function reversalRecord(original) {
    return {
      id: newId('D'), groupId: original.groupId, type: 'reversal',
      input: original.input, tab: original.tab,
      decision: 'REVERSED', confidence: 100, gate: 'human',
      rulesMatched: [],
      reasons: ['Reversed decision ' + original.id + ' (' + original.type + ': ' +
        original.decision + ', confidence ' + original.confidence + '). The original decision stays in the log.'],
      timestamp: new Date().toISOString(), status: 'active',
      decidedBy: 'human', overrides: original.id, reversedBy: null
    };
  }

  /* ---- Built-in explanation (no key, no network) ------------------------- */
  function builtinExplanation(record) {
    var lines = [];
    lines.push('The rules engine ' + (record.rulesMatched.length
      ? 'found ' + record.rulesMatched.length + ' warning sign' + (record.rulesMatched.length === 1 ? '' : 's') + ':'
      : 'found no warning signs.') + '');
    record.rulesMatched.forEach(function (r) {
      lines.push('• ' + r.title + ' — found "' + r.match + '".');
    });
    lines.push(record.decision === 'ALLOW'
      ? 'That does not prove it is safe — it only means none of the known scam patterns matched.'
      : 'No live database was checked. This is only what the words and the link show.');
    lines.push('You decide — do not pay, share codes or tap the link until you verify it yourself.');
    return lines.join('\n');
  }

  /* ========================================================================
     EVALUATION SET — hand-written, real examples. No fake numbers anywhere:
     "Run evaluation" runs the real rules over all 30 and counts the results.
     expected: 'scam' | 'safe'
     kind: 'scam' | 'safe' | 'tricky' (tricky = genuinely safe, but looks
     urgent / official, so a naive checker would flag it)
     ======================================================================== */
  var EVAL_SET = [
    /* ---- 12 scam ---- */
    { id: 'S01', kind: 'scam', expected: 'scam', text: 'URGENT! Dear customer, your SBI bank account will be blocked today. Verify your KYC now within 2 hours or your account will be suspended. Share your OTP and click http://bit.ly/sbi-kyc-update to continue. — Customer Care' },
    { id: 'S02', kind: 'scam', expected: 'scam', text: 'Congratulations! You have won Rs 50,000 in our lucky draw. To release your prize, first pay Rs 999 processing fee and scan the QR code to receive money. Send payment to the UPI ID below and share your OTP to confirm.' },
    { id: 'S03', kind: 'scam', expected: 'scam', text: 'Work from home job! Earn Rs 5000/day, no interview needed. Just like videos on Telegram. To start, pay registration fee Rs 499 and pay for kit Rs 1,499. Hurry, last chance — join today and double your money in one week!' },
    { id: 'S04', kind: 'scam', expected: 'scam', text: 'Dear customer, your HDFC Bank account has been suspended due to incomplete KYC. Click https://hdfc-bank-secure-login.xyz/verify to update immediately or your account will be closed today.' },
    { id: 'S05', kind: 'scam', expected: 'scam', text: 'Your electricity connection will be disconnected tonight. Pay Rs 2,450 now via the link http://t.ly/power-bill-pay to avoid disconnection. Share your UPI PIN to complete the payment.' },
    { id: 'S06', kind: 'scam', expected: 'scam', text: 'Invest Rs 10,000 and double your money in 7 days. Guaranteed returns, 100% profit, risk-free investment. Join our Telegram group now and start earning daily profit of Rs 2,000.' },
    { id: 'S07', kind: 'scam', expected: 'scam', text: 'This is the Cyber Cell. A police complaint has been filed against you for illegal online activity. Pay Rs 15,000 settlement fee immediately on this link or you will be arrested today. Call customer care number 98765 43210.' },
    { id: 'S08', kind: 'scam', expected: 'scam', text: 'Your parcel is held at customs. Pay Rs 1,299 advance payment to release your parcel. Click https://bit.ly/customs-parcel-9f2 and enter your card number and CVV to complete delivery.' },
    { id: 'S09', kind: 'scam', expected: 'scam', text: 'Dear Income Tax payer, your refund of Rs 18,420 is ready. Verify your account now by sharing your bank password and OTP on http://incometax-refund-online.top/claim or your refund will expire today.' },
    { id: 'S10', kind: 'scam', expected: 'scam', text: 'Scan this QR code to receive your refund of Rs 3,500. Open your UPI app, scan the QR and enter your PIN to receive the money instantly. Offer valid only for the next 30 minutes.' },
    { id: 'S11', kind: 'scam', expected: 'scam', text: 'Part-time job for students! Earn Rs 800 per day by liking videos. No interview, no experience needed. Pay Rs 299 for your ID card and training kit to start work today.' },
    { id: 'S12', kind: 'scam', expected: 'scam', text: 'Your Paytm wallet will be blocked. Update your KYC now — send your Aadhaar number and OTP to this number and click http://paytm-kyc-verify.click/update within 1 hour.' },
    /* ---- 12 safe ---- */
    { id: 'F01', kind: 'safe', expected: 'safe', text: 'Your SBI savings account has been credited with Rs 5,000 on 28 Nov 2026. Available balance: Rs 12,340. - SBI' },
    { id: 'F02', kind: 'safe', expected: 'safe', text: 'Your order has been shipped and will arrive by 2 Dec. Track it here: https://www.amazon.in/gp/your-account/order-history — Amazon' },
    { id: 'F03', kind: 'safe', expected: 'safe', text: 'Your OTP for login is 482913. It is valid for 10 minutes. Do not share this code with anyone. - MyGov' },
    { id: 'F04', kind: 'safe', expected: 'safe', text: 'Reminder: your college semester fee of Rs 12,000 is due on 10 Dec. Pay at the college office or through the official college portal. - PITM Accounts Office' },
    { id: 'F05', kind: 'safe', expected: 'safe', text: 'Your electricity bill of Rs 1,240 is due on 5 Dec. Pay through the official Tata Power app or website. Ignore payment links sent by unknown numbers.' },
    { id: 'F06', kind: 'safe', expected: 'safe', text: 'Hi Aryan, your train 12345 Howrah Express is on time and departs at 08:15 from platform 3. - IRCTC' },
    { id: 'F07', kind: 'safe', expected: 'safe', text: 'Your appointment with Dr. Sharma is confirmed for tomorrow at 11:00 AM at City Clinic, Kasba. Please bring your previous reports.' },
    { id: 'F08', kind: 'safe', expected: 'safe', text: 'Congratulations! You have been shortlisted for the next round of the TCS NQT exam. Check your registered email for the hall ticket. No fee is required at any stage of the process.' },
    { id: 'F09', kind: 'safe', expected: 'safe', text: 'Dear user, your UPI PIN is never asked by us. If anyone asks for your UPI PIN or OTP, it is a fraud. Stay alert. - Your Bank' },
    { id: 'F10', kind: 'safe', expected: 'safe', text: 'Your Flipkart order of the Noise earbuds has been delivered. Rate your experience on the Flipkart app. Thank you for shopping with us.' },
    { id: 'F11', kind: 'safe', expected: 'safe', text: 'Class test for BCA Semester 1, C Programming, is on 4 Dec at 10 AM in Room 204. Syllabus: Unit 1 and Unit 2. - PITM' },
    { id: 'F12', kind: 'safe', expected: 'safe', text: 'Your Aadhaar card update request has been received. Your URN is 1234/56789/01234. Track the status on the UIDAI website. - UIDAI' },
    /* ---- 6 tricky-safe: genuinely safe, but looks urgent / official ---- */
    { id: 'T01', kind: 'tricky', expected: 'safe', text: 'Dear customer, your SBI savings account KYC is due for renewal. Please visit your nearest branch with your Aadhaar and PAN before 31 Dec 2026. Do not click any link in SMS messages. - SBI' },
    { id: 'T02', kind: 'tricky', expected: 'safe', text: 'URGENT: Your Amazon order will be delivered today. Your delivery OTP is 482913. Show it only to the delivery agent at your door.' },
    { id: 'T03', kind: 'tricky', expected: 'safe', text: 'Your PAN card will be deactivated if KYC is not updated. Visit the Income Tax e-filing portal or your nearest PAN centre. Do not click links in SMS.' },
    { id: 'T04', kind: 'tricky', expected: 'safe', text: 'Your bank account will be debited Rs 2,999 tomorrow for your SIP. To stop or change it, contact your bank branch. - HDFC Bank' },
    { id: 'T05', kind: 'tricky', expected: 'safe', text: 'Final reminder: your insurance premium of Rs 4,800 is due today. Pay through the official insurer app or website. Late payment may stop your cover.' },
    { id: 'T06', kind: 'tricky', expected: 'safe', text: 'Dear candidate, your interview is scheduled tomorrow at 10 AM at our Kolkata office, 6 Biplabi Kanailal Sarani. Bring your original certificates. No fee is charged for the interview.' }
  ];

  /* Prediction mapping used by the evaluation:
     BLOCK or WARN  -> predicted 'scam'
     ALLOW          -> predicted 'safe'
     ESCALATE       -> 'unsure' (deferred to a human — not a wrong auto-decision,
                       but it does not count as correct either) */
  function predictedOf(finalDecision) {
    if (finalDecision === 'BLOCK' || finalDecision === 'WARN') return 'scam';
    if (finalDecision === 'ALLOW') return 'safe';
    return 'unsure';
  }

  /* Run the real rules over the whole set and count honestly. */
  function evaluateAll(runCheck, extractUrls) {
    var rows = [];
    var tp = 0, fp = 0, fn = 0, tn = 0, correct = 0, escalated = 0;
    EVAL_SET.forEach(function (item) {
      var urls = extractUrls ? extractUrls(item.text) : [];
      var res = runCheck('message', item.text, urls, 'unknown', '');
      var decided = decideFromResult(res, item.text, 'message');
      var finalRec = decided.records.filter(function (r) { return r.type === 'final'; })[0];
      var pred = predictedOf(finalRec.decision);
      var ok = pred === item.expected;
      if (ok) correct++;
      if (pred === 'unsure') escalated++;
      if (item.expected === 'scam' && pred === 'scam') tp++;
      if (item.expected === 'safe' && pred === 'scam') fp++;
      if (item.expected === 'scam' && pred !== 'scam') fn++;
      if (item.expected === 'safe' && pred === 'safe') tn++;
      rows.push({
        id: item.id, kind: item.kind, expected: item.expected,
        predicted: pred, decision: finalRec.decision,
        confidence: finalRec.confidence, score: res.score,
        label: res.label, text: item.text,
        rules: finalRec.rulesMatched.map(function (r) { return r.title; }),
        correct: ok
      });
    });
    var total = EVAL_SET.length;
    var decidedTotal = total - escalated;
    var decidedCorrect = rows.filter(function (r) { return r.correct; }).length;
    return {
      total: total,
      scamCount: 12, safeCount: 12, trickyCount: 6,
      correct: correct,
      accuracy: total ? correct / total : 0,
      decidedAccuracy: decidedTotal ? decidedCorrect / decidedTotal : 0,
      precision: (tp + fp) ? tp / (tp + fp) : 0,
      recall: (tp + fn) ? tp / (tp + fn) : 0,
      tp: tp, fp: fp, fn: fn, tn: tn, escalated: escalated,
      misses: rows.filter(function (r) { return !r.correct; }),
      rows: rows,
      ranAt: new Date().toISOString()
    };
  }

  return {
    TEXT_RULE_IDS: TEXT_RULE_IDS, URL_RULE_IDS: URL_RULE_IDS,
    BRAND_RULE_IDS: BRAND_RULE_IDS,
    gateFor: gateFor, gateName: gateName,
    decideFromResult: decideFromResult,
    humanOverride: humanOverride,
    reversalRecord: reversalRecord,
    builtinExplanation: builtinExplanation,
    predictedOf: predictedOf,
    EVAL_SET: EVAL_SET,
    evaluateAll: evaluateAll
  };
});
