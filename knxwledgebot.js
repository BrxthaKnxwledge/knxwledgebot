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

  // Live desk + disagreement + 2.0 honesty cards
  var desk = document.createElement('div');
  desk.className = 'card kbDesk';
  desk.innerHTML = '<h2>Live desk</h2><p class="small">KnxwledgeBot watches the same frozen v1.4.1 brain as The Prophet. A lean near 50% is a coin flip, not knowledge. Ask above max means do not pay — the max is never lowered to force a trade.</p><h3>2.0 shadow</h3><p class="small">Prophet 2.0 recorder is a shadow challenger, not promoted. It earns its place on graded evidence only; no probabilities shown here until acceptance.</p><h3>Disagreement</h3><p class="small">Signal disagreements are listed in Full mode (Signals / disagreement rows) — mixed evidence lowers the grade, honestly.</p>';
  document.body.appendChild(desk);
})();
