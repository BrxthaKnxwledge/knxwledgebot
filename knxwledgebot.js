// KnxwledgeBot rebrand + brain UI layer — display only, zero model weight.
// Reads already-rendered DOM (probabilities/grade/reversal/flip risk) for
// honest mascot/meter states; never computes or alters the frozen model.
(function () {
  function $(id) { return document.getElementById(id); }
  function txt(sel, v) { var e = document.querySelector(sel); if (e) e.textContent = v; }
  txt('header h1', 'KnxwledgeBot');
  txt('.tagline', 'Thinking hard, one graded call at a time. Paper only — right side, right price, or no trade.');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', '#87ceeb');

  var img = document.querySelector('.headMark img');
  if (img) { img.src = 'brain.png'; img.alt = 'KnxwledgeBot brain mascot'; }
  var mood = document.createElement('div');
  mood.id = 'kbBrainMood'; mood.setAttribute('aria-live', 'polite');
  var titles = document.querySelector('.headTitles');
  if (titles) titles.appendChild(mood);

  var q = $('viewQuick'); if (q) q.textContent = 'Condensed';
  var f = $('viewFull'); if (f) f.textContent = 'Full';
  document.querySelectorAll('[data-gfnav]').forEach(function (b) {
    var k = b.getAttribute('data-gfnav');
    if (k === 'learn') b.textContent = '✨ 2.0';
    if (k === 'call') b.textContent = '🧠 Call';
    if (k === 'more') b.textContent = '••• More';
  });

  // Signaled headline mirror (DOWN deep rose, UP green — distinct from pink)
  var hero = $('spDir');
  if (hero) {
    var h = document.createElement('div');
    h.id = 'kbSignaled'; h.className = 'big';
    hero.parentNode.insertBefore(h, hero);
    new MutationObserver(function () {
      var t = hero.textContent.trim();
      h.textContent = /UP|DOWN/.test(t) ? ('Signaled ' + t.replace(/[^A-Z]/g, '') + '.') : '';
      h.style.color = /DOWN/.test(t) ? '#e11d48' : '#059669';
    }).observe(hero, { childList: true, characterData: true, subtree: true });
  }

  /* 2. Equation bubbles floating in the header (decorative, aria-hidden) */
  var header = document.querySelector('header');
  if (header) {
    [['π', 44, '6%', '8%', '0s'], ['√x', 38, '84%', '6%', '.9s'],
     ['Σ', 34, '72%', '58%', '1.7s'], ['Δ%', 42, '14%', '62%', '2.4s'],
     ['EV', 36, '90%', '38%', '3.1s']].forEach(function (b) {
      var s = document.createElement('span');
      s.className = 'kbBubble'; s.textContent = b[0];
      s.setAttribute('aria-hidden', 'true');
      s.style.width = s.style.height = b[1] + 'px';
      s.style.left = b[2]; s.style.top = b[3];
      s.style.fontSize = Math.round(b[1] * 0.42) + 'px';
      s.style.animationDelay = b[4];
      header.appendChild(s);
    });
  }

  /* 4. Brainwave EEG line behind the probability bar */
  var probbar = document.querySelector('.probbar');
  if (probbar && probbar.parentNode) {
    var wrap = document.createElement('div');
    wrap.className = 'kbEegWrap';
    probbar.parentNode.insertBefore(wrap, probbar);
    wrap.innerHTML = '<svg class="kbEeg" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline points="0,17 28,17 38,6 48,28 58,17 92,17 102,3 112,31 122,17 156,17 166,8 176,26 186,17 220,17 230,4 240,30 250,17 300,17"/></svg>';
    wrap.appendChild(probbar);
  }

  /* 6. Thinking meter: flip-risk strain gauge (reads rendered flip %) */
  var flipBar = $('spFlipBar');
  var meterNeedle = null, meterLabel = null;
  if (flipBar && flipBar.parentNode && flipBar.parentNode.parentNode) {
    var meter = document.createElement('div');
    meter.className = 'kbMeter';
    meter.innerHTML = '<div class="kbMeterHead"><span>THINKING METER · FLIP-RISK STRAIN</span><b id="kbMeterVal">—</b></div>' +
      '<div class="kbMeterTrack"><div class="kbMeterNeedle" id="kbMeterNeedle" style="left:50%"></div></div>' +
      '<div class="kbMeterScale"><span>calm brain</span><span>thinking hard</span><span>brain strain</span></div>';
    flipBar.parentNode.parentNode.insertBefore(meter, flipBar.parentNode.nextSibling);
    meterNeedle = $('kbMeterNeedle'); meterLabel = $('kbMeterVal');
  }

  /* 1+6. Brain reacts + meter, from honest rendered states only.
     Priority: confirmed flip (dizzy) > Grade A (smile) > coin-flip
     (thinking, top probability < 55%) > calm. */
  function pct(id) {
    var e = $(id); if (!e) return null;
    var m = /([\d.]+)\s*%/.exec(e.textContent || '');
    return m ? parseFloat(m[1]) : null;
  }
  function react() {
    if (!img) return;
    var alert = $('spReversalAlert');
    var flipped = !!(alert && alert.style.display !== 'none' &&
      /CONFIRMED|FLIP/.test(alert.textContent || ''));
    var grade = ($('spGrade') || {}).textContent || '';
    var up = pct('probUpLab'), down = pct('probDownLab');
    var top = (up == null || down == null) ? null : Math.max(up, down);
    var flip = pct('spFlipVal');
    img.classList.remove('kb-thinking', 'kb-smile', 'kb-dizzy');
    if (flipped) {
      img.classList.add('kb-dizzy');
      mood.textContent = 'Flip confirmed — dizzy, original call stands.';
    } else if (/Grade\s*A\b/.test(grade)) {
      img.classList.add('kb-smile');
      mood.textContent = 'Grade A evidence — smiling, still paper only.';
    } else if (top != null && top < 55) {
      img.classList.add('kb-thinking');
      mood.textContent = 'Thinking hard — coin-flip territory (' + top.toFixed(1) + '%).';
    } else if (top != null) {
      mood.textContent = 'Focused — ' + top.toFixed(1) + '% lean, price still decides.';
    } else {
      mood.textContent = 'Warming up the brain…';
    }
    if (meterNeedle && flip != null) {
      meterNeedle.style.left = Math.max(0, Math.min(100, flip)) + '%';
      meterLabel.textContent = flip.toFixed(1) + '% flip risk · ' +
        (flip <= 35 ? 'calm brain' : flip < 45 ? 'thinking hard' : 'brain strain');
    }
  }
  react();
  setInterval(react, 1000);
  ['spGrade', 'probUpLab', 'probDownLab', 'spFlipVal', 'spReversalAlert'].forEach(function (id) {
    var e = $(id);
    if (e && window.MutationObserver) new MutationObserver(react).observe(e,
      { childList: true, characterData: true, subtree: true,
        attributes: true, attributeFilter: ['style'] });
  });

  /* ===== Grok-layout replica (2026-12-25): wave header, Condensed|Full,
     tabs Call/Record/2.0/Chart/More swapping in place, hero Signaled,
     contract + risk cards, maxi charts, live desk/disagreement.
     Existing cards/nodes are MOVED (IDs/handlers preserved); new Grok
     elements mirror already-rendered values only. Zero model weight. */
  function mk(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function cardByHead(root, re) {
    var found = null;
    root.querySelectorAll(':scope > .card, :scope > .cols').forEach(function (c) {
      if (!found && re.test(c.textContent.slice(0, 120))) found = c;
    });
    return found;
  }
  var mirrors = []; // [targetEl, sourceId, fn]
  function mirror(target, srcId, fn) { mirrors.push([target, srcId, fn]); }
  function runMirrors() {
    mirrors.forEach(function (m) {
      var s = $(m[1]); if (!s) return;
      var v = (s.textContent || '').trim();
      m[0].textContent = m[2] ? m[2](v) : v;
    });
  }

  /* Header: disclaimer + LIVE pill at curved wave edge */
  var disc = mk('div', 'kbDisclaimer',
    'Paper only. Right side, right price, or no trade. Pull down to refresh.');
  var tagline = document.querySelector('.tagline');
  if (tagline) tagline.after(disc);
  var edge = mk('div', 'kbHeaderEdge',
    '<span class="kbLivePill"><span class="liveDot" aria-hidden="true"></span>LIVE</span>' +
    '<span id="kbEdgeWindow">window loading…</span>');
  if (header) header.appendChild(edge);
  mirror(edge.querySelector('#kbEdgeWindow'), 'windowLabel', function (v) {
    var l = ($('leftLabel') || {}).textContent || '';
    return v + (l && l !== '—' ? ' · ' + l + ' left' : '');
  });

  /* Condensed | Full segmented control directly under header */
  var density = document.querySelector('.density');
  var viewMore = $('viewMore'); if (viewMore) viewMore.style.display = 'none';
  if (density && header) header.after(density);
  document.body.classList.add('kb-condensed');
  function setDensity(full) {
    document.body.classList.toggle('kb-full', full);
    document.body.classList.toggle('kb-condensed', !full);
    if (q) q.classList.toggle('on', !full);
    if (f) f.classList.toggle('on', full);
    document.body.classList.remove('learn-open');
  }
  [q, f].forEach(function (b) {
    if (!b) return;
    b.addEventListener('click', function (e) {
      e.stopPropagation(); e.stopImmediatePropagation();
      setDensity(b === f);
    }, true);
  });

  /* Tab panels */
  var panels = {};
  var wrap = mk('main', 'kbPanels');
  var sticky = document.querySelector('.stickyRecord');
  (density || header).after(wrap);
  ['call', 'record', 'two', 'chart', 'more'].forEach(function (k) {
    var p = mk('section', 'kbPanel'); p.id = 'kbTab-' + k;
    p.setAttribute('aria-label', k);
    if (k !== 'call') p.style.display = 'none';
    panels[k] = p; wrap.appendChild(p);
  });
  function move(node, tab, fullOnly) {
    if (!node) return;
    if (fullOnly) node.classList.add('kb-full-only');
    panels[tab].appendChild(node);
  }

  var dMore = document.querySelector('.d-more');
  var dFull = document.querySelector('.d-full');
  var quick = $('quickCard');
  move(quick, 'call');

  /* Hero Grok elements inside quick card */
  var liveOnly = quick ? quick.querySelector('.liveOnly') : null;
  if (liveOnly) {
    var eyebrow = mk('div', 'kbEyebrow', 'QUICK CALL · <span id="kbEyebrowLeft">—</span> LEFT · AUTO');
    liveOnly.prepend(eyebrow);
    mirror(eyebrow.querySelector('#kbEyebrowLeft'), 'leftLabel');
    var sig = $('kbSignaled');
    if (sig) { sig.className = 'kbSignaled'; eyebrow.after(sig); }
    var narr = mk('p', 'kbNarrative', 'Waiting for the live feed — nothing is guessed.');
    mirror(narr, 'spReason');
    if (sig) sig.after(narr);
    var pills = mk('div', 'kbPills',
      '<span class="kbPill kbPillAmber" id="kbDecisionPill">WAITING</span>' +
      '<span class="kbPill" id="kbEdgePill">price discipline on</span>');
    narr.after(pills);
    mirror(pills.querySelector('#kbDecisionPill'), 'spDecision');
    mirror(pills.querySelector('#kbEdgePill'), 'edgeTag');
    var amber = mk('div', 'kbAmberLine', '—');
    mirror(amber, 'spCost', function (v) {
      return /above|over/i.test(v) || /NO TRADE/.test(($('spDecision') || {}).textContent || '')
        ? v + ' Do not pay it.' : v;
    });
    pills.after(amber);
    var probLabels = mk('div', 'kbProbLabels',
      '<span class="good" id="kbUpLab">UP —</span><span class="bad" id="kbDownLab">DOWN —</span>');
    var eeg = liveOnly.querySelector('.kbEegWrap');
    if (eeg) eeg.after(probLabels);
    mirror(probLabels.querySelector('#kbUpLab'), 'probUpLab');
    mirror(probLabels.querySelector('#kbDownLab'), 'probDownLab');
    var tiles3 = mk('div', 'kbTiles3',
      '<div class="tile"><div class="lab">SIGNALED</div><div class="val" id="kbTileSig">pending</div><div class="note">minute-1 original</div></div>' +
      '<div class="tile"><div class="lab">NOW</div><div class="val" id="kbTileNow">—</div><div class="note" id="kbTileNowNote">grade · flip</div></div>' +
      '<div class="tile"><div class="lab">DECISION</div><div class="val kbAmber" id="kbTileDec">—</div><div class="note" id="kbTileDecNote">ask vs max</div></div>');
    var coin = $('coinflip');
    if (coin) coin.after(tiles3); else probLabels.after(tiles3);
    mirror(tiles3.querySelector('#kbTileSig'), 'cardSignaled');
    mirror(tiles3.querySelector('#kbTileNow'), 'cardNow');
    mirror(tiles3.querySelector('#kbTileDec'), 'cardDecision');
    mirror(tiles3.querySelector('#kbTileDecNote'), 'cardDecisionNote');
    var evRows = [
      ['Grade', 'spGrade'], ['Flip risk', 'spFlipVal'],
      ['Buyers vs sellers', 'flow'], ['Charts (shadow/context)', 'chartRead'],
      ['Index used (BRTI approx)', 'estimate'], ['Ask vs max', 'askmax'],
      ['EV after fees', 'ev'], ['Reversal advisory', 'reversal'],
      ['Checkpoint / missed', 'mlMissed'], ['Shadow Brier (not promoted)', 'gateBrier']
    ];
    var evBox = mk('div', 'kbEvidence');
    evRows.forEach(function (r) {
      var row = mk('div', 'kbEvRow',
        '<span>' + r[0] + '</span><b>—</b>');
      mirror(row.querySelector('b'), r[1]);
      evBox.appendChild(row);
    });
    tiles3.after(evBox);
    var notes = mk('div', 'kbHeroNotes small mut',
      'This phone may sleep. A window not on screen is marked not called — ' +
      'missed checkpoints stay MISSED, never backfilled. Shadow results are ' +
      'not promoted until they beat the ledger on graded evidence.');
    evBox.after(notes);
  }

  /* Contract price action + Risk/reward cards (Call, condensed) */
  var contract = mk('div', 'card kbContract',
    '<h2>Contract price action</h2>' +
    '<div class="kbContractTop"><span class="good" id="kbYesAsk">UP —</span>' +
    '<span class="bad" id="kbNoAsk">DOWN —</span>' +
    '<b id="kbContractLeft">— left</b></div>' +
    '<div class="kbGrid2">' +
    '<div class="tile"><div class="lab">DISTANCE TO TARGET</div><div class="val" id="kbDist">—</div><div class="note" id="kbDistNote">estimate vs target</div></div>' +
    '<div class="tile"><div class="lab">TARGET (FLOOR STRIKE)</div><div class="val" id="kbTarget">—</div></div>' +
    '<div class="tile"><div class="lab">ESTIMATE VS TARGET</div><div class="val" id="kbEst">—</div></div>' +
    '<div class="tile"><div class="lab">FLIP NEEDS</div><div class="val" id="kbFlipNeeds">—</div></div></div>');
  panels.call.appendChild(contract);
  mirror(contract.querySelector('#kbYesAsk'), 'centUp', function (v) { return 'UP ' + v; });
  mirror(contract.querySelector('#kbNoAsk'), 'centDown', function (v) { return 'DOWN ' + v; });
  mirror(contract.querySelector('#kbContractLeft'), 'leftLabel', function (v) { return v + ' left.'; });
  mirror(contract.querySelector('#kbDist'), 'stripDist');
  mirror(contract.querySelector('#kbDistNote'), 'stripDistNote');
  mirror(contract.querySelector('#kbTarget'), 'stripTarget');
  mirror(contract.querySelector('#kbEst'), 'estimate');
  mirror(contract.querySelector('#kbFlipNeeds'), 'flipneeds');

  var risk = mk('div', 'card kbRisk',
    '<h2>Risk / reward</h2>' +
    '<div class="kbEvRow"><span>Max worth paying</span><b id="kbRrMax">—</b></div>' +
    '<div class="kbEvRow"><span>EV at the ask</span><b id="kbRrEv">—</b></div>' +
    '<h3>One thing to watch.</h3><p class="small" id="kbOneThing">—</p>' +
    '<p class="small mut">Ask above max means do not pay. The max is never ' +
    'lowered to force a trade. A lean near 50% is not knowledge.</p>');
  panels.call.appendChild(risk);
  mirror(risk.querySelector('#kbRrMax'), 'gfRrMax');
  mirror(risk.querySelector('#kbRrEv'), 'gfRrEv');
  mirror(risk.querySelector('#kbOneThing'), 'oneThing');

  /* Full-mode Call additions: existing cards + Engines/Why/Quiet */
  if (dMore) {
    move(cardByHead(dMore, /Warnings/), 'call', true);
    move(cardByHead(dMore, /Decision/), 'call', true);
    move(cardByHead(dMore, /Risk &/), 'call', true);
    move(cardByHead(dMore, /Reasoning/), 'call', true);
  }
  var engines = mk('div', 'card kb-full-only',
    '<h2>Engines</h2><div class="kbTiles3 kbTiles4">' +
    '<div class="tile"><div class="lab">MODEL</div><div class="val" id="kbEngModel">—</div></div>' +
    '<div class="tile"><div class="lab">MARKET-IMPLIED</div><div class="val" id="kbEngMkt">—</div></div>' +
    '<div class="tile"><div class="lab">BLENDED</div><div class="val" id="kbEngBlend">—</div></div>' +
    '<div class="tile"><div class="lab">FLOW</div><div class="val" id="kbEngFlow">—</div></div></div>' +
    '<h3>Why no trade — checklist</h3><div class="small mono" id="kbWhyChecks">—</div>' +
    '<h3>Quiet zone</h3><div class="small" id="kbQuiet">—</div>' +
    '<h3>Signals / checkpoints</h3><div class="small" id="kbSignals">—</div>');
  panels.call.appendChild(engines);
  mirror(engines.querySelector('#kbEngModel'), 'spModelP');
  mirror(engines.querySelector('#kbEngMkt'), 'spImpliedP');
  mirror(engines.querySelector('#kbEngBlend'), 'spBlendedP');
  mirror(engines.querySelector('#kbEngFlow'), 'flow');
  mirror(engines.querySelector('#kbWhyChecks'), 'spChecks');
  mirror(engines.querySelector('#kbQuiet'), 'quietVal');
  mirror(engines.querySelector('#kbSignals'), 'signalsList');
  if (dMore) move(cardByHead(dMore, /Live Tape/), 'call', true);
  if (dFull) {
    move(dFull.querySelector('.cols'), 'call', true);
    move(cardByHead(dFull, /Signal \/ Confidence/), 'call', true);
    move(cardByHead(dFull, /Timeline/), 'call', true);
    move(cardByHead(dFull, /Live Tickers/), 'call', true);
  }

  /* Record tab */
  if (sticky) panels.record.appendChild(sticky);
  if (dMore) move(cardByHead(dMore, /Prophecies Fulfilled/), 'record');
  if (dFull) {
    move(cardByHead(dFull, /Paper books/), 'record');
    move(cardByHead(dFull, /Journal/), 'record');
  }
  var settledBtn = mk('button', 'act', 'Settled window');
  settledBtn.type = 'button';
  settledBtn.addEventListener('click', function () {
    var rc = $('recentCalls');
    if (rc) rc.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  var exportBtn = $('exportCsv');
  if (exportBtn) exportBtn.after(settledBtn);

  /* 2.0 tab — honest shadow, not promoted */
  var two = mk('div', 'card',
    '<h2>2.0 shadow</h2>' +
    '<p class="small">The next-generation recorder runs in shadow. It is ' +
    '<b>not promoted</b>: it must beat the graded ledger over enough windows ' +
    'before it can touch the call. No 2.0 probabilities are shown until then.</p>' +
    '<div class="kbEvRow"><span>Frozen ledger Brier — the bar</span><b id="kbTwoBrier">—</b></div>' +
    '<div class="kbEvRow"><span>Shadow ev_positive book</span><b id="kbTwoEv">—</b></div>' +
    '<div class="kbEvRow"><span>Agreement with live call</span><b id="kbTwoAgree">—</b></div>' +
    '<div class="kbEvRow"><span>Promotion state</span><b>Not promoted</b></div>');
  panels.two.appendChild(two);
  mirror(two.querySelector('#kbTwoBrier'), 'gateBrier');
  mirror(two.querySelector('#kbTwoEv'), 'gateEv');
  mirror(two.querySelector('#kbTwoAgree'), 'spAgreement');

  /* Chart tab — Maxi charts */
  var chartHead = mk('div', 'card kbMaxiHead',
    '<h2>Maxi charts</h2>' +
    '<div class="kbTf" role="tablist" aria-label="Timeframe">' +
    ['1s', '1m', '5m', '15m'].map(function (t) {
      return '<button type="button" data-kbtf="' + t + '"' +
        (t === '15m' ? ' class="on"' : '') + '>' + t + '</button>';
    }).join('') + '</div>' +
    '<p class="small mut" id="kbTfNote">15m window · price vs target, RSI, ' +
    'MACD and tape panels below, sampled while the app is open — never backfilled.</p>');
  panels.chart.appendChild(chartHead);
  chartHead.querySelectorAll('[data-kbtf]').forEach(function (b) {
    b.addEventListener('click', function () {
      chartHead.querySelectorAll('[data-kbtf]').forEach(function (x) {
        x.classList.toggle('on', x === b);
      });
      chartHead.querySelector('#kbTfNote').textContent =
        b.getAttribute('data-kbtf') + ' label · panels are device-sampled while ' +
        'open (price vs target, RSI, MACD, tape) — never backfilled, zero weight.';
    });
  });
  if (dFull) {
    move($('gcCard'), 'chart');
    move($('ltCard'), 'chart');
  }
  if (dMore) move(cardByHead(dMore, /Live Ticker/), 'chart');

  /* More tab — Live desk + Disagreement (+ Learn/theme retained) */
  var desk = mk('div', 'card kbDesk',
    '<h2>Live desk</h2><p class="small" id="kbDeskNote">—</p>' +
    '<p class="small">KnxwledgeBot thinks with the same frozen v1.4.1 brain. ' +
    'A lean near 50% is a coin flip, not knowledge. Ask above max means do ' +
    'not pay — the max is never lowered to force a trade.</p>' +
    '<button class="act" type="button" id="kbLearnBtn">🎓 Learn — course, terms, quiz</button>');
  panels.more.appendChild(desk);
  mirror(desk.querySelector('#kbDeskNote'), 'readSentence');
  if (dFull) {
    move(cardByHead(dFull, /Disagreement/), 'more');
    move(cardByHead(dFull, /Learning/), 'more');
  }
  var themeRow = document.querySelector('.themeRow');
  if (themeRow) panels.more.appendChild(themeRow);
  var allowLearn = false;
  desk.querySelector('#kbLearnBtn').addEventListener('click', function () {
    allowLearn = true;
    var b = document.querySelector('[data-gfnav="learn"]');
    if (b) b.click();
    allowLearn = false;
  });

  /* Bottom nav: Call / Record / 2.0 / Chart / More, swap in place */
  var navMap = { call: 'call', record: 'record', learn: 'two', chart: 'chart', more: 'more' };
  var navLabels = { call: '◆ Call', record: '▤ Record', learn: '✨ 2.0', chart: '∿ Chart', more: '••• More' };
  function showTab(k) {
    Object.keys(panels).forEach(function (key) {
      panels[key].style.display = key === k ? '' : 'none';
    });
    document.querySelectorAll('[data-gfnav]').forEach(function (b) {
      b.classList.toggle('on', navMap[b.getAttribute('data-gfnav')] === k);
    });
    document.body.classList.remove('learn-open');
    window.scrollTo({ top: 0 });
  }
  document.querySelectorAll('[data-gfnav]').forEach(function (b) {
    var k = b.getAttribute('data-gfnav');
    if (navLabels[k]) b.textContent = navLabels[k];
    b.addEventListener('click', function (e) {
      if (k === 'learn' && allowLearn) return; // Learn button pass-through
      e.stopPropagation(); e.stopImmediatePropagation();
      showTab(navMap[k] || 'call');
    }, true);
  });

  /* Branding: Prophet -> KnxwledgeBot (2.0 shadow name kept) */
  document.querySelectorAll('footer, .headTitles .sub').forEach(function (e) {
    e.textContent = e.textContent.replace(/THE PROPHET/g, 'KNXWLEDGEBOT');
  });
  var foot = document.querySelector('footer');
  if (foot) foot.innerHTML = 'KnxwledgeBot — thinking hard, one graded call at a time.<br>Paper only · v1.4.1 frozen';
  var upsell = $('delayedUpsell');
  if (upsell) upsell.textContent = '🧠 Start 7-day free trial — see the live call';
  document.querySelectorAll('.mlBallImg img').forEach(function (i) {
    i.src = 'brain.png'; i.alt = 'KnxwledgeBot brain mascot';
  });
  var appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (appleTitle) appleTitle.setAttribute('content', 'KnxwledgeBot');

  runMirrors();
  setInterval(runMirrors, 1000);
})();
