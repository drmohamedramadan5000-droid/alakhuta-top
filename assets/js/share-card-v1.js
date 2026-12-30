/* Viral 1-Click Sharing (WhatsApp / Facebook / Instagram Story PNG / Telegram / Copy) + D1 Engagement Tracking */
(function () {
  'use strict';
  if (window.KhutaShare) return;

  function toast(msg) {
    var el = document.getElementById('kh-share-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'kh-share-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483640;background:#0d5042;color:#fffdf6;border:1.5px solid #e2b659;padding:.65rem 1.2rem;border-radius:999px;font:700 .9rem/1.4 KhutaUI,Tahoma,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.3);max-width:92vw;text-align:center;transition:opacity .25s';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 2800);
  }

  function track(ev, platform, meta) {
    meta = meta || {};
    var payload = JSON.stringify({
      event: String(ev || 'click'),
      platform: String(platform || ''),
      section: String(meta.section || location.pathname.split('/')[1] || 'home'),
      item_id: String(meta.itemId || meta.item_id || ''),
      title: String(meta.title || document.title || '').slice(0, 160),
      path: String(meta.path || (location.pathname + location.hash)).slice(0, 200)
    });
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: 'application/json' });
        if (navigator.sendBeacon('/api/track', blob)) return;
      }
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(function () {});
    } catch (_) {}
  }

  function copyStr(str) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(str).catch(function () { fallbackCopy(str); });
    }
    fallbackCopy(str);
    return Promise.resolve();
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

  function shareWhatsApp(opts) {
    opts = opts || {};
    var url = opts.url || location.href;
    var title = opts.title || document.title;
    var text = opts.text ? (title + '\n\n' + opts.text + '\n\n' + url) : (title + '\n' + url);
    track('share', 'wa', opts);
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }

  function shareFacebook(opts) {
    opts = opts || {};
    var url = opts.url || location.href;
    var quote = opts.text ? (opts.title + ' — ' + opts.text) : (opts.title || document.title);
    track('share', 'fb', opts);
    window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '&quote=' + encodeURIComponent(quote), '_blank', 'noopener,noreferrer,width=640,height=520');
  }

  function shareTelegram(opts) {
    opts = opts || {};
    var url = opts.url || location.href;
    var text = opts.title || document.title;
    track('share', 'tg', opts);
    window.open('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? (cur + ' ' + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
        if (maxLines && lines.length >= maxLines) {
          if (i < words.length - 1) lines[lines.length - 1] = lines[lines.length - 1].replace(/[،؛:. ]+$/, '') + '…';
          return lines;
        }
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function shareInstagramCard(opts, btn) {
    opts = opts || {};
    var url = opts.url || location.href;
    var title = String(opts.title || document.title).replace(/\s*\|.*$/, '').trim();
    var badge = String(opts.badge || 'من هدي النبي ﷺ').trim();
    var quote = String(opts.quote || '').trim();
    var takeaway = String(opts.takeaway || '').trim();
    var origLabel = btn ? btn.textContent : '';
    if (btn) btn.textContent = '⏳ جارٍ تجهيز البطاقة…';
    track('share', 'ig', opts);

    var render = function () {
      var W = 1080, H = 1920;
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var ctx = c.getContext('2d');

      // Rich emerald radial gradient
      var gr = ctx.createRadialGradient(W / 2, H * 0.34, 80, W / 2, H * 0.5, 1180);
      gr.addColorStop(0, '#146652');
      gr.addColorStop(0.55, '#0b4437');
      gr.addColorStop(1, '#051d17');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);

      // Double gold frame
      ctx.strokeStyle = 'rgba(226,182,89,0.58)';
      ctx.lineWidth = 5;
      roundRect(ctx, 48, 48, W - 96, H - 96, 40);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(226,182,89,0.28)';
      ctx.lineWidth = 2;
      roundRect(ctx, 68, 68, W - 136, H - 136, 30);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.direction = 'rtl';

      // Top Brand Header
      ctx.fillStyle = '#f3d189';
      ctx.font = '700 38px plex, Tahoma, Arial, sans-serif';
      ctx.fillText('على خُطى الحبيب المصطفى ﷺ', W / 2, 190);

      // Pill badge
      ctx.font = '700 30px plex, Tahoma, Arial, sans-serif';
      var bw = Math.min(820, Math.max(260, ctx.measureText(badge).width + 80));
      ctx.fillStyle = 'rgba(226,182,89,0.16)';
      roundRect(ctx, (W - bw) / 2, 240, bw, 68, 34);
      ctx.fill();
      ctx.strokeStyle = 'rgba(226,182,89,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fbe8b8';
      ctx.fillText(badge, W / 2, 285);

      // Title
      ctx.fillStyle = '#fffdf6';
      ctx.font = '800 58px plex, Tahoma, Arial, sans-serif';
      var tLines = wrapLines(ctx, title, 860, 3);
      var y = 430;
      tLines.forEach(function (ln) {
        ctx.fillText(ln, W / 2, y);
        y += 84;
      });

      // Gold divider
      y += 22;
      ctx.fillStyle = '#e2b659';
      ctx.fillRect(W / 2 - 120, y, 240, 5);
      y += 58;

      // Quote box
      if (quote) {
        ctx.font = '400 48px amiri, "Traditional Arabic", serif';
        var qLines = wrapLines(ctx, quote, 780, 10);
        var boxH = qLines.length * 80 + 96;
        if (y + boxH > 1440) {
          qLines = qLines.slice(0, Math.max(3, Math.floor((1440 - y - 96) / 80)));
          qLines[qLines.length - 1] += '…';
          boxH = qLines.length * 80 + 96;
        }
        ctx.fillStyle = 'rgba(255,250,235,0.08)';
        roundRect(ctx, 108, y, W - 216, boxH, 30);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226,182,89,0.45)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#fff6df';
        var qy = y + 84;
        qLines.forEach(function (ln) {
          ctx.fillText(ln, W / 2, qy);
          qy += 80;
        });
        y += boxH + 46;
      }

      // Takeaway
      if (takeaway && y < 1510) {
        ctx.fillStyle = '#bfe8d7';
        ctx.font = '600 34px plex, Tahoma, Arial, sans-serif';
        var fLines = wrapLines(ctx, takeaway, 840, 3);
        fLines.forEach(function (ln) {
          ctx.fillText(ln, W / 2, y);
          y += 54;
        });
      }

      // Footer Callout
      ctx.fillStyle = 'rgba(226,182,89,0.22)';
      ctx.fillRect(160, 1650, W - 320, 2);
      ctx.fillStyle = '#f3d189';
      ctx.font = '800 40px plex, Tahoma, Arial, sans-serif';
      ctx.fillText('alakhuta.top', W / 2, 1730);
      ctx.fillStyle = '#d5ebe1';
      ctx.font = '600 28px plex, Tahoma, Arial, sans-serif';
      ctx.fillText('اقرأ المزيد وشارك الأجر — موسوعة موثّقة ومجانية', W / 2, 1790);

      c.toBlob(function (blob) {
        if (!blob) {
          if (btn) btn.textContent = origLabel;
          return;
        }
        var caption = title + (quote ? ('\n\n' + quote.slice(0, 220)) : '') + '\n\n' + url + '\n#على_خطى_الحبيب #السيرة_النبوية #حديث_شريف';
        copyStr(caption);
        var file = null;
        try { file = new File([blob], 'alakhuta-story.png', { type: 'image/png' }); } catch (_) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: title, text: caption }).then(function () {
            if (btn) btn.textContent = '✓ تم الإرسال';
            setTimeout(function () { if (btn) btn.textContent = origLabel; }, 2000);
          }).catch(function () {
            downloadBlob(blob, 'alakhuta-story.png');
            toast('✓ تم تحميل بطاقة إنستجرام ونسخ النص والرابط!');
            if (btn) btn.textContent = '✓ تم التحميل';
            setTimeout(function () { if (btn) btn.textContent = origLabel; }, 2000);
          });
        } else {
          downloadBlob(blob, 'alakhuta-story.png');
          toast('✓ تم تحميل بطاقة ستوري إنستجرام (1080×1920) ونسخ النص والرابط!');
          if (btn) btn.textContent = '✓ تم التحميل';
          setTimeout(function () { if (btn) btn.textContent = origLabel; }, 2200);
        }
      }, 'image/png');
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(render).catch(render);
    } else {
      render();
    }
  }

  function downloadBlob(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  }

  window.KhutaShare = {
    track: track,
    toast: toast,
    shareWhatsApp: shareWhatsApp,
    shareFacebook: shareFacebook,
    shareTelegram: shareTelegram,
    shareInstagramCard: shareInstagramCard,
    copyLink: function (opts, btn) {
      var u = (opts && opts.url) || location.href;
      track('share', 'copy', opts);
      copyStr(u).then(function () {
        toast('✓ تم نسخ الرابط للمشاركة!');
        if (btn) {
          var o = btn.textContent;
          btn.textContent = '✓ تم النسخ';
          setTimeout(function () { btn.textContent = o; }, 1600);
        }
      });
    }
  };
})();
