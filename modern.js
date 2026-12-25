// Modernization: reading progress, back-to-top, active nav (V9 fixed selectors)
(function(){var bar=document.createElement('div');bar.id='reading-progress';document.body.appendChild(bar);
var top=document.createElement('button');top.id='to-top';top.textContent='↑';top.setAttribute('aria-label','العودة إلى الأعلى');
top.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};document.body.appendChild(top);
addEventListener('scroll',function(){var h=document.documentElement;var p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
bar.style.width=(p*100)+'%';top.style.display=h.scrollTop>600?'block':'none'},{passive:true});
var normP=function(s){return String(s||'').split('#')[0].split('?')[0].replace(/\.html$/i,'').replace(/\/+$/,'')||'/';};
var here=normP(location.pathname);
document.querySelectorAll('.kh-v3 .klinks a,.kfootnav a,.ktools a').forEach(function(a){
 var href=a.getAttribute('href')||'';
 if(!href.startsWith('/')) href='/'+href;
 if(normP(href)===here)a.setAttribute('aria-current','page');});})();
