/* Unified Clean 21-Chapter Directory & Instant Search for Sunan & Adhkar */
(function(){
  var sec = document.querySelector('.sunan-adhkar');
  if(!sec) return;
  var chaps = [].slice.call(sec.querySelectorAll('details.sa-chapter'));
  if(!chaps.length) return;
  var searchBox = document.getElementById('saSearch');
  var countEl = document.getElementById('saCount');

  var ICONS = {
    'bab-1':'🌅','bab-2':'🏠','bab-3':'💧','bab-4':'🕌','bab-5':'📖','bab-6':'🍽️','bab-7':'👔',
    'bab-8':'🧭','bab-9':'💼','bab-10':'🤝','bab-11':'👨‍👩‍👧‍👦','bab-12':'🏘️','bab-13':'💚',
    'bab-14':'🩺','bab-15':'🕯️','bab-16':'🐪','bab-17':'🌙','bab-18':'🪙','bab-19':'🕋',
    'bab-20':'✨','bab-21':'🌿'
  };
  var PAGE_SIZE = 6;
  var activeIdx = 0;
  var shownCount = PAGE_SIZE;

  function norm(s){
    return String(s||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .toLowerCase().trim();
  }
  function arNum(n){ return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];}); }

  // Index all cards once
  var allCards = [];
  chaps.forEach(function(ch, idx){
    var titleEl = ch.querySelector('summary .t');
    var title = titleEl ? titleEl.textContent.trim() : ('الباب ' + (idx+1));
    var cards = [].slice.call(ch.querySelectorAll('article.sit'));
    ch._meta = { idx: idx, id: ch.id, title: title, cards: cards };
    cards.forEach(function(c){
      allCards.push({ el: c, chap: ch, hay: norm(c.textContent) });
    });
  });

  // Build 21-Chapter Directory Grid
  var gridWrap = document.createElement('section');
  gridWrap.className = 'kh-sa-grid-wrap';
  gridWrap.id = 'kh-sa-directory';
  gridWrap.innerHTML =
    '<div class="kh-sa-grid-head"><h2>📚 اختر بابًا من الأبواب الـ ٢١ (' + arNum(allCards.length) + ' موقفًا وسُنّة موثّقة)</h2>' +
    '<span style="font-size:.86rem;color:#526b61">يُعرض باب واحد في المرة لسهولة القراءة والتركيز</span></div>' +
    '<div class="kh-sa-grid"></div>';
  var gridEl = gridWrap.querySelector('.kh-sa-grid');

  var dirBtns = [];
  chaps.forEach(function(ch, idx){
    var m = ch._meta;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kh-sa-card';
    btn.dataset.chapIdx = String(idx);
    btn.innerHTML =
      '<div class="kh-sa-card-top"><span class="kh-sa-card-ico">' + (ICONS[m.id]||'✦') + '</span>' +
      '<span class="kh-sa-card-cnt">' + arNum(m.cards.length) + ' موقف</span></div>' +
      '<span class="kh-sa-card-title">' + m.title + '</span>';
    btn.addEventListener('click', function(){
      if(searchBox && searchBox.value){ searchBox.value=''; }
      openChapter(idx, true);
    });
    gridEl.appendChild(btn);
    dirBtns.push(btn);
  });

  // Build Active Chapter Bar + Pager
  var activeBar = document.createElement('div');
  activeBar.className = 'kh-sa-active-bar';
  activeBar.id = 'kh-sa-active-bar';

  var pager = document.createElement('div');
  pager.className = 'kh-sa-pager';
  var moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'kh-sa-btn primary';
  moreBtn.addEventListener('click', function(){
    shownCount += PAGE_SIZE;
    renderChapterCards();
  });
  pager.appendChild(moreBtn);

  // Insert Grid & Active Bar right before first chapter
  var firstChap = chaps[0];
  firstChap.parentNode.insertBefore(gridWrap, firstChap);
  firstChap.parentNode.insertBefore(activeBar, firstChap);
  var lastChap = chaps[chaps.length - 1];
  lastChap.parentNode.insertBefore(pager, lastChap.nextSibling);

  sec.classList.add('kh-dir-mode');

  function renderChapterCards(){
    var ch = chaps[activeIdx];
    var cards = ch._meta.cards;
    cards.forEach(function(c, i){
      if(i < shownCount) c.removeAttribute('hidden');
      else c.setAttribute('hidden','');
    });
    var rem = cards.length - shownCount;
    if(rem > 0){
      pager.style.display = 'flex';
      moreBtn.textContent = 'عرض المزيد من هذا الباب (متبقّي ' + arNum(rem) + ' موقفًا)';
    } else {
      pager.style.display = 'none';
    }
  }

  function openChapter(idx, scroll){
    sec.classList.remove('kh-search-mode');
    sec.classList.add('kh-dir-mode');
    if(countEl) countEl.textContent = '';
    activeIdx = Math.max(0, Math.min(chaps.length - 1, idx));
    shownCount = PAGE_SIZE;

    chaps.forEach(function(ch, i){
      var on = (i === activeIdx);
      ch.classList.toggle('kh-open-chap', on);
      ch.classList.remove('kh-has-hit');
      ch.open = on;
      if(!on) ch._meta.cards.forEach(function(c){ c.setAttribute('hidden',''); });
    });
    dirBtns.forEach(function(b, i){ b.classList.toggle('is-active', i === activeIdx); });

    var m = chaps[activeIdx]._meta;
    activeBar.style.display = 'flex';
    activeBar.innerHTML =
      '<h3>' + (ICONS[m.id]||'✦') + ' الباب ' + arNum(activeIdx+1) + ' من ' + arNum(chaps.length) + ': ' + m.title + ' <small style="font-size:.82rem;color:#526b61;font-family:inherit">(' + arNum(m.cards.length) + ' موقفًا)</small></h3>' +
      '<div class="kh-sa-nav-btns">' +
      (activeIdx > 0 ? '<button type="button" class="kh-sa-btn" data-go="' + (activeIdx-1) + '">→ الباب السابق</button>' : '') +
      (activeIdx < chaps.length-1 ? '<button type="button" class="kh-sa-btn" data-go="' + (activeIdx+1) + '">الباب التالي ←</button>' : '') +
      '<button type="button" class="kh-sa-btn" data-top-dir="1">📑 كل الأبواب الـ ٢١</button>' +
      '</div>';
    activeBar.querySelectorAll('[data-go]').forEach(function(b){
      b.addEventListener('click', function(){ openChapter(parseInt(b.dataset.go, 10), true); });
    });
    var topBtn = activeBar.querySelector('[data-top-dir]');
    if(topBtn) topBtn.addEventListener('click', function(){ gridWrap.scrollIntoView({behavior:'smooth', block:'start'}); });

    renderChapterCards();
    if(scroll) activeBar.scrollIntoView({behavior:'smooth', block:'start'});
  }

  function applySearch(){
    var q = norm(searchBox ? searchBox.value : '');
    if(!q){
      openChapter(activeIdx, false);
      return;
    }
    sec.classList.add('kh-search-mode');
    activeBar.style.display = 'none';
    pager.style.display = 'none';
    var hits = 0;
    chaps.forEach(function(ch){
      var chHits = 0;
      ch._meta.cards.forEach(function(c){
        var ok = norm(c.textContent).indexOf(q) >= 0;
        if(ok){ c.removeAttribute('hidden'); chHits++; hits++; }
        else { c.setAttribute('hidden',''); }
      });
      ch.classList.toggle('kh-has-hit', chHits > 0);
      ch.classList.remove('kh-open-chap');
      ch.open = chHits > 0;
    });
    if(countEl) countEl.textContent = arNum(hits) + ' نتيجة في كل الأبواب';
  }

  if(searchBox){
    searchBox.addEventListener('input', applySearch);
    searchBox.addEventListener('search', applySearch);
  }

  // Intercept internal hash links (#bab-X and #sa-Y)
  function handleHash(hashStr, scroll){
    var h = (hashStr || location.hash || '').replace(/^#/, '');
    if(!h) return false;
    var byChap = chaps.findIndex(function(c){ return c.id === h; });
    if(byChap >= 0){
      openChapter(byChap, scroll);
      return true;
    }
    var target = document.getElementById(h);
    if(target && target.classList.contains('sit')){
      var ch = target.closest('details.sa-chapter');
      if(ch){
        var ci = chaps.indexOf(ch);
        if(ci >= 0){
          openChapter(ci, false);
          shownCount = ch._meta.cards.length;
          renderChapterCards();
          if(scroll) setTimeout(function(){ target.scrollIntoView({behavior:'smooth', block:'start'}); }, 40);
          return true;
        }
      }
    }
    return false;
  }

  sec.addEventListener('click', function(e){
    var a = e.target.closest('a[href^="#"]');
    if(!a) return;
    if(handleHash(a.getAttribute('href'), true)){
      e.preventDefault();
      try{ history.replaceState(null, '', a.getAttribute('href')); }catch(_){}
    }
  });
  window.addEventListener('hashchange', function(){ handleHash(location.hash, true); });

  if(!handleHash(location.hash, false)){
    openChapter(0, false);
  }
})();
