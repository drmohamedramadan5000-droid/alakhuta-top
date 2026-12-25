(function(){
  var d=document, h=d.documentElement;
  try{var t=localStorage.getItem('khuta:theme'); if(t===null)t=localStorage.getItem('noor-theme'); if(t==='dark'||t==='paper')h.setAttribute('data-theme',t); else h.removeAttribute('data-theme');
      var f=localStorage.getItem('noor-fs'); if(f)h.setAttribute('data-fs',f);}catch(e){}
  // صفحات المحتوى وحدها (باب، حديث، درس، فصل، يومه وليلته) هي التي يُقاس لها
  // وقت قراءة ويظهر فيها زر الاستماع والحفظ؛ صفحات الفهارس والقوائم والرئيسية
  // بلا نص يُقرأ، فكان الزر فيها مضلِّلًا (يقرأ الفهرس كاملًا).
  var _path=location.pathname;
  var isContent=/\/(bab-\d+[^\/]*|hadith-(?:bukhari|muslim)-\d+|lesson-[^\/]+|track-[abc]-l\d+[^\/]*|seerah-\d+|yawmuhu)\.html$/.test(_path);
  var isHome=/(^|\/)index\.html$/.test(_path)||_path==='/'||_path==='';
  var is404=/404\.html$/.test(_path);
  var main=d.querySelector('main')||d.querySelector('.reading');
  var cand=[].slice.call(d.querySelectorAll('main article, article')),best=null,bw=0;for(var ci=0;ci<cand.length;ci++){var cw=text(cand[ci]).split(' ').filter(Boolean).length;if(cw>bw){bw=cw;best=cand[ci];}}var art=(bw>150)?best:(main||best);
  function text(el){return (el&&el.innerText||'').replace(/\s+/g,' ').trim();}
  // وقت القراءة + مشاركة (صفحات المحتوى فقط؛ صفحة الكتاب المتصل تُستثنى
  // لأن مقالها الأكبر عند التحميل هو الفهرس لا الكتاب)
  var head=d.querySelector('.readhead')||d.querySelector('.pagehead-inner')||main;
  if(isContent&&head&&art){
    var words=text(art).split(' ').filter(Boolean).length;
    if(words>150){
      var mins=Math.max(1,Math.round(words/200));
      var meta=d.createElement('div'); meta.className='enh-meta';
      meta.innerHTML='<span>⏱ قراءة ≈ '+mins+' دقيقة</span><span class="dot">·</span><span>'+words+' كلمة</span>';
      var hr=head.querySelector('h1');
      if(hr&&hr.parentNode){hr.parentNode.insertBefore(meta,hr.nextSibling);}else{head.appendChild(meta);}
    }
  }
  var share=null;
  if(!is404){
  share=d.createElement('div'); share.className='enh-share';
  var u=encodeURIComponent(location.href), ti=encodeURIComponent(d.title);
  share.innerHTML='<a href="https://wa.me/?text='+ti+'%20'+u+'" target="_blank" rel="noopener">مشاركة على واتساب</a>'+
    '<button type="button" data-act="copy-link">نسخ الرابط</button>'+
    '<button type="button" data-act="print">طباعة / PDF</button>';
  var anchor=(head&&head.querySelector('.standfirst'))||(head&&head.querySelector('h1'));
  if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(share,anchor.nextSibling);}
  }
  // أزرار نسخ نصوص الأحاديث
  d.querySelectorAll('.matnbox blockquote, .matn-excerpt, blockquote.matn-excerpt').forEach(function(q){
    var b=d.createElement('button'); b.type='button'; b.className='enh-copy'; b.textContent='نسخ النص';
    b.addEventListener('click',function(){
      var s=(q.textContent||'').replace(/\s+/g,' ').trim();
      (navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(function(){
        b.textContent='تم النسخ ✓'; setTimeout(function(){b.textContent='نسخ النص';},1600);
      }).catch(function(){ b.textContent='تعذّر النسخ'; setTimeout(function(){b.textContent='نسخ النص';},1600); });
    });
    q.parentNode.insertBefore(b,q.nextSibling);
  });
  // زر نسخ الشرح في صفحات الأحاديث
  d.querySelectorAll('.prose-block').forEach(function(blk){
    var h=blk.querySelector('h2');
    if(!h || h.textContent.indexOf('الشرح')<0) return;
    if(blk.querySelector('.enh-copy-explain')) return;
    var b=d.createElement('button'); b.type='button'; b.className='enh-copy enh-copy-explain'; b.textContent='نسخ الشرح';
    b.addEventListener('click',function(){
      var clone=blk.cloneNode(true);
      clone.querySelectorAll('button').forEach(function(x){x.remove();});
      var txt=(clone.textContent||'').replace(/\s+/g,' ').trim();
      (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){
        b.textContent='تم نسخ الشرح ✓'; setTimeout(function(){b.textContent='نسخ الشرح';},1800);
      }).catch(function(){ b.textContent='تعذّر النسخ'; setTimeout(function(){b.textContent='نسخ الشرح';},1800); });
    });
    h.parentNode.insertBefore(b,h.nextSibling);
  });

  // استمع للصفحة (نطق داخل المتصفح بلا ملفات صوت، يعمل على أي جهاز)
  // يظهر في صفحات المحتوى فقط؛ في الفهارس كان يقرأ القائمة كاملة بلا معنى.
  // حيث يوجد تسجيل حقيقي بصوت الراوي (أبواب 1-3) يخفيه مشغّل الصوت أدناه.
  try{
    if(isContent && window.speechSynthesis && art){
      var isLessonPage = /track-/.test(location.pathname) || !!d.querySelector('.quiz');
      var idleLabel = isLessonPage ? '🔊 اسمع الدرس' : '🔊 اسمع الباب';
      var lbtn=d.createElement('button'); lbtn.type='button'; lbtn.className='listen-btn'; lbtn.textContent=idleLabel;
      var sbtn=d.createElement('button'); sbtn.type='button'; sbtn.className='listen-btn'; sbtn.textContent='⏹ إيقاف'; sbtn.style.display='none';
      var rate=1, queue=[], idx=0, active=false;
      var arabicVoice=null;
      var pickVoice=function(){
        var vs=window.speechSynthesis.getVoices()||[];
        var ar=vs.filter(function(v){return /^ar/i.test(v.lang||'');});
        if(!ar.length){ arabicVoice=null; return; }
        arabicVoice=ar.filter(function(v){return /ar[-_]EG/i.test(v.lang);})[0]
          || ar.filter(function(v){return /ar[-_]SA/i.test(v.lang);})[0] || ar[0];
      };
      pickVoice();
      if(window.speechSynthesis.onvoiceschanged!==undefined){
        window.speechSynthesis.onvoiceschanged=function(){ pickVoice(); };
      }
      var reset=function(){ active=false; lbtn.textContent=idleLabel; sbtn.style.display='none'; };
      var hintShown=false;
      var hint=function(msg){
        if(hintShown) return; hintShown=true;
        var s=d.createElement('span'); s.className='listen-hint'; s.textContent=msg;
        if(lbtn.parentNode) lbtn.parentNode.insertBefore(s,lbtn.nextSibling);
      };
      var chunks=function(txt){
        var parts=txt.replace(/\s+/g,' ').match(/[^.!؟،:؛]+[.!؟،:؛]?/g)||[], out=[], buf='';
        parts.forEach(function(p){ if((buf+p).length>200){ if(buf)out.push(buf); buf=p; } else { buf=(buf?buf+' ':'')+p; } });
        if(buf)out.push(buf); return out;
      };
      var speakNext=function(){
        if(!active || idx>=queue.length){ reset(); return; }
        var u=new SpeechSynthesisUtterance(queue[idx++]);
        u.lang = arabicVoice ? arabicVoice.lang : 'ar-SA';
        if(arabicVoice) u.voice = arabicVoice;
        u.rate=rate; u.pitch=1;
        u.onend=speakNext;
        u.onerror=function(){ reset(); if(!arabicVoice) hint('جهازك لا يحتوي صوتًا عربيًا مثبتًا. ثبّت صوتًا عربيًا من إعدادات الجهاز ثم أعد المحاولة.'); };
        try{ window.speechSynthesis.resume(); }catch(e){}
        window.speechSynthesis.speak(u);
      };
      lbtn.addEventListener('click',function(){
        try{ window.speechSynthesis.cancel(); }catch(e){}
        if(active){ reset(); return; }
        queue=chunks(text(art)); idx=0;
        if(!queue.length) return;
        active=true; lbtn.textContent='🔊 يعمل…'; sbtn.style.display='inline-flex';
        speakNext();
        if(!arabicVoice) setTimeout(function(){ if(!window.speechSynthesis.speaking && !window.speechSynthesis.pending) hint('جهازك لا يحتوي صوتًا عربيًا مثبتًا. ثبّت صوتًا عربيًا من إعدادات الجهاز ثم أعد المحاولة.'); },1600);
      });
      sbtn.addEventListener('click',function(){ try{ window.speechSynthesis.cancel(); }catch(e){} reset(); });
      window.addEventListener('pagehide',function(){ try{ window.speechSynthesis.cancel(); }catch(e){} });
      if(share&&share.parentNode){ share.appendChild(lbtn); share.appendChild(sbtn); }
    }
  }catch(e){}

  // مشغّل صوت الراوي إن وُجد مسار للصفحة، وإلا يبقى نطق المتصفح بديلًا
  try{
    var slug=location.pathname.split('/').pop().replace(/\.html$/,'');
    if(slug){
      fetch('/audio/manifest.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(mf){
        if(!mf||!mf[slug])return;
        var e=mf[slug], wrap=document.createElement('div'); wrap.className='enh-audio-wrap';
        var mins=e.dur?(Math.floor(e.dur/60)+':'+('0'+Math.round(e.dur%60)).slice(-2)):'';
        if(e.drive){
          var card=document.createElement('div'); card.className='enh-ac';
          card.innerHTML='<div class="enh-ac-row"><span class="enh-ac-ico" aria-hidden="true">&#9654;</span>'+
            '<div class="enh-ac-txt"><strong>استمع إلى الباب بصوت الراوي</strong>'+
            '<span class="enh-ac-meta">'+(mins?('مدة التسجيل '+mins+' · '):'')+'يفتح في مشغّل Google Drive في نافذة جديدة</span></div>'+
            '<a class="enh-ac-btn" target="_blank" rel="noopener" href="https://drive.google.com/file/'+e.drive+'/view">تشغيل الصوت</a></div>';
          wrap.appendChild(card);
        }else{
          var a=document.createElement('audio'); a.controls=true; a.preload='none'; a.className='enh-audio';
          a.src='/audio/'+e.file; a.setAttribute('aria-label','استمع إلى الباب بصوت الراوي');
          var hdr=d.createElement('div');hdr.style.cssText='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.4rem;margin-bottom:.4rem;font-size:.88rem';hdr.innerHTML='<strong style="color:#f7dfa3">🎧 استمع لهذا الباب مسجلًا بالصوت'+(mins?' ('+mins+')':'')+'</strong><a href="/audio-seerah" style="color:#fffefa;font-weight:700;text-decoration:none">كل الحلقات الـ ٤٦ ←</a>';wrap.appendChild(hdr);wrap.appendChild(a);
        }
        wrap.className='kh-rec-audio';wrap.style.cssText='margin:1rem 0 1.25rem;padding:.95rem 1.15rem;border-radius:16px;background:linear-gradient(135deg,#0b493e,#145a49);color:#fffefa;border:2px solid #c9963b;box-shadow:0 8px 22px rgba(11,73,62,.16)';a.style.cssText='width:100%;height:42px;border-radius:10px;display:block;margin-top:.35rem';var rh=d.querySelector('main .readhead, main h1');if(rh&&rh.parentNode){rh.parentNode.insertBefore(wrap,rh.nextSibling);}else if(share&&share.parentNode){share.parentNode.insertBefore(wrap,share.nextSibling);}
        d.querySelectorAll('.listen-btn').forEach(function(b){b.style.display='none';});
      }).catch(function(){});
    }
  }catch(e){}
  // المفضلة ومتابعة القراءة (تُحفظ على جهاز القارئ فقط، بلا حساب)
  try{
    var store=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
    var load=function(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(e){return def;}};
    if(isContent){
      var pageUrl=location.pathname.split('/').pop();
      var pageTitle=(d.querySelector('h1')||{}).textContent||d.title;
      pageTitle=pageTitle.replace(/\s+/g,' ').trim();
      store('noor-last-read',{u:pageUrl,t:pageTitle,ts:Date.now()});
      if(share){
        var bm=load('noor-bookmarks',[]);
        var saved=bm.some(function(x){return x.u===pageUrl;});
        var bbtn=d.createElement('button'); bbtn.type='button'; bbtn.className='bm-btn';
        bbtn.setAttribute('aria-pressed',saved?'true':'false');
        bbtn.textContent=saved?'★ محفوظة في المفضلة':'☆ حفظ في المفضلة';
        bbtn.addEventListener('click',function(){
          var list=load('noor-bookmarks',[]);
          var i=-1; list.forEach(function(x,ix){if(x.u===pageUrl)i=ix;});
          if(i>=0){list.splice(i,1);bbtn.textContent='☆ حفظ في المفضلة';bbtn.setAttribute('aria-pressed','false');}
          else{list.unshift({u:pageUrl,t:pageTitle});bbtn.textContent='★ محفوظة في المفضلة';bbtn.setAttribute('aria-pressed','true');}
          store('noor-bookmarks',list);
        });
        share.appendChild(bbtn);
      }
    }
    if(isHome){
      var hero=d.querySelector('.hero');
      var last=load('noor-last-read',null), marks=load('noor-bookmarks',[]);
      if(hero&&(last||marks.length)){
        var escH=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');};
        var safeU=function(v){var s=String(v==null?'':v).trim();return (/^(\/(?!\/)|https?:\/\/)/i.test(s)&&!/["'<>]/.test(s))?s:'#';};
        var sec=d.createElement('section'); sec.className='wrap section bm-sec'; sec.id='continue-reading';
        var h='<h2>متابعة القراءة</h2>';
        if(last){h+='<p>آخر صفحة قرأتها: <a class="text-link" href="'+escH(safeU(last.u))+'">'+escH(last.t)+'</a></p>';}
        if(marks.length){
          h+='<h3>صفحاتك المحفوظة</h3><ul class="bm-list">';
          marks.forEach(function(m,i){h+='<li><a href="'+escH(safeU(m.u))+'">'+escH(m.t)+'</a> <button type="button" class="bm-rm" data-i="'+i+'" aria-label="إزالة من المفضلة">✕</button></li>';});
          h+='</ul>';
        }
        sec.innerHTML=h;
        sec.addEventListener('click',function(e){
          var b=e.target.closest&&e.target.closest('.bm-rm'); if(!b)return;
          var list=load('noor-bookmarks',[]); list.splice(+b.getAttribute('data-i'),1); store('noor-bookmarks',list);
          var li=b.closest('li'); if(li)li.remove();
          if(!list.length){var ul=sec.querySelector('.bm-list'); if(ul)ul.remove(); var h3=sec.querySelector('h3'); if(h3)h3.remove();}
        });
        hero.parentNode.insertBefore(sec,hero.nextSibling);
      }
    }
  }catch(e){}
  // تحسين ٢: صورة مشاركة لكل حديث (canvas)
  (function(){
    var boxes=d.querySelectorAll('details.matnbox');
    if(!boxes.length)return;
    function wrapLines(ctx,words,maxW){
      var lines=[],cur='';
      for(var i=0;i<words.length;i++){
        var t=cur?cur+' '+words[i]:words[i];
        if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=words[i];}
        else{cur=t;}
      }
      if(cur)lines.push(cur);
      return lines;
    }
    function drawCard(cv,body,source){
      var W=1080,H=1350,ctx=cv.getContext('2d');
      cv.width=W;cv.height=H;
      ctx.fillStyle='#faf7f0';ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#1d6b52';ctx.lineWidth=6;ctx.strokeRect(38,38,W-76,H-76);
      ctx.strokeStyle='rgba(29,107,79,.35)';ctx.lineWidth=2;ctx.strokeRect(58,58,W-116,H-116);
      ctx.direction='rtl';ctx.textAlign='center';
      ctx.fillStyle='#1d6b52';ctx.font='700 42px "Noto Naskh Arabic","Amiri",serif';
      ctx.fillText('على خطى الحبيب المصطفى',W/2,140);
      ctx.fillStyle='#6b7f76';ctx.font='400 26px "Noto Naskh Arabic",serif';
      ctx.fillText('على خطى الحبيب المصطفى ﷺ · من الصحيحين والسيرة',W/2,186);
      var words=(body||'').split(/\s+/).filter(Boolean),maxW=W-260,fs=54,lines=[],avail=H-620;
      do{
        ctx.font='600 '+fs+'px "Noto Naskh Arabic","Amiri",serif';
        lines=wrapLines(ctx,words,maxW);
        if(lines.length*fs*1.85>avail)fs-=4;
      }while(lines.length*fs*1.85>avail&&fs>26);
      var lh=fs*1.85,startY=(H-lh*lines.length)/2-30;
      ctx.fillStyle='#16281f';
      lines.forEach(function(ln,i){ctx.fillText(ln,W/2,startY+i*lh);});
      if(source){
        ctx.fillStyle='#1d6b52';ctx.font='600 30px "Noto Naskh Arabic",serif';
        ctx.fillText(source,W/2,H-190);
      }
      ctx.fillStyle='#6b7f76';ctx.font='400 26px "Noto Naskh Arabic",serif';
      ctx.fillText('alakhuta.top',W/2,H-120);
    }
    boxes.forEach(function(box){
      var q=box.querySelector('.matn-excerpt')||box.querySelector('blockquote');
      if(!q)return;
      var b=d.createElement('button');b.type='button';b.className='enh-copy enh-img';b.textContent='صورة الحديث';
      b.addEventListener('click',function(){
        var label=b.textContent;b.disabled=true;b.textContent='جارٍ التحضير…';
        var srcEl=box.querySelector('a[href*="sunnah"],a[href*="quran"]');
        var source=srcEl?(srcEl.textContent||'').replace(/\s+/g,' ').trim():'';
        var ready=('fonts' in d&&d.fonts&&d.fonts.ready)?d.fonts.ready:Promise.resolve();
        ready.then(function(){
          var cv=d.createElement('canvas');
          drawCard(cv,(q.textContent||'').replace(/\s+/g,' ').trim(),source);
          cv.toBlob(function(blob){
            if(!blob){b.disabled=false;b.textContent=label;return;}
            var file=null;
            try{file=new File([blob],'hadith-alakhuta.png',{type:'image/png'});}catch(e){}
            var done=function(){b.disabled=false;b.textContent='نُزّلت الصورة ✓';setTimeout(function(){b.textContent=label;},1800);};
            if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
              navigator.share({files:[file],title:d.title,text:source||d.title}).then(done).catch(function(){
                var a=d.createElement('a');a.href=URL.createObjectURL(blob);a.download='hadith-alakhuta.png';a.click();done();
              });
            }else{
              var a=d.createElement('a');a.href=URL.createObjectURL(blob);a.download='hadith-alakhuta.png';a.click();done();
            }
          },'image/png');
        });
      });
      var copy=q.parentNode.querySelector('.enh-copy');
      if(copy&&copy.parentNode){copy.parentNode.insertBefore(b,copy.nextSibling);}else{q.parentNode.insertBefore(b,q.nextSibling);}
    });
  })();
  // شريط الأدوات
  var bar=d.createElement('div'); bar.className='enh-bar';
  bar.innerHTML='<div class="enh-tools">'+
    '<button type="button" data-act="theme">'+(document.documentElement.getAttribute('data-theme')==='dark'?'الوضع النهاري':'الوضع الليلي')+'</button>'+
    '<button type="button" data-act="fs-up">تكبير الخط</button>'+
    '<button type="button" data-act="fs-down">تصغير الخط</button>'+
    '<button type="button" data-act="top">أعلى الصفحة</button></div>'+
    '<button type="button" data-act="menu" aria-expanded="false">أدوات القراءة</button>';
  /* .enh-bar disabled in v4.1 — replaced by non-blocking header toggle & inline reading toolbar */
  bar.addEventListener('click',function(e){
    var a=e.target.getAttribute&&e.target.getAttribute('data-act'); if(!a)return;
    if(a==='menu'){bar.classList.toggle('open');e.target.setAttribute('aria-expanded',bar.classList.contains('open'));return;}
    if(a==='theme'){var dark=h.getAttribute('data-theme')==='dark';var nv=dark?'':'dark';if(nv)h.setAttribute('data-theme',nv);else h.removeAttribute('data-theme');try{localStorage.setItem('noor-theme',dark?'light':'dark');localStorage.setItem('khuta:theme',nv);}catch(_){}e.target.textContent=dark?'الوضع الليلي':'الوضع النهاري';}
    if(a==='fs-up'||a==='fs-down'){var order=['sm','','lg','xl'],cur=h.getAttribute('data-fs')||'';var i=order.indexOf(cur);if(i<0)i=1;i=a==='fs-up'?Math.min(order.length-1,i+1):Math.max(0,i-1);h.setAttribute('data-fs',order[i]);try{localStorage.setItem('noor-fs',order[i])}catch(_){}}
    if(a==='top'){window.scrollTo({top:0,behavior:'smooth'});}
    if(a==='copy-link'){(navigator.clipboard?navigator.clipboard.writeText(location.href):Promise.reject()).then(function(){e.target.textContent='تم نسخ الرابط ✓';setTimeout(function(){e.target.textContent='نسخ الرابط';},1600);}).catch(function(){});}
    if(a==='print'){window.print();}
  });
  if(share){share.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-act');if(!a)return;
    if(a==='copy-link'){(navigator.clipboard?navigator.clipboard.writeText(location.href):Promise.reject()).then(function(){e.target.textContent='تم نسخ الرابط ✓';setTimeout(function(){e.target.textContent='نسخ الرابط';},1600);}).catch(function(){});}
    if(a==='print'){window.print();}});}
})();
