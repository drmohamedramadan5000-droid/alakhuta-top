/* Unified 3-Level Ghazawat-Style Drill-Down Engine (how-he-treated-them, day-life, sunan-adhkar) */
(function () {
  'use strict';

  var main = document.querySelector('[data-kh-hub]');
  if (!main) return;
  var hub = main.getAttribute('data-kh-hub');
  var app = document.getElementById('kh-hub-app');
  var searchInput = document.getElementById('kh-hub-search');
  var searchClear = document.getElementById('kh-hub-clear');
  var searchCount = document.getElementById('kh-hub-count');
  var dialog = document.getElementById('kh-topic-dialog');
  if (!app) return;

  var DATA_URLS = {
    'how-he-treated-them': '/data/how-he-treated-them/v6/index.json',
    'day-life': '/data/day-life/v6/index.json',
    'sunan-adhkar': '/data/sunan-adhkar/v6/index.json'
  };
  var dataUrl = DATA_URLS[hub];
  if (!dataUrl) return;

  var state = {
    data: null,
    catMap: {},
    itemMap: {},
    catCache: {},
    view: 'directory',       // 'directory' | 'category' | 'search'
    activeGroup: 'all',      // sunan-adhkar level-1 chapter group
    activeCatId: null,
    activeSubtab: 'all',
    searchQuery: '',
    currentList: [],         // array of light item objects for Prev/Next in dialog
    currentIdx: -1
  };

  function arNum(n) {
    return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  function normAr(s) {
    return String(s || '')
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHref(h) {
    var s = String(h || '').trim();
    if (!s) return '#';
    if (s.charAt(0) === '/' || s.charAt(0) === '#' || /^https?:\/\//i.test(s)) return s;
    return '#';
  }

  function itemUnitLabel(n, hubId) {
    if (hubId === 'how-he-treated-them') {
      if (n === 1) return 'موقف واحد';
      if (n === 2) return 'موقفان';
      if (n >= 3 && n <= 10) return arNum(n) + ' مواقف';
      return arNum(n) + ' موقفًا';
    }
    if (hubId === 'sunan-adhkar') {
      if (n === 1) return 'موقف وسُنّة';
      if (n === 2) return 'موقفان';
      if (n >= 3 && n <= 10) return arNum(n) + ' مواقف';
      return arNum(n) + ' موقفًا';
    }
    if (n === 1) return 'قراءة واحدة';
    if (n === 2) return 'قراءتان';
    if (n >= 3 && n <= 10) return arNum(n) + ' قراءات';
    return arNum(n) + ' قراءة';
  }

  function favKey(id) {
    return hub + '#' + id;
  }

  function readFavs() {
    if (window.KhutaFavs && typeof window.KhutaFavs.localFavs === 'function') {
      return window.KhutaFavs.localFavs();
    }
    try {
      var arr = JSON.parse(localStorage.getItem('noor-bookmarks') || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function isSaved(id) {
    var k = favKey(id);
    return readFavs().some(function (x) { return x && x.u === k; });
  }

  function toggleFav(id, title) {
    var k = favKey(id);
    if (isSaved(id)) {
      if (window.KhutaFavs && typeof window.KhutaFavs.remove === 'function') {
        window.KhutaFavs.remove(k);
      } else {
        try {
          var next = readFavs().filter(function (x) { return x && x.u !== k; });
          localStorage.setItem('noor-bookmarks', JSON.stringify(next));
        } catch (_) {}
      }
      return false;
    }
    if (window.KhutaFavs && typeof window.KhutaFavs.add === 'function') {
      window.KhutaFavs.add({ u: k, t: title, ts: Date.now() });
    } else {
      try {
        var list = readFavs().filter(function (x) { return x && x.u !== k; });
        list.unshift({ u: k, t: title, ts: Date.now() });
        localStorage.setItem('noor-bookmarks', JSON.stringify(list));
      } catch (_) {}
    }
    return true;
  }

  function copyText(txt, btn, doneLabel) {
    var orig = btn.textContent;
    function done() {
      btn.textContent = doneLabel || '✓ تم النسخ';
      btn.classList.add('is-done');
      setTimeout(function () {
        btn.textContent = orig;
        btn.classList.remove('is-done');
      }, 1700);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(function () { fallbackCopy(txt); done(); });
    } else {
      fallbackCopy(txt);
      done();
    }
  }

  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    ta.remove();
  }

  function setHash(h) {
    try {
      var target = h ? ('#' + h) : location.pathname + location.search;
      if (h && location.hash === '#' + h) return;
      if (!h && !location.hash) return;
      history.replaceState(null, '', target);
    } catch (_) {}
  }

  function hasFullFields(it) {
    if (!it) return false;
    if (hub === 'sunan-adhkar') return Array.isArray(it.dhikr) || Array.isArray(it.context) || Array.isArray(it.action) || Array.isArray(it.lesson);
    if (hub === 'how-he-treated-them') return ('summary' in it) || Array.isArray(it.matns);
    return ('lead' in it) || Array.isArray(it.matns);
  }

  function loadCategoryFull(catId) {
    if (state.catCache[catId]) return Promise.resolve(state.catCache[catId]);
    var cat = state.catMap[catId];
    if (!cat || !cat.file) {
      var mapLocal = {};
      (state.data.items || []).forEach(function (it) { if (it.cat === catId) mapLocal[it.id] = it; });
      state.catCache[catId] = mapLocal;
      return Promise.resolve(mapLocal);
    }
    return fetch(cat.file).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (json) {
      var map = {};
      (json.items || []).forEach(function (it) { map[it.id] = it; });
      state.catCache[catId] = map;
      return map;
    });
  }

  function wireTablist(tablistEl, onSelect) {
    if (!tablistEl) return;
    var tabs = [].slice.call(tablistEl.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        selectTab(idx, false);
      });
      tab.addEventListener('keydown', function (e) {
        var isRtl = getComputedStyle(tablistEl).direction === 'rtl';
        var next = -1;
        if (e.key === 'ArrowLeft') next = isRtl ? idx + 1 : idx - 1;
        else if (e.key === 'ArrowRight') next = isRtl ? idx - 1 : idx + 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        else return;
        e.preventDefault();
        if (next < 0) next = tabs.length - 1;
        if (next >= tabs.length) next = 0;
        selectTab(next, true);
      });
    });

    function selectTab(i, moveFocus) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
      });
      var active = tabs[i];
      if (moveFocus) active.focus();
      try {
        active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } catch (_) {}
      onSelect(active.getAttribute('data-tab-val'));
    }
  }

  function filterCategoryItems(catId, subtabId) {
    var cat = state.catMap[catId];
    var list = state.data.items.filter(function (it) { return it.cat === catId; });
    if (!subtabId || subtabId === 'all' || !cat || !cat.subtabs || !cat.subtabs.length) {
      return list;
    }
    var st = cat.subtabs.find(function (s) { return s.id === subtabId; });
    if (!st || !st.tags || !st.tags.length) return list;
    var tagSet = {};
    st.tags.forEach(function (t) { tagSet[t] = true; });
    return list.filter(function (it) {
      return (it.tags || []).some(function (t) { return tagSet[t]; });
    });
  }

  function gradeShort(g) {
    var s = String(g || '').trim();
    if (!s) return '';
    if (s.indexOf('متفق عليه') >= 0) return '✓ متفق عليه';
    if (s.indexOf('صحيح البخاري') >= 0) return '✓ البخاري';
    if (s.indexOf('صحيح مسلم') >= 0) return '✓ مسلم';
    if (s.indexOf('راجع درجة') >= 0) return '⚠ راجع المصدر';
    if (s.length > 22) return s.slice(0, 20) + '…';
    return s;
  }

  function renderTitleCard(it, idx, showCatBadge) {
    var cat = state.catMap[it.cat];
    var gShort = gradeShort(it.grade);
    var gCls = gShort.indexOf('⚠') >= 0 ? ' kh-tc-badge--warn' : '';
    var topBadge = showCatBadge && cat
      ? '<span class="kh-tc-cat">' + esc(cat.icon) + ' ' + esc(cat.title) + '</span>'
      : '<span class="kh-tc-num">' + esc(arNum(idx + 1)) + '</span>';
    var deepBadge = it.isDeep ? '<span class="kh-tc-deep">★ دراسة موسّعة</span>' : '';
    var primaryTag = deepBadge || ((it.tags && it.tags.length) ? '<span class="kh-tc-tag">#' + esc(it.tags[0]) + '</span>' : '');
    var savedMark = isSaved(it.id) ? '<span class="kh-tc-saved" title="محفوظ في مكتبتي">★</span>' : '';
    return (
      '<button type="button" class="kh-title-card" data-open-id="' + esc(it.id) + '" data-open-idx="' + idx + '">' +
        '<div class="kh-tc-top">' + topBadge +
          '<span class="kh-tc-badges">' + savedMark +
          (gShort ? '<span class="kh-tc-badge' + gCls + '">' + esc(gShort) + '</span>' : '') +
          '</span></div>' +
        '<h3 class="kh-tc-title">' + esc(it.title) + '</h3>' +
        (it.hook ? '<p class="kh-tc-hook">' + esc(it.hook) + '</p>' : '') +
        '<div class="kh-tc-foot">' + primaryTag + '<span class="kh-tc-go">اقرأ ←</span></div>' +
      '</button>'
    );
  }

  function renderDirectory() {
    state.view = 'directory';
    state.activeCatId = null;
    if (searchCount) searchCount.textContent = '';

    var groups = state.data.groups || [];
    var groupsHtml = '';
    if (groups.length) {
      groupsHtml =
        '<div class="kh-tablist-wrap">' +
          '<div class="kh-tablist" role="tablist" aria-label="تصنيف الأبواب">' +
            groups.map(function (g) {
              var on = g.id === state.activeGroup;
              return '<button type="button" role="tab" class="kh-tab" data-tab-val="' + esc(g.id) + '" aria-selected="' + (on ? 'true' : 'false') + '" tabindex="' + (on ? '0' : '-1') + '">' +
                esc(g.label) + ' <span class="kh-tab-cnt">' + arNum(g.count) + '</span></button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var cats = state.data.categories.filter(function (c) {
      if (!groups.length || state.activeGroup === 'all') return true;
      return c.group === state.activeGroup;
    });

    var gridClass = hub === 'sunan-adhkar' ? 'kh-dir-grid kh-dir-grid--compact' : 'kh-dir-grid';
    var sectionTitle = hub === 'sunan-adhkar'
      ? 'اختر بابًا من الأبواب (' + arNum(cats.length) + ')'
      : (hub === 'day-life' ? 'اختر وحدةً من وحدات يومه وليلته ﷺ' : 'اختر القسم الذي تريد تصفّحه');
    var sectionHint = hub === 'sunan-adhkar'
      ? 'اضغط على أي باب لعرض عناوينه، ثم اضغط العنوان لقراءة الذكر والحديث كاملًا'
      : 'اضغط على أي قسم أو تصنيف فرعي لعرض العناوين فقط دون إطالة';

    var cardsHtml = cats.map(function (c) {
      var chips = '';
      if (c.subtabs && c.subtabs.length > 1) {
        chips = '<div class="kh-cat-chips">' +
          c.subtabs.filter(function (s) { return s.id !== 'all' && s.count > 0; }).slice(0, 5).map(function (s) {
            return '<button type="button" class="kh-sub-chip" data-jump-cat="' + esc(c.id) + '" data-jump-sub="' + esc(s.id) + '">' +
              esc(s.label) + ' <small>(' + arNum(s.count) + ')</small></button>';
          }).join('') +
          '</div>';
      }
      var deepN = (typeof c.deepCount === 'number')
        ? c.deepCount
        : state.data.items.filter(function (x) { return x.cat === c.id && x.isDeep; }).length;
      var deepPill = '';
      if (deepN >= c.count && c.count > 0) {
        deepPill = '<span class="kh-tc-deep">★ مكتمل بالدراسات الموسّعة</span>';
      } else if (deepN > 0) {
        deepPill = '<span class="kh-tc-deep">★ ' + arNum(deepN) + ' / ' + arNum(c.count) + ' دراسة موسّعة</span>';
      }
      return (
        '<div class="kh-cat-card" data-cat-card="' + esc(c.id) + '">' +
          '<button type="button" class="kh-cat-main" data-open-cat="' + esc(c.id) + '">' +
            '<div class="kh-cat-top"><span class="kh-cat-ico" aria-hidden="true">' + esc(c.icon) + '</span>' +
            '<span class="kh-cat-cnt">' + esc(itemUnitLabel(c.count, hub)) + '</span></div>' +
            '<h3>' + esc(c.title) + '</h3>' +
            '<p>' + esc(c.desc) + '</p>' +
            deepPill +
            '<span class="kh-cat-cta">عرض العناوين ←</span>' +
          '</button>' +
          chips +
        '</div>'
      );
    }).join('');

    var companionHtml = '';
    if (hub === 'day-life' && state.data.companions && state.data.companions.length) {
      companionHtml =
        '<section class="kh-companion-strip" aria-label="أبواب اليوم والليلة المفصّلة">' +
          '<div class="kh-comp-head"><h2>' + esc(state.data.companionsTitle || 'أبواب اليوم والليلة المفصّلة') + '</h2></div>' +
          '<div class="kh-comp-chips">' +
            state.data.companions.map(function (cp) {
              return '<a class="kh-comp-chip" href="' + esc(safeHref(cp.href)) + '">' + esc(cp.title) + '</a>';
            }).join('') +
          '</div>' +
        '</section>';
    } else if (hub === 'how-he-treated-them') {
      companionHtml =
        '<section class="kh-companion-strip" aria-label="صفحات ومواقف ذات صلة">' +
          '<div class="kh-comp-head"><h2>أقسام قريبة ومكملة</h2><a href="/day-life">يومه وليلته ﷺ ←</a></div>' +
          '<div class="kh-comp-chips">' +
            '<a class="kh-comp-chip" href="/mawaqif-nadira">✨ ٣٠ موقفًا نبويًا نادرًا</a>' +
            '<a class="kh-comp-chip" href="/shamail-hub">شمائله وأوصافه ﷺ</a>' +
            '<a class="kh-comp-chip" href="/sunan-adhkar">السنن والأذكار</a>' +
            '<a class="kh-comp-chip" href="/huququhu-alayna">حقوقه ﷺ علينا</a>' +
            '<a class="kh-comp-chip" href="/qalu-anhu">قالوا عنه ﷺ</a>' +
            '<a class="kh-comp-chip" href="/seerah">أبواب السيرة (٤٦)</a>' +
          '</div>' +
        '</section>';
    } else if (hub === 'sunan-adhkar') {
      companionHtml =
        '<section class="kh-companion-strip" aria-label="أدوات وأقسام قريبة">' +
          '<div class="kh-comp-head"><h2>أقسام وأدوات مكملة</h2><a href="/adhkar">أذكار اليوم التفاعلية ←</a></div>' +
          '<div class="kh-comp-chips">' +
            '<a class="kh-comp-chip" href="/adhkar">أذكار اليوم التفاعلية</a>' +
            '<a class="kh-comp-chip" href="/jummah">سنن يوم الجمعة</a>' +
            '<a class="kh-comp-chip" href="/day-life">يومه وليلته ﷺ</a>' +
            '<a class="kh-comp-chip" href="/how-he-treated-them">كيف كان يعاملهم ﷺ</a>' +
            '<a class="kh-comp-chip" href="/h/">باحث الصحيحين</a>' +
          '</div>' +
        '</section>';
    }

    app.innerHTML =
      '<div class="kh-dir-head"><div><h2>' + esc(sectionTitle) + '</h2><p>' + esc(sectionHint) + '</p></div></div>' +
      groupsHtml +
      '<div class="' + gridClass + '">' + cardsHtml + '</div>' +
      companionHtml;

    if (groups.length) {
      wireTablist(app.querySelector('.kh-tablist'), function (val) {
        state.activeGroup = val;
        renderDirectory();
      });
    }
    app.querySelectorAll('[data-open-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openCategory(btn.getAttribute('data-open-cat'), 'all', true, true);
      });
    });
    app.querySelectorAll('[data-jump-cat]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openCategory(btn.getAttribute('data-jump-cat'), btn.getAttribute('data-jump-sub'), true, true);
      });
    });
  }

  function openCategory(catId, subtabId, scroll, updateHash) {
    var cat = state.catMap[catId];
    if (!cat) return;
    state.view = 'category';
    state.activeCatId = catId;
    state.activeSubtab = subtabId || 'all';
    if (searchInput && searchInput.value) {
      searchInput.value = '';
      state.searchQuery = '';
      if (searchClear) searchClear.hidden = true;
    }
    if (searchCount) searchCount.textContent = '';

    var items = filterCategoryItems(catId, state.activeSubtab);
    state.currentList = items;

    var subtabsHtml = '';
    if (cat.subtabs && cat.subtabs.length > 1) {
      subtabsHtml =
        '<div class="kh-tablist-wrap">' +
          '<div class="kh-tablist" role="tablist" aria-label="تبويبات ' + esc(cat.title) + '">' +
            cat.subtabs.filter(function (s) { return s.count > 0; }).map(function (s) {
              var on = s.id === state.activeSubtab;
              return '<button type="button" role="tab" class="kh-tab" data-tab-val="' + esc(s.id) + '" aria-selected="' + (on ? 'true' : 'false') + '" tabindex="' + (on ? '0' : '-1') + '">' +
                esc(s.label) + ' <span class="kh-tab-cnt">' + arNum(s.count) + '</span></button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var allCats = state.data.categories;
    var catIdx = allCats.findIndex(function (c) { return c.id === catId; });
    var prevCat = catIdx > 0 ? allCats[catIdx - 1] : null;
    var nextCat = catIdx < allCats.length - 1 ? allCats[catIdx + 1] : null;

    var cardsHtml = items.length
      ? '<div class="kh-titles-grid">' + items.map(function (it, i) { return renderTitleCard(it, i, false); }).join('') + '</div>'
      : '<div class="kh-empty-box"><p>لا توجد عناصر في هذا التبويب حاليًا.</p></div>';

    var catPager =
      '<nav class="kh-cat-pager" aria-label="التنقل بين الأقسام">' +
        (prevCat ? '<button type="button" class="kh-nav-pill" data-go-cat="' + esc(prevCat.id) + '">→ السابق: ' + esc(prevCat.title) + '</button>' : '<span></span>') +
        (nextCat ? '<button type="button" class="kh-nav-pill" data-go-cat="' + esc(nextCat.id) + '">التالي: ' + esc(nextCat.title) + ' ←</button>' : '<span></span>') +
      '</nav>';

    app.innerHTML =
      '<section class="kh-cat-view" id="kh-cat-view">' +
        '<div class="kh-cat-bar">' +
          '<button type="button" class="kh-back-btn" id="kh-back-dir">→ العودة لكل الأقسام</button>' +
          '<div class="kh-cat-bar-meta">' +
            '<span class="kh-cat-bar-ico" aria-hidden="true">' + esc(cat.icon) + '</span>' +
            '<div><h2>' + esc(cat.title) + '</h2><p>' + esc(cat.desc) + '</p></div>' +
          '</div>' +
          '<span class="kh-cat-bar-cnt">' + esc(itemUnitLabel(items.length, hub)) + '</span>' +
        '</div>' +
        subtabsHtml +
        '<p class="kh-titles-hint">اختر أي عنوان لفتح موضوعه كاملًا مع الحديث والتخريج:</p>' +
        cardsHtml +
        catPager +
      '</section>';

    // Preload full JSON in background for instant Level 3 opening
    loadCategoryFull(catId).catch(function () {});

    var backBtn = document.getElementById('kh-back-dir');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        setHash('');
        renderDirectory();
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    var tl = app.querySelector('.kh-tablist');
    if (tl) {
      wireTablist(tl, function (val) {
        openCategory(catId, val, false, true);
      });
    }
    app.querySelectorAll('[data-open-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-open-idx'), 10);
        openTopicDialog(btn.getAttribute('data-open-id'), idx);
      });
    });
    app.querySelectorAll('[data-go-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openCategory(btn.getAttribute('data-go-cat'), 'all', true, true);
      });
    });

    if (updateHash) {
      setHash(state.activeSubtab !== 'all' ? ('cat-' + catId + '/' + encodeURIComponent(state.activeSubtab)) : ('cat-' + catId));
    }
    if (scroll) {
      var v = document.getElementById('kh-cat-view');
      if (v) v.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderSearch(qRaw) {
    var q = normAr(qRaw);
    state.searchQuery = qRaw;
    if (searchClear) searchClear.hidden = !q;
    if (!q) {
      if (state.activeCatId) openCategory(state.activeCatId, state.activeSubtab, false, true);
      else renderDirectory();
      return;
    }
    state.view = 'search';
    var tokens = q.split(' ').filter(Boolean);
    var hits = state.data.items.filter(function (it) {
      var hay = it._s || '';
      return tokens.every(function (tk) { return hay.indexOf(tk) >= 0; });
    });
    state.currentList = hits;
    if (searchCount) searchCount.textContent = arNum(hits.length) + ' نتيجة';

    var body = hits.length
      ? '<div class="kh-titles-grid">' + hits.slice(0, 120).map(function (it, i) { return renderTitleCard(it, i, true); }).join('') + '</div>'
      : '<div class="kh-empty-box"><p>لا توجد نتائج مطابقة لعبارة «' + esc(qRaw) + '».</p><button type="button" class="kh-back-btn" id="kh-empty-clear">مسح البحث وعرض الأقسام</button></div>';

    app.innerHTML =
      '<section class="kh-cat-view">' +
        '<div class="kh-cat-bar">' +
          '<button type="button" class="kh-back-btn" id="kh-back-from-search">→ العودة لكل الأقسام</button>' +
          '<div class="kh-cat-bar-meta"><div><h2>نتائج البحث عن «' + esc(qRaw) + '»</h2></div></div>' +
          '<span class="kh-cat-bar-cnt">' + arNum(hits.length) + ' نتيجة</span>' +
        '</div>' +
        body +
      '</section>';

    var b1 = document.getElementById('kh-back-from-search');
    if (b1) b1.addEventListener('click', clearSearch);
    var b2 = document.getElementById('kh-empty-clear');
    if (b2) b2.addEventListener('click', clearSearch);
    app.querySelectorAll('[data-open-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-open-idx'), 10);
        openTopicDialog(btn.getAttribute('data-open-id'), idx);
      });
    });
  }

  function clearSearch() {
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.hidden = true;
    if (searchCount) searchCount.textContent = '';
    state.searchQuery = '';
    renderDirectory();
  }


  function buildRichBlocks(item) {
    var out = '';
    if (item.verses && item.verses.length) {
      out += '<section class="kh-dlg-block kh-dlg-ayah"><h2>📖 الآيات القرآنية الكريمة</h2>' +
        item.verses.map(function (v) {
          return '<blockquote class="kh-dlg-ayah-txt">' + esc(v.text) + '</blockquote>' +
            (v.ref ? '<p class="kh-dlg-ayah-ref">' + esc(v.ref) + '</p>' : '') +
            (v.note ? '<p>' + esc(v.note) + '</p>' : '');
        }).join('') + '</section>';
    }
    if (item.scene && item.scene.length) {
      out += '<section class="kh-dlg-block"><h2>🎬 المشهد والسياق الكامل</h2>' +
        item.scene.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
    }
    if (item.vocab && item.vocab.length) {
      out += '<section class="kh-dlg-block kh-dlg-vocab"><h2>📚 معاني الكلمات والعبارات</h2><dl class="kh-vocab-list">' +
        item.vocab.map(function (v) {
          return '<div class="kh-vocab-row"><dt>' + esc(v.term) + '</dt><dd>' + esc(v.meaning) + '</dd></div>';
        }).join('') + '</dl></section>';
    }
    if (item.commentary && item.commentary.length) {
      out += '<section class="kh-dlg-block kh-dlg-scholars"><h2>🕌 الشرح المفصّل وأقوال أهل العلم</h2>' +
        item.commentary.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
    }
    if (item.fiqhNote) {
      out += '<section class="kh-dlg-block kh-dlg-takeaway"><h2>⚖️ التحرير الفقهي والتمييز</h2><p>' + esc(item.fiqhNote) + '</p></section>';
    }
    if (item.benefits && item.benefits.length) {
      out += '<section class="kh-dlg-block kh-dlg-benefits"><h2>✅ الفوائد التربوية والتطبيق العملي اليوم</h2><ul>' +
        item.benefits.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></section>';
    }
    return out;
  }

  function buildDialogBody(item) {
    var html = '';
    var tags = (item.tags || []).map(function (t) { return '<span class="kh-dlg-tag">#' + esc(t) + '</span>'; }).join('');
    if (tags) html += '<div class="kh-dlg-tags">' + tags + '</div>';

    if (hub === 'sunan-adhkar') {
      if (item.dhikr && item.dhikr.length) {
        html += '<section class="kh-dlg-block kh-dlg-dhikr-box">' +
          '<div class="kh-dlg-block-head"><h2>القول أو الذكر النبوي</h2>' +
          '<button type="button" class="kh-mini-btn" data-copy-block="dhikr">📋 نسخ الذكر</button></div>' +
          item.dhikr.map(function (d) { return '<p class="kh-dlg-dhikr">' + esc(d) + '</p>'; }).join('') +
          '</section>';
      }
      if (item.context && item.context.length) {
        html += '<section class="kh-dlg-block"><h2>السياق والمشهد الكامل</h2>' +
          item.context.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
      }
      if (item.action && item.action.length) {
        html += '<section class="kh-dlg-block"><h2>التصرف النبوي الفعلي</h2>' +
          item.action.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
      }
      if (item.lesson && item.lesson.length) {
        html += '<section class="kh-dlg-block kh-dlg-takeaway"><h2>الدرس الحياتي والتطبيق اليوم</h2>' +
          item.lesson.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
      }
      if ((item.sourceParas && item.sourceParas.length) || (item.sources && item.sources.length)) {
        html += '<section class="kh-dlg-block kh-dlg-sources"><h2>المصدر ودرجة الحديث</h2>' +
          (item.sourceParas || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
          renderSourceLinks(item.sources) + '</section>';
      }
      html += buildRichBlocks(item);
      if (item.related && item.related.length) {
        html += '<section class="kh-dlg-block"><h2>صفحات قريبة من الموضوع</h2><div class="kh-comp-chips">' +
          item.related.map(function (r) {
            return '<a class="kh-comp-chip" href="' + esc(safeHref(r.href)) + '">' + esc(r.title) + '</a>';
          }).join('') + '</div></section>';
      }
    } else if (hub === 'how-he-treated-them') {
      if (item.summary) {
        html += '<section class="kh-dlg-block"><h2>الموقف</h2><p class="kh-dlg-lead">' + esc(item.summary) + '</p></section>';
      }
      if (item.matns && item.matns.length) {
        item.matns.forEach(function (m, mi) {
          html += '<section class="kh-dlg-block kh-dlg-matn-box">' +
            '<div class="kh-dlg-block-head"><h2>' + esc(m.label) + '</h2>' +
            '<button type="button" class="kh-mini-btn" data-copy-matn="' + mi + '">📋 نسخ الحديث</button></div>' +
            '<blockquote class="kh-dlg-matn">' + esc(m.text) + '</blockquote></section>';
        });
      }
      if (item.reflection || item.application) {
        html += '<div class="kh-dlg-duo">' +
          (item.reflection ? '<section class="kh-dlg-block kh-dlg-takeaway"><h2>معنى نتأمله</h2><p>' + esc(item.reflection) + '</p></section>' : '') +
          (item.application ? '<section class="kh-dlg-block kh-dlg-takeaway"><h2>تطبيق عملي</h2><p>' + esc(item.application) + '</p></section>' : '') +
          '</div>';
      }
      (item.extraNotes || []).forEach(function (n) {
        html += '<section class="kh-dlg-block"><h2>' + esc(n.label || 'فائدة') + '</h2><p>' + esc(n.text) + '</p></section>';
      });
      if ((item.sources && item.sources.length) || (item.sourceNotes && item.sourceNotes.length)) {
        html += '<section class="kh-dlg-block kh-dlg-sources"><h2>المصدر الموثّق</h2>' +
          renderSourceLinks(item.sources) +
          (item.sourceNotes || []).map(function (p) { return '<p class="kh-dlg-sn">' + esc(p) + '</p>'; }).join('') +
          '</section>';
      }
      html += buildRichBlocks(item);
      if (item.related && item.related.length) {
        html += '<section class="kh-dlg-block"><h2>مواقف مرتبطة</h2><div class="kh-comp-chips">' +
          item.related.map(function (r) {
            return '<button type="button" class="kh-comp-chip kh-rel-btn" data-open-rel="' + esc(r.id) + '">' + esc(r.title) + ' ←</button>';
          }).join('') + '</div></section>';
      }
    } else {
      // day-life
      if (item.lead) {
        html += '<section class="kh-dlg-block"><p class="kh-dlg-lead">' + esc(item.lead) + '</p></section>';
      }
      if (item.matns && item.matns.length) {
        item.matns.forEach(function (m, mi) {
          html += '<section class="kh-dlg-block kh-dlg-matn-box">' +
            '<div class="kh-dlg-block-head"><h2>' + esc(m.label) + '</h2>' +
            '<button type="button" class="kh-mini-btn" data-copy-matn="' + mi + '">📋 نسخ الحديث</button></div>' +
            '<blockquote class="kh-dlg-matn">' + esc(m.text) + '</blockquote></section>';
        });
      }
      if (item.extraNarrative && item.extraNarrative.length) {
        html += '<section class="kh-dlg-block"><h2>تفاصيل الرواية والشاهد</h2>' +
          item.extraNarrative.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
      }
      if (item.reflection || item.application) {
        html += '<div class="kh-dlg-duo">' +
          (item.reflection ? '<section class="kh-dlg-block kh-dlg-takeaway"><h2>معنى نتأمله</h2><p>' + esc(item.reflection) + '</p></section>' : '') +
          (item.application ? '<section class="kh-dlg-block kh-dlg-takeaway"><h2>تطبيق عملي</h2><p>' + esc(item.application) + '</p></section>' : '') +
          '</div>';
      }
      if (item.classification) {
        html += '<section class="kh-dlg-block"><h2>التصنيف الفقهي والمنهجي</h2><p>' + esc(item.classification) + '</p></section>';
      }
      html += buildRichBlocks(item);
      if (item.sources && item.sources.length) {
        html += '<section class="kh-dlg-block kh-dlg-sources"><h2>التخريج والمصدر الموثّق</h2>' +
          renderSourceLinks(item.sources) + '</section>';
      }
    }
    return html;
  }

  function renderSourceLinks(sources) {
    if (!sources || !sources.length) return '';
    return '<div class="kh-src-links">' + sources.map(function (sr) {
      return '<a class="kh-src-pill" href="' + esc(safeHref(sr.href)) + '">' + esc(sr.label) + ' ↗</a>';
    }).join('') + '</div>';
  }

  function openTopicDialog(itemId, listIdx) {
    if (!dialog) return;
    var light = state.itemMap[itemId];
    if (!light) return;
    if (typeof listIdx === 'number' && listIdx >= 0 && listIdx < state.currentList.length) {
      state.currentIdx = listIdx;
    } else {
      state.currentIdx = state.currentList.findIndex(function (x) { return x.id === itemId; });
    }

    var cat = state.catMap[light.cat];
    var crumbEl = document.getElementById('kh-dlg-crumb');
    var gradeEl = document.getElementById('kh-dlg-grade');
    var titleEl = document.getElementById('kh-dlg-title');
    var bodyEl = document.getElementById('kh-dlg-body');
    var posEl = document.getElementById('kh-dlg-pos');
    var prevBtn = document.getElementById('kh-dlg-prev');
    var nextBtn = document.getElementById('kh-dlg-next');
    var saveBtn = document.getElementById('kh-dlg-save');
    var copyLinkBtn = document.getElementById('kh-dlg-copy');
    var waBtn = document.getElementById('kh-dlg-wa');

    if (crumbEl) crumbEl.textContent = (cat ? (cat.icon + ' ' + cat.title) : '') + (light.numLabel ? (' · ' + light.numLabel) : '');
    if (gradeEl) {
      gradeEl.textContent = light.grade || '';
      gradeEl.hidden = !light.grade;
      gradeEl.className = 'kh-dlg-grade' + ((light.grade || '').indexOf('⚠') >= 0 ? ' is-warn' : '');
    }
    if (titleEl) titleEl.textContent = light.title;
    if (bodyEl) bodyEl.innerHTML = '<div class="kh-dlg-loading">جارٍ فتح الموضوع…</div>';

    if (state.currentIdx >= 0 && state.currentList.length > 0) {
      if (posEl) posEl.textContent = arNum(state.currentIdx + 1) + ' من ' + arNum(state.currentList.length);
      if (prevBtn) prevBtn.disabled = state.currentIdx <= 0;
      if (nextBtn) nextBtn.disabled = state.currentIdx >= state.currentList.length - 1;
    } else {
      if (posEl) posEl.textContent = '';
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
    }

    function updateSaveBtn() {
      if (!saveBtn) return;
      var saved = isSaved(itemId);
      saveBtn.textContent = saved ? '★ محفوظ في مكتبتي' : '☆ حفظ في مكتبتي';
      saveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    }
    updateSaveBtn();
    if (saveBtn) {
      saveBtn.onclick = function () {
        toggleFav(itemId, light.title);
        updateSaveBtn();
      };
    }

    var shareUrl = location.origin + location.pathname + '#' + itemId;
    var fbBtn = document.getElementById('kh-dlg-fb');
    var igBtn = document.getElementById('kh-dlg-ig');
    var shareMeta = null;

    function bindShareMeta(srcItem, trackOpen) {
      var quoteForShare = (srcItem.dhikr && srcItem.dhikr[0]) || (srcItem.matns && srcItem.matns[0] && srcItem.matns[0].text) || srcItem.hook || '';
      var takeawayForShare = (srcItem.benefits && srcItem.benefits[0]) || srcItem.application || (srcItem.lesson && srcItem.lesson[0]) || srcItem.reflection || '';
      shareMeta = {
        title: srcItem.title,
        text: String(quoteForShare).slice(0, 260),
        url: shareUrl,
        section: hub,
        itemId: itemId,
        badge: (cat ? cat.title : 'على خُطى الحبيب ﷺ'),
        quote: String(quoteForShare).slice(0, 320),
        takeaway: String(takeawayForShare).slice(0, 140),
        path: location.pathname + '#' + itemId
      };
      if (trackOpen && window.KhutaShare) window.KhutaShare.track('open', 'dialog', shareMeta);
      if (copyLinkBtn) {
        copyLinkBtn.onclick = function () {
          if (window.KhutaShare) window.KhutaShare.copyLink(shareMeta, copyLinkBtn);
          else copyText(shareUrl, copyLinkBtn, '✓ تم نسخ الرابط');
        };
      }
      if (waBtn) {
        waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(srcItem.title + (quoteForShare ? ('\n\n' + String(quoteForShare).slice(0, 240)) : '') + '\n\n' + shareUrl);
        waBtn.onclick = function () { if (window.KhutaShare) window.KhutaShare.track('share', 'wa', shareMeta); };
      }
      if (fbBtn) {
        fbBtn.onclick = function () {
          if (window.KhutaShare) window.KhutaShare.shareFacebook(shareMeta);
          else window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl), '_blank', 'noopener,noreferrer,width=640,height=520');
        };
      }
      if (igBtn) {
        igBtn.onclick = function () {
          if (window.KhutaShare) window.KhutaShare.shareInstagramCard(shareMeta, igBtn);
        };
      }
    }
    bindShareMeta(light, true);

    function renderFullIntoDialog(full) {
      if (!full || !bodyEl) return;
      if (titleEl) titleEl.textContent = full.title;
      bindShareMeta(full, false);
      bodyEl.innerHTML = buildDialogBody(full);
      bodyEl.scrollTop = 0;

      // Wire copy buttons inside body
      var cd = bodyEl.querySelector('[data-copy-block="dhikr"]');
      if (cd && full.dhikr) {
        cd.addEventListener('click', function () {
          copyText(full.dhikr.join('\n') + '\n(' + full.title + ')', cd, '✓ تم نسخ الذكر');
        });
      }
      bodyEl.querySelectorAll('[data-copy-matn]').forEach(function (btn) {
        var mi = parseInt(btn.getAttribute('data-copy-matn'), 10);
        var m = full.matns && full.matns[mi];
        if (m) btn.addEventListener('click', function () { copyText(m.text + '\n(' + m.label + ')', btn, '✓ تم النسخ'); });
      });
      bodyEl.querySelectorAll('[data-open-rel]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var rid = btn.getAttribute('data-open-rel');
          var rIdx = state.currentList.findIndex(function (x) { return x.id === rid; });
          openTopicDialog(rid, rIdx);
        });
      });
    }

    setHash(itemId);
    if (!dialog.open) dialog.showModal();
    if (hasFullFields(light)) {
      renderFullIntoDialog(light);
    } else {
      if (bodyEl) bodyEl.innerHTML = '<div class="kh-dlg-loading">جارٍ فتح الموضوع…</div>';
      if (bodyEl) bodyEl.scrollTop = 0;
      loadCategoryFull(light.cat).then(function (map) {
        renderFullIntoDialog(map && map[itemId]);
      }).catch(function () {
        if (bodyEl) bodyEl.innerHTML = '<div class="kh-empty-box"><p>تعذّر تحميل تفاصيل هذا الموضوع الآن. حاول مرة أخرى.</p></div>';
      });
    }
  }

  function setupDialog() {
    if (!dialog) return;
    dialog.addEventListener('close', function () {
      dialog.returnValue = '';
      if (state.view === 'category' && state.activeCatId) {
        setHash(state.activeSubtab !== 'all' ? ('cat-' + state.activeCatId + '/' + encodeURIComponent(state.activeSubtab)) : ('cat-' + state.activeCatId));
      } else if (state.view === 'directory') {
        setHash('');
      }
    });

    // Fallback light-dismiss for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var outside = function (e) {
        var r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function (e) { pressedOutside = outside(e); });
      dialog.addEventListener('pointerup', function (e) { if (pressedOutside && outside(e)) dialog.close(); });
    }

    var prevBtn = document.getElementById('kh-dlg-prev');
    var nextBtn = document.getElementById('kh-dlg-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.currentIdx > 0) {
          var prev = state.currentList[state.currentIdx - 1];
          openTopicDialog(prev.id, state.currentIdx - 1);
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.currentIdx >= 0 && state.currentIdx < state.currentList.length - 1) {
          var nxt = state.currentList[state.currentIdx + 1];
          openTopicDialog(nxt.id, state.currentIdx + 1);
        }
      });
    }
  }

  function handleHash() {
    var h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (!h) {
      if (dialog && dialog.open) dialog.close();
      return false;
    }
    if (h.indexOf('cat-') === 0) {
      var rest = h.slice(4);
      var slash = rest.indexOf('/');
      var cId = slash >= 0 ? rest.slice(0, slash) : rest;
      var sId = slash >= 0 ? rest.slice(slash + 1) : 'all';
      if (state.catMap[cId]) {
        openCategory(cId, sId, true, false);
        return true;
      }
    }
    if (state.catMap[h]) {
      openCategory(h, 'all', true, false);
      return true;
    }
    if (state.itemMap[h]) {
      var it = state.itemMap[h];
      openCategory(it.cat, 'all', false, false);
      var idx = state.currentList.findIndex(function (x) { return x.id === h; });
      openTopicDialog(h, idx);
      return true;
    }
    return false;
  }

  function init() {
    setupDialog();
    if (searchInput) {
      var timer = null;
      searchInput.addEventListener('input', function () {
        clearTimeout(timer);
        var val = searchInput.value;
        timer = setTimeout(function () { renderSearch(val); }, 160);
      });
      searchInput.addEventListener('search', function () {
        renderSearch(searchInput.value);
      });
    }
    if (searchClear) searchClear.addEventListener('click', clearSearch);

    fetch(dataUrl).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      state.data = data;
      (data.categories || []).forEach(function (c) { state.catMap[c.id] = c; });
      (data.items || []).forEach(function (it) {
        state.itemMap[it.id] = it;
        var extra = '';
        if (it.summary) extra += ' ' + it.summary;
        if (it.lead) extra += ' ' + it.lead;
        if (it.dhikr && it.dhikr.length) extra += ' ' + it.dhikr.join(' ');
        if (it.context && it.context.length) extra += ' ' + it.context.join(' ');
        if (it.action && it.action.length) extra += ' ' + it.action.join(' ');
        if (it.lesson && it.lesson.length) extra += ' ' + it.lesson.join(' ');
        if (it.matns && it.matns.length) extra += ' ' + it.matns.map(function (m) { return m.text || ''; }).join(' ');
        it._s = normAr([it.title, it.hook, (it.tags || []).join(' '), it.catLabel, it.s || '', extra].join(' '));
      });
      if (!handleHash()) {
        renderDirectory();
      }
      window.addEventListener('hashchange', handleHash);
    }).catch(function () {
      app.innerHTML = '<div class="kh-empty-box"><p>تعذّر تحميل الفهرس الآن. يرجى تحديث الصفحة والمحاولة مرة أخرى.</p></div>';
    });
  }

  init();
})();
