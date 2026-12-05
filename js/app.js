// Sixty Dome BD — app logic. Offline, localStorage only, no network.
(function () {
  'use strict';
  var D = window.SixtyDomeData;
  var KEY = 'sixty-dome-bd-v1';
  var BUS_DEFAULTS = { dhaka: 700, khulna: 150, jashore: 350 };

  var state = load();
  var lang = state.lang || 'en';
  var siteFilter = 'all';
  var siteQuery = '';
  var quizIdx = 0, quizScore = 0, quizRunning = false, quizAnswered = false;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { favs: [], checked: [], notes: '', lang: 'en', quizBest: 0 };
      var s = JSON.parse(raw);
      return {
        favs: Array.isArray(s.favs) ? s.favs : [],
        checked: Array.isArray(s.checked) ? s.checked : [],
        notes: typeof s.notes === 'string' ? s.notes : '',
        lang: s.lang === 'bn' ? 'bn' : 'en',
        quizBest: typeof s.quizBest === 'number' ? s.quizBest : 0
      };
    } catch (e) { return { favs: [], checked: [], notes: '', lang: 'en', quizBest: 0 }; }
  }
  function save() {
    state.lang = lang;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }
  function t(key) { return D.I18N[lang][key] || D.I18N.en[key] || key; }
  function fmt(n) {
    var s = Number(n).toLocaleString('en-US');
    return lang === 'bn' ? D.bnDigits(s) : s;
  }
  function money(n) { return '৳' + fmt(n); }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------- i18n ----------
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    $('langBtn').textContent = t('langBtn');
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }

  // ---------- stats ----------
  function renderStats() {
    var M = D.MOSQUE;
    var stats = [
      { v: fmt(M.domes), l: lang === 'bn' ? 'গম্বুজ' : 'domes' },
      { v: fmt(M.pillars), l: lang === 'bn' ? 'পাথরের স্তম্ভ' : 'stone pillars' },
      { v: lang === 'bn' ? D.bnDigits(M.builtStart + '–' + M.builtEnd) : M.builtStart + '–' + M.builtEnd, l: lang === 'bn' ? 'নির্মিত' : 'built' },
      { v: fmt(M.unescoYear), l: lang === 'bn' ? 'ইউনেস্কো তালিকা' : 'UNESCO listed' }
    ];
    $('factGrid').innerHTML = stats.map(function (s) {
      return '<div class="stat"><b>' + esc(s.v) + '</b><span>' + esc(s.l) + '</span></div>';
    }).join('');
  }

  // ---------- guide: open status ----------
  function renderVisit() {
    var now = new Date();
    var st = D.openStatus(now);
    var h = D.hoursFor(now);
    var badge = $('openBadge');
    var labelKey = { 'open-now': 'openNow', 'opens-later': 'opensLater', 'closed-hours': 'closedHours', 'closed-day': 'closedDay', 'half-day': 'halfDay', 'prayer-break': 'prayerBreak' }[st.status] || 'closedHours';
    badge.textContent = t(labelKey);
    badge.className = 'badge' + (st.status === 'open-now' ? '' : (st.status === 'closed-day' || st.status === 'closed-hours' ? ' closed' : ' soon'));
    var today = (lang === 'bn' ? 'আজ: ' : 'Today: ') + (lang === 'bn' ? D.bnDigits(h.label) : h.label);
    if (now.getDay() === 1) today += lang === 'bn' ? ' (সোমবার বিকেলে খোলে)' : ' (Monday opens in the afternoon)';
    if (now.getDay() === 0) today += lang === 'bn' ? ' (রবিবার জাদুঘর বন্ধ)' : ' (museum closed on Sundays)';
    $('hoursToday').textContent = today;
  }

  // ---------- timeline ----------
  function renderTimeline() {
    $('timelineList').innerHTML = D.TIMELINE.map(function (e) {
      return '<li><b>' + (lang === 'bn' ? D.bnDigits(e.year) : e.year) + '</b>' + esc(lang === 'bn' ? e.bn : e.en) + '</li>';
    }).join('');
  }

  // ---------- sites ----------
  function siteName(s) { return lang === 'bn' ? s.bn : s.en; }
  function siteFact(s) { return lang === 'bn' ? s.factBn : s.factEn; }
  function catName(id) {
    var c = D.CATEGORIES.find(function (x) { return x.id === id; });
    return c ? (lang === 'bn' ? c.bn : c.en) : id;
  }
  function filteredSites() {
    var q = siteQuery.trim().toLowerCase();
    return D.SITES.filter(function (s) {
      if (siteFilter !== 'all' && s.cat !== siteFilter) return false;
      if (!q) return true;
      return (s.en + ' ' + s.bn + ' ' + s.id).toLowerCase().indexOf(q) !== -1;
    });
  }
  function renderChips() {
    $('siteChips').innerHTML = D.CATEGORIES.map(function (c) {
      return '<button class="chip' + (siteFilter === c.id ? ' active' : '') + '" data-cat="' + c.id + '" type="button">' + esc(lang === 'bn' ? c.bn : c.en) + '</button>';
    }).join('');
    document.querySelectorAll('#siteChips .chip').forEach(function (b) {
      b.addEventListener('click', function () { siteFilter = b.getAttribute('data-cat'); renderSites(); });
    });
  }
  function renderSites() {
    renderChips();
    var list = filteredSites();
    $('siteCount').textContent = fmt(list.length) + ' ' + t('countSites');
    if (!list.length) {
      $('siteGrid').innerHTML = '<p class="card">' + esc(lang === 'bn' ? 'কোনো স্থান পাওয়া যায়নি।' : 'No sites found.') + '</p>';
      return;
    }
    $('siteGrid').innerHTML = list.map(function (s) {
      var fav = state.favs.indexOf(s.id) !== -1;
      return '<article class="card"><div class="site-head"><h3>' + esc(siteName(s)) + '</h3>' +
        '<button class="fav-btn' + (fav ? ' on' : '') + '" data-fav="' + s.id + '" type="button" aria-label="favourite">' + (fav ? '★' : '☆') + '</button></div>' +
        '<p class="cat">' + esc(catName(s.cat)) + '</p><p>' + esc(siteFact(s)) + '</p></article>';
    }).join('');
    document.querySelectorAll('#siteGrid [data-fav]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-fav');
        var i = state.favs.indexOf(id);
        if (i === -1) state.favs.push(id); else state.favs.splice(i, 1);
        save(); renderSites(); renderMine();
      });
    });
  }

  // ---------- plan ----------
  function readPlan() {
    return {
      travellers: $('travellers').value,
      busFare: $('busFare').value,
      localFare: $('localFare').value,
      nights: $('nights').value,
      hotelRate: $('hotelRate').value,
      adults: $('entryAdults').value,
      students: $('entryStudents').value,
      foreign: $('entryForeign').value
    };
  }
  function renderPlan() {
    var r = D.tripTotal(readPlan());
    $('calcBus').textContent = money(r.bus);
    $('calcLocal').textContent = money(r.local);
    $('calcEntry').textContent = money(r.entry);
    $('calcHotel').textContent = money(r.hotel);
    $('calcTotal').textContent = money(r.total);
    $('calcPerPerson').textContent = money(r.perPerson);
  }
  function renderRoutes() {
    $('routesList').innerHTML = D.ROUTES.map(function (r) {
      return '<article class="card"><h3>' + esc(lang === 'bn' ? r.bn : r.en) + '</h3>' +
        '<p>' + esc(lang === 'bn' ? r.timeBn : r.timeEn) + ' · ' + esc(lang === 'bn' ? r.costBn : r.costEn) + '</p>' +
        '<p>' + esc(lang === 'bn' ? r.bnDetail : r.enDetail) + '</p></article>';
    }).join('');
  }
  function renderDayplan() {
    $('dayplanList').innerHTML = D.DAYPLAN.map(function (d) {
      return '<li><b>' + esc(lang === 'bn' ? d.timeBn : d.timeEn) + '</b>' + esc(lang === 'bn' ? d.bn : d.en) + '</li>';
    }).join('');
  }
  function renderTips() {
    $('tipsList').innerHTML = D.TIPS.map(function (x) {
      return '<li>' + esc(lang === 'bn' ? x.bn : x.en) + '</li>';
    }).join('');
  }

  // ---------- quiz ----------
  function quizQuestion() { return D.QUIZ[quizIdx]; }
  function renderQuizScore() {
    $('quizScore').textContent = fmt(quizScore) + ' / ' + fmt(D.QUIZ.length);
    $('bestScore').textContent = fmt(state.quizBest) + ' / ' + fmt(D.QUIZ.length);
  }
  function renderQuiz() {
    renderQuizScore();
    if (!quizRunning) {
      $('quizStartBtn').hidden = false;
      $('quizQ').textContent = '';
      $('quizOpts').innerHTML = '';
      $('quizFeedback').textContent = '';
      $('quizNextBtn').hidden = true;
      return;
    }
    $('quizStartBtn').hidden = true;
    var q = quizQuestion();
    $('quizQ').innerHTML = '<p><strong>' + (lang === 'bn' ? 'প্রশ্ন ' + fmt(quizIdx + 1) + ' / ' + fmt(D.QUIZ.length) : 'Question ' + (quizIdx + 1) + ' of ' + D.QUIZ.length) + '</strong> — ' + esc(lang === 'bn' ? q.qBn : q.qEn) + '</p>';
    var opts = lang === 'bn' ? q.optionsBn : q.optionsEn;
    $('quizOpts').innerHTML = opts.map(function (o, i) {
      return '<button class="opt" type="button" data-opt="' + i + '">' + esc(o) + '</button>';
    }).join('');
    $('quizFeedback').textContent = '';
    $('quizNextBtn').hidden = true;
    quizAnswered = false;
    document.querySelectorAll('#quizOpts .opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (quizAnswered) return;
        quizAnswered = true;
        var chosen = Number(b.getAttribute('data-opt'));
        var ok = chosen === q.answer;
        if (ok) quizScore++;
        document.querySelectorAll('#quizOpts .opt').forEach(function (x) {
          x.disabled = true;
          if (Number(x.getAttribute('data-opt')) === q.answer) x.classList.add('right');
          else if (x === b) x.classList.add('wrong');
        });
        $('quizFeedback').textContent = (ok ? t('correct') : t('wrong')) + ' ' + (lang === 'bn' ? q.factBn : q.factEn);
        renderQuizScore();
        $('quizNextBtn').hidden = false;
        $('quizNextBtn').textContent = (quizIdx === D.QUIZ.length - 1) ? t('quizDone') : t('quizNext');
      });
    });
  }

  // ---------- my visit ----------
  function renderMine() {
    $('favCount').textContent = fmt(state.favs.length);
    $('favList').textContent = state.favs.length
      ? state.favs.map(function (id) {
          var s = D.SITES.find(function (x) { return x.id === id; });
          return s ? siteName(s) : id;
        }).join(', ')
      : t('empty');
    var done = state.checked.length;
    $('checkCount').textContent = fmt(done) + '/' + fmt(D.CHECKLIST.length);
    $('checkList').innerHTML = D.CHECKLIST.map(function (c) {
      var on = state.checked.indexOf(c.id) !== -1;
      return '<li><label><input type="checkbox" data-check="' + c.id + '"' + (on ? ' checked' : '') + '> ' + esc(lang === 'bn' ? c.bn : c.en) + '</label></li>';
    }).join('');
    document.querySelectorAll('#checkList input[type=checkbox]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var id = cb.getAttribute('data-check');
        var i = state.checked.indexOf(id);
        if (cb.checked && i === -1) state.checked.push(id);
        if (!cb.checked && i !== -1) state.checked.splice(i, 1);
        save(); renderMine();
      });
    });
    if ($('notesArea').value !== state.notes) $('notesArea').value = state.notes;
  }

  // ---------- render all ----------
  function renderAll() {
    applyI18n();
    renderStats();
    renderVisit();
    renderTimeline();
    renderSites();
    renderPlan();
    renderRoutes();
    renderDayplan();
    renderTips();
    renderQuiz();
    renderMine();
  }

  // ---------- events ----------
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('active'); });
      document.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      $('tab-' + b.getAttribute('data-tab')).classList.add('active');
    });
  });
  $('langBtn').addEventListener('click', function () {
    lang = lang === 'en' ? 'bn' : 'en';
    save(); renderAll();
  });
  $('siteSearch').addEventListener('input', function () {
    siteQuery = $('siteSearch').value;
    renderSites();
  });
  ['travellers', 'busFare', 'localFare', 'nights', 'hotelRate', 'entryAdults', 'entryStudents', 'entryForeign'].forEach(function (id) {
    $(id).addEventListener('input', renderPlan);
  });
  $('fromCity').addEventListener('change', function () {
    $('busFare').value = BUS_DEFAULTS[$('fromCity').value] || 700;
    renderPlan();
  });
  $('quizStartBtn').addEventListener('click', function () {
    quizIdx = 0; quizScore = 0; quizRunning = true;
    renderQuiz();
  });
  $('quizNextBtn').addEventListener('click', function () {
    quizIdx++;
    if (quizIdx >= D.QUIZ.length) {
      if (quizScore > state.quizBest) { state.quizBest = quizScore; save(); }
      quizRunning = false;
      $('quizFeedback').textContent = t('quizDone') + ' ' + t('quizScore') + ': ' + fmt(quizScore) + ' / ' + fmt(D.QUIZ.length);
      renderQuiz();
      return;
    }
    renderQuiz();
  });
  $('notesArea').addEventListener('input', function () {
    state.notes = $('notesArea').value;
    save();
    $('savedNote').textContent = t('saved');
  });
  $('exportBtn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sixty-dome-bd-visit.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('importBtn').addEventListener('click', function () { $('importFile').click(); });
  $('importFile').addEventListener('change', function () {
    var f = $('importFile').files && $('importFile').files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var s = JSON.parse(reader.result);
        if (!s || typeof s !== 'object' || !Array.isArray(s.favs) || !Array.isArray(s.checked)) throw new Error('bad file');
        state.favs = s.favs.filter(function (id) { return D.SITES.some(function (x) { return x.id === id; }); });
        state.checked = s.checked.filter(function (id) { return D.CHECKLIST.some(function (x) { return x.id === id; }); });
        state.notes = typeof s.notes === 'string' ? s.notes : '';
        state.quizBest = typeof s.quizBest === 'number' ? s.quizBest : 0;
        save(); renderAll();
        $('savedNote').textContent = t('saved');
      } catch (e) {
        $('savedNote').textContent = lang === 'bn' ? 'অবৈধ ফাইল — আমদানি হয়নি।' : 'Invalid file — nothing imported.';
      }
    };
    reader.readAsText(f);
    $('importFile').value = '';
  });
  $('eraseBtn').addEventListener('click', function () {
    var ans = prompt(t('eraseConfirm'));
    if (ans !== 'DELETE') return;
    state = { favs: [], checked: [], notes: '', lang: lang, quizBest: 0 };
    save(); renderAll();
  });

  renderAll();
})();
