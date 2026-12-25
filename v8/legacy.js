(()=>{
 document.querySelectorAll('form[data-grade]').forEach(f=>{
   const qs=[...f.querySelectorAll('fieldset')];if(!qs.length)return
   const el=document.createElement('div');el.className='kprogress'
   el.innerHTML='<progress aria-label="الأسئلة المجاب عنها"></progress><span aria-live="polite"></span><button type="button" class="tool">أول سؤال متبقٍ</button>'
   f.prepend(el)
   const ar=n=>String(n).replace(/\d/g,i=>'٠١٢٣٤٥٦٧٨٩'[i])
   function update(){
    const vis=qs.filter(q=>!q.hidden)
    const n=vis.filter(q=>q.querySelector('input:checked')).length
    el.firstChild.max=vis.length||1;el.firstChild.value=n
    el.children[1].textContent='أجبت عن '+ar(n)+' من '+ar(vis.length)
    el.lastChild.hidden=n===vis.length
   }
   el.lastChild.onclick=()=>{const q=qs.find(q=>!q.hidden&&!q.querySelector('input:checked'));if(q){q.scrollIntoView({block:'center'});q.querySelector('input').focus({preventScroll:true})}}
   f.addEventListener('change',update);f.addEventListener('reset',()=>setTimeout(update,0));update()
 })
})()

;(()=>{
 const box=document.querySelector('.ktiles')
 if(!box)return
 const elems=[...box.children],inp=document.querySelector('.kfind'),filter=document.querySelector('.ktoolbar select'),status=document.querySelector('#hd-count'),btn=document.querySelector('.kcenter')
 const ar=n=>String(n).replace(/\d/g,i=>'٠١٢٣٤٥٦٧٨٩'[i])
 const clean=t=>t.replace(/[٠-٩]/g,v=>v.charCodeAt(0)-1632).replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').toLowerCase()
 let max=24
 const data=elems.map(a=>[a,clean(a.textContent+' '+a.dataset.search)])
 function run(){
  const words=clean(inp.value.trim()).split(/\s+/);let count=0
  data.forEach(([a,text])=>{
   let hit=(!filter.value||a.dataset.kind===filter.value)&&words.every(w=>/^\d+[a-z]?$/.test(w)?a.dataset.num.split(' ').includes(w):text.includes(w))
   a.hidden=!hit||++count>max
  })
  status.textContent=ar(count)+' نتيجة من '+ar(elems.length)+' مدخلًا · المعروض '+ar(Math.min(count,max));btn.hidden=count<=max
 }
 btn.onclick=()=>{max+=36;run()};filter.onchange=inp.oninput=()=>{max=24;run()};run()
})()

/* visitor-counter loaded once via HTML footer */
/* V10-W1-SHELL-START */
;(()=>{
  if(window.__khThemeInit)return;
  const root=document.documentElement;
  if(!window.__khScrollCompact){
    window.__khScrollCompact=true;
    const onS=()=>root.classList.toggle('kh-scrolled',window.scrollY>85);
    window.addEventListener('scroll',onS,{passive:true});onS();
  }
  const getSaved=()=>{try{const a=localStorage.getItem('khuta:theme');if(a!==null)return a==='light'?'':a;const b=localStorage.getItem('noor-theme');if(b==='dark')return 'dark';}catch(e){}return '';};
  const setT=v=>{
    const c=(v==='dark'||v==='paper')?v:'';
    if(c)root.dataset.theme=c;else delete root.dataset.theme;
    try{localStorage.setItem('khuta:theme',c);localStorage.setItem('noor-theme',c==='dark'?'dark':'light');}catch(e){}
    document.querySelectorAll('[data-kh-theme-toggle]').forEach(btn=>{
      const d=c==='dark';
      btn.innerHTML=d?'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-2px;margin-inline-end:4px"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg><span>الوضع النهاري</span>':'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-2px;margin-inline-end:4px"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><span>الوضع الليلي</span>';
      btn.setAttribute('aria-label',d?'التبديل إلى الوضع النهاري':'التبديل إلى الوضع الليلي');
      btn.setAttribute('aria-pressed',String(d));
    });
  };
  setT(getSaved());
  const mount=()=>{
    const tools=document.querySelector('header.kh.kh-v3 .ktools');
    if(!tools||tools.querySelector('[data-kh-theme-toggle]'))return;
    const b=document.createElement('button');
    b.type='button';b.className='kh-theme-btn';b.setAttribute('data-kh-theme-toggle','1');
    b.onclick=()=>setT(root.dataset.theme==='dark'?'':'dark');
    tools.appendChild(b);setT(root.dataset.theme||'');
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
/* V10-W1-SHELL-END */
