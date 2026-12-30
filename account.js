"use strict";
/* Learner account client: تقدّمي / محاولاتي / المحفوظات / إعدادات الحساب.
   Signed in  -> data from /api/* (synced across devices).
   Signed out -> local fallback from localStorage, ALWAYS labelled
   «على هذا الجهاز فقط — لا ينتقل بين الأجهزة» per spec §6.
   On login/register, local progress + favourites are imported once
   (server merge is monotonic; importing twice is harmless). */
(() => {
  const fmt = n => new Intl.NumberFormat("ar-EG-u-nu-arab").format(n);
  const STATE_AR = { passed: "اجتاز ✓", "in-progress": "قيد الدراسة",
                     locked: "مغلق", "not-started": "لم يبدأ" };
  const api = async (path, opts = {}) => {
    const res = await fetch(path, { credentials: "same-origin",
      headers: { "content-type": "application/json" }, ...opts });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "حدث خطأ، حاول مرة أخرى.");
    return data;
  };

  /* Turnstile (كابتشا مجانية) — تتحمّل بس لو المفاتيح مضبوطة على Cloudflare */
  try {
    const cs = document.createElement("script");
    cs.src = "/assets/auth-captcha.js?v=2"; cs.defer = true;
    document.head.appendChild(cs);
  } catch (e) {}
  const UNIT_INFO = {"unit-t1-01":{"href":"lesson-t1-01-ismuhu-nasabuhu.html","title":"اسمه ونسبه الشريف ﷺ"},"unit-t1-02":{"href":"lesson-t1-02-mawliduhu.html","title":"مولده وما ثبت في تاريخه ﷺ"},"unit-t1-03":{"href":"lesson-t1-03-tufulatuhu.html","title":"طفولته ونشأته ﷺ"},"unit-t1-04":{"href":"lesson-t1-04-sadiq-amin-khadija.html","title":"الصادق الأمين وزواجه من خديجة رضي الله عنها"},"unit-t1-05":{"href":"lesson-t1-05-bad-al-wahy.html","title":"الدرس ٥ — بدء الوحي"},"unit-t1-06":{"href":"lesson-t1-06-dawa-makka.html","title":"الدرس ٦ — الدعوة في مكة"},"unit-t1-07":{"href":"lesson-t1-07-hijra-madina.html","title":"الدرس ٧ — الهجرة إلى المدينة"},"unit-t1-08":{"href":"lesson-t1-08-bina-mujtama.html","title":"الدرس ٨ — بناء المجتمع في المدينة"},"unit-t1-09":{"href":"lesson-t1-09-fath-makka.html","title":"الدرس ٩ — فتح مكة"},"unit-t1-10":{"href":"lesson-t1-10-hajjat-wada-wafat.html","title":"الدرس ١٠ — حجة الوداع ووفاته ﷺ"},"unit-t1-11":{"href":"lesson-t1-11-zawjatuhu-awladuhu.html","title":"زوجاته وأولاده وأهل بيته"},"unit-t1-12":{"href":"lesson-t1-12-akhlaquhu-shamailuhu.html","title":"أخلاقه وشمائله"},"unit-t1-13":{"href":"lesson-t1-13-quran-muajizatuhu.html","title":"القرآن ومعجزاته الثابتة"},"unit-t1-14":{"href":"lesson-t1-14-mahabbatuhu-iqtida.html","title":"معنى محبته والاقتداء به"},"unit-t2-01-young":{"href":"lesson-t2-01-makkah-kaaba-7-9.html","title":"مكة والكعبة قبل مولد النبي ﷺ (٧–٩ سنوات)"},"unit-t2-01-older":{"href":"lesson-t2-01-makkah-kaaba-10-12.html","title":"مكة والكعبة قبل مولد النبي ﷺ (١٠–١٢ سنة)"},"unit-t2-02-older":{"href":"lesson-t2-02-yatim-10-12.html","title":"الطفل الذي نشأ يتيمًا (١٠–١٢ سنة)"},"unit-t2-02-young":{"href":"lesson-t2-02-yatim-7-9.html","title":"الطفل الذي نشأ يتيمًا (٧–٩ سنوات)"},"unit-t2-03-older":{"href":"lesson-t2-03-amin-10-12.html","title":"لماذا سُمّي بالأمين؟ (١٠–١٢ سنة)"},"unit-t2-03-young":{"href":"lesson-t2-03-amin-7-9.html","title":"لماذا سُمّي بالأمين؟ (٧–٩ سنوات)"},"unit-t2-04-older":{"href":"lesson-t2-04-khadija-wahy-10-12.html","title":"خديجة وتثبيت النبي ﷺ عند بدء الوحي (١٠–١٢ سنة)"},"unit-t2-04-young":{"href":"lesson-t2-04-khadija-wahy-7-9.html","title":"خديجة وتثبيت النبي ﷺ عند بدء الوحي (٧–٩ سنوات)"},"unit-t2-05-older":{"href":"lesson-t2-05-dawa-makkah-10-12.html","title":"كيف بدأت الدعوة في مكة؟ (١٠–١٢ سنة)"},"unit-t2-05-young":{"href":"lesson-t2-05-dawa-makkah-7-9.html","title":"كيف بدأت الدعوة في مكة؟ (٧–٩ سنوات)"},"unit-t2-06-older":{"href":"lesson-t2-06-hijra-habasha-10-12.html","title":"الهجرة إلى الحبشة (١٠–١٢ سنة)"},"unit-t2-06-young":{"href":"lesson-t2-06-hijra-habasha-7-9.html","title":"الهجرة إلى الحبشة (٧–٩ سنوات)"},"unit-t2-07-older":{"href":"lesson-t2-07-sabr-10-12.html","title":"الصبر حين تشتد الصعوبات (١٠–١٢ سنة)"},"unit-t2-07-young":{"href":"lesson-t2-07-sabr-7-9.html","title":"الصبر حين تشتد الصعوبات (٧–٩ سنوات)"},"unit-t2-08-older":{"href":"lesson-t2-08-isra-miraj-10-12.html","title":"الإسراء والمعراج (١٠–١٢ سنة)"},"unit-t2-08-young":{"href":"lesson-t2-08-isra-miraj-7-9.html","title":"الإسراء والمعراج (٧–٩ سنوات)"},"unit-t2-09-older":{"href":"lesson-t2-09-hijra-madinah-10-12.html","title":"من مكة إلى المدينة (١٠–١٢ سنة)"},"unit-t2-09-young":{"href":"lesson-t2-09-hijra-madinah-7-9.html","title":"من مكة إلى المدينة (٧–٩ سنوات)"},"unit-t2-10-older":{"href":"lesson-t2-10-masjid-muakhah-10-12.html","title":"بناء المسجد والمؤاخاة (١٠–١٢ سنة)"},"unit-t2-10-young":{"href":"lesson-t2-10-masjid-muakhah-7-9.html","title":"بناء المسجد والمؤاخاة (٧–٩ سنوات)"},"unit-t2-11-older":{"href":"lesson-t2-11-badr-uhud-khandaq-10-12.html","title":"محطات من بدر وأُحد والخندق (١٠–١٢ سنة)"},"unit-t2-11-young":{"href":"lesson-t2-11-badr-uhud-khandaq-7-9.html","title":"محطات من بدر وأُحد والخندق (٧–٩ سنوات)"},"unit-t2-12-older":{"href":"lesson-t2-12-hudaybiya-10-12.html","title":"الحديبية والوفاء بالعهد (١٠–١٢ سنة)"},"unit-t2-12-young":{"href":"lesson-t2-12-hudaybiya-7-9.html","title":"الحديبية والوفاء بالعهد (٧–٩ سنوات)"},"unit-t2-13-older":{"href":"lesson-t2-13-fath-makkah-10-12.html","title":"فتح مكة (١٠–١٢ سنة)"},"unit-t2-13-young":{"href":"lesson-t2-13-fath-makkah-7-9.html","title":"فتح مكة (٧–٩ سنوات)"},"unit-t2-14-older":{"href":"lesson-t2-14-hajjat-wada-10-12.html","title":"حجة الوداع (١٠–١٢ سنة)"},"unit-t2-14-young":{"href":"lesson-t2-14-hajjat-wada-7-9.html","title":"حجة الوداع (٧–٩ سنوات)"},"unit-t2-15-older":{"href":"lesson-t2-15-seerah-hayati-10-12.html","title":"السيرة في حياتي اليومية (١٠–١٢ سنة)"},"unit-t2-15-young":{"href":"lesson-t2-15-seerah-hayati-7-9.html","title":"السيرة في حياتي اليومية (٧–٩ سنوات)"},"unit-t3l1-01":{"href":"lesson-t3l1-01-ibrahim-ismail-kaaba.html","title":"درس: إبراهيم وإسماعيل عليهما السلام وبناء الكعبة"},"unit-t3l1-02":{"href":"lesson-t3l1-02-makka-quraysh.html","title":"درس: مكة وقريش قبل البعثة"},"unit-t3l1-03":{"href":"lesson-t3l1-03-mawlid-nasha.html","title":"درس: المولد والنشأة"},"unit-t3l1-04":{"href":"lesson-t3l1-04-shabab-khadija.html","title":"درس: الشباب وخديجة"},"unit-t3l1-05":{"href":"lesson-t3l1-05-hira-bad-wahy.html","title":"درس: غار حراء وبدء الوحي"},"unit-t3l1-06":{"href":"lesson-t3l1-06-awail-muaminin-jahriya.html","title":"درس: أوائل المؤمنين والدعوة الجهرية"},"unit-t3l1-07":{"href":"lesson-t3l1-07-adha-habasha.html","title":"أذى قريش والهجرة إلى الحبشة"},"unit-t3l1-08":{"href":"lesson-t3l1-08-muqataa-am-huzn.html","title":"المقاطعة وعام الحزن"},"unit-t3l1-09":{"href":"lesson-t3l1-09-taif.html","title":"الطائف"},"unit-t3l1-10":{"href":"lesson-t3l1-10-isra-miraj.html","title":"الإسراء والمعراج"},"unit-t3l1-11":{"href":"lesson-t3l1-11-bayata-aqaba.html","title":"بيعتا العقبة والتهيؤ للهجرة"},"unit-t3l2-01":{"href":"lesson-t3l2-01-hijra.html","title":"طريق الهجرة والوصول إلى المدينة المنورة"},"unit-t3l2-02":{"href":"lesson-t3l2-02-quba-masjid.html","title":"مسجد قباء والمسجد النبوي"},"unit-t3l2-03":{"href":"lesson-t3l2-03-muakhah.html","title":"المؤاخاة والتعايش في المدينة"},"unit-t3l2-04":{"href":"lesson-t3l2-04-badr.html","title":"بدر"},"unit-t3l2-05":{"href":"lesson-t3l2-05-uhud.html","title":"أُحد"},"unit-t3l2-06":{"href":"lesson-t3l2-06-khandaq-ahzab.html","title":"الخندق والأحزاب"},"unit-t3l2-07":{"href":"lesson-t3l2-07-hudaybiya.html","title":"صلح الحديبية"},"unit-t3l2-08":{"href":"lesson-t3l2-08-khaybar.html","title":"خيبر"},"unit-t3l2-09":{"href":"lesson-t3l2-09-fath-makkah.html","title":"فتح مكة"},"unit-t3l2-10":{"href":"lesson-t3l2-10-hunayn-taif.html","title":"حُنين والطائف"},"unit-t3l2-11":{"href":"lesson-t3l2-11-tabuk-wufud.html","title":"الدرس الحادي عشر: تبوك وعام الوفود"},"unit-t3l2-12":{"href":"lesson-t3l2-12-hajjat-al-wada-wafat.html","title":"الدرس الثاني عشر: حجة الوداع والوفاة"},"unit-t4-01":{"href":"lesson-t4c-01.html","title":"الدرس ١: كيف نقرأ مصادر السيرة؟"},"unit-t4-02":{"href":"lesson-t4c-02.html","title":"الدرس ٢: الفرق بين الحديث والرواية التاريخية"},"unit-t4-03":{"href":"lesson-t4c-03.html","title":"الدرس ٣: كيف نقارن الروايات ونوثّق الطبعات؟"},"unit-t4-04":{"href":"lesson-t4c-04.html","title":"الدرس ٤: تطبيق على اختلاف تاريخ المولد والإسراء"},"unit-t4-05":{"href":"lesson-t4c-05.html","title":"الدرس ٥: جزيرة العرب قبل البعثة"},"unit-t4-06":{"href":"lesson-t4c-06.html","title":"الدرس ٦: النسب الشريف — من عدنان إلى عبد الله بن عبد المطلب"},"unit-t4-07":{"href":"lesson-t4c-07.html","title":"الدرس ٧: المولد — عام الفيل، ويوم الاثنين"},"unit-t4-08":{"href":"lesson-t4c-08.html","title":"الدرس ٨: الرضاعة — ثويبة وحليمة وشق الصدر"},"unit-t4-09":{"href":"lesson-t4c-09.html","title":"الدرس ٩: اليُتم والكفالة — آمنة وعبد المطلب وأبو طالب"},"unit-t4-10":{"href":"lesson-t4c-10.html","title":"الدرس ١٠: الشباب وزواج خديجة — خمس وعشرون سنة"},"unit-t4-11":{"href":"lesson-t4c-11.html","title":"الدرس ١١: الوحي — غار حراء وأول الإسلام"},"unit-t4-12":{"href":"lesson-t4c-12.html","title":"الدرس ١٢: الدعوة الجهرية — الصفا وأول المواجهة"},"unit-t4-13":{"href":"lesson-t4c-13.html","title":"الدرس ١٣: المستضعفون — بلال وعمار وسمية وأول الشهداء"},"unit-t4-14":{"href":"lesson-t4c-14.html","title":"الدرس ١٤: الهجرة إلى الحبشة — النجاشي وجعفر وسورة مريم"},"unit-t4-15":{"href":"lesson-t4c-15.html","title":"الدرس ١٥: مقاطعة بني هاشم — الشِّعب والصحيفة"},"unit-t4-16":{"href":"lesson-t4c-16.html","title":"الدرس ١٦: عام الحزن — موت أبي طالب وخديجة"},"unit-t4-17":{"href":"lesson-t4c-17.html","title":"الدرس ١٧: الطائف — حين رُدّ النبي ﷺ فثبت"},"unit-t4-18":{"href":"lesson-t4c-18.html","title":"الدرس ١٨: الإسراء والمعراج — الرحلة التي غيّرت التاريخ"},"unit-t4-19":{"href":"lesson-t4c-19.html","title":"الدرس ١٩: بيعتا العقبة — الطريق إلى المدينة"},"unit-t4-20":{"href":"lesson-t4c-20.html","title":"الدرس ٢٠: الهجرة — من مكة إلى المدينة"},"unit-t4-21":{"href":"lesson-t4c-21.html","title":"الدرس ٢١: المسجد النبوي والمؤاخاة — أول بناءٍ في المدينة"},"unit-t4-22":{"href":"lesson-t4c-22.html","title":"الدرس ٢٢: صحيفة المدينة — العهد المكتوب بين المهاجرين والأنصار واليهود"},"unit-t4-23":{"href":"lesson-t4c-23.html","title":"الدرس ٢٣: القبلة والأذان — نداءٌ جديد واتجاهٌ جديد"},"unit-t4-24":{"href":"lesson-t4c-24.html","title":"الدرس ٢٤: المنافقون — عدوٌّ من الداخل"},"unit-t4-25":{"href":"lesson-t4c-25.html","title":"الدرس ٢٥: بدر الكبرى — يوم الفرقان"},"unit-t4-26":{"href":"lesson-t4c-26.html","title":"الدرس ٢٦: بنو قينقاع وأُحد — حين انكسر الصف"},"unit-t4-27":{"href":"lesson-t4c-27.html","title":"الدرس ٢٧: الخندق — يوم الأحزاب"},"unit-t4-28":{"href":"lesson-t4c-28.html","title":"الدرس ٢٨: صلح الحديبية — الفتح الذي ظنّه الناس هزيمة"},"unit-t4-29":{"href":"lesson-t4c-29.html","title":"الدرس ٢٩: خيبر — فتح الحصون"},"unit-t4-30":{"href":"lesson-t4c-30.html","title":"الدرس ٣٠: عمرة القضاء ومؤتة — وعدٌ أُوفي وثمنٌ دُفع"},"unit-t4-31":{"href":"lesson-t4c-31.html","title":"الدرس ٣١: فتح مكة — يوم دخل النبي ﷺ البلد الذي أخرجه"},"unit-t4-32":{"href":"lesson-t4c-32.html","title":"الدرس ٣٢: حنين والطائف — يومٌ فرّ الناس وبقي النبي ﷺ"},"unit-t4-33":{"href":"lesson-t4c-33.html","title":"الدرس ٣٣: تبوك وعام الوفود — جيشُ العُسرة وسنةُ الوفود"},"unit-t4-34":{"href":"lesson-t4c-34.html","title":"الدرس ٣٤: حجة الوداع والوفاة — آخر موسمٍ وآخر وصية"},"unit-t4-35":{"href":"lesson-t4c-35.html","title":"الدرس ٣٥: أزواجه وأولاده — بيتُ النبوة كما كان"},"unit-t4-36":{"href":"lesson-t4c-36.html","title":"الدرس ٣٦: أصحابه ومنزلتهم — الجيل الذي حمل الدين"},"unit-t4-37":{"href":"lesson-t4c-37.html","title":"الدرس ٣٧: رسائله إلى الملوك والوفود — دعوةٌ بالكتاب لا بالسيف"},"unit-t4-38":{"href":"lesson-t4c-38.html","title":"الدرس ٣٨: أخلاقه ومعاملاته — الأمانة والرحمة والعدل"},"unit-t4-39":{"href":"lesson-t4c-39.html","title":"الدرس ٣٩: عبادته وتعبّده — قيام الليل والصيام والذكر"},"unit-t4-40":{"href":"lesson-t4c-40.html","title":"الدرس ٤٠: بيته ومعيشته — الطعام واللباس"},"unit-t4-41":{"href":"lesson-t4c-41.html","title":"الدرس ٤١: خَلْقه ﷺ — الوصف الشريف"},"unit-t4-42":{"href":"lesson-t4c-42.html","title":"الدرس ٤٢: شعره وترجّله ودهنه"},"unit-t4-43":{"href":"lesson-t4c-43.html","title":"الدرس ٤٣: لباسه وخاتمه ونعله"},"unit-t4-44":{"href":"lesson-t4c-44.html","title":"الدرس ٤٤: سلاحه وأثاثه وفراشه"},"unit-t4-45":{"href":"lesson-t4c-45.html","title":"الدرس ٤٥: طعامه وشرابه"},"unit-t4-46":{"href":"lesson-t4c-46.html","title":"الدرس ٤٦: كلامه وضحكه ومزاحه وشعره"},"unit-t4-47":{"href":"lesson-t4c-47.html","title":"الدرس ٤٧: سَمَره وحديثه في الليل"},"unit-t4-48":{"href":"lesson-t4c-48.html","title":"الدرس ٤٨: نومه ويقظته وعبادته ﷺ"},"unit-t4-49":{"href":"lesson-t4c-49.html","title":"الدرس ٤٩: من أخلاقه في بيته ومع أهله ﷺ"},"unit-t4-50":{"href":"lesson-t4c-50.html","title":"الدرس ٥٠: وفاته ﷺ وما بعدها"},"unit-t4-51":{"href":"lesson-t4c-51.html","title":"الدرس ٥١: كيف كان يعامل الناس ﷺ؟ — دراسة جامعة"},"unit-t4-52":{"href":"lesson-t4c-52.html","title":"الدرس ٥٢: يومه وليلته ﷺ — دراسة جامعة"},"unit-t4-53":{"href":"lesson-t4c-53.html","title":"الدرس ٥٣: الغزوات والسرايا والعهود — تصنيف وفقه"},"unit-t4-54":{"href":"lesson-t4c-54.html","title":"الدرس ٥٤: شمائله ﷺ التسعة — دراسة جامعة"},"unit-t4-55":{"href":"lesson-t4c-55.html","title":"الدرس ٥٥: معجزاته الثابتة والمشهور ولم يثبت"},"unit-t4-56":{"href":"lesson-t4c-56.html","title":"الدرس ٥٦: الحديث في سياقه ومكتبة الأحاديث المشروحة (١٬٢٤٨)"},"unit-t4-57":{"href":"lesson-t4c-57.html","title":"الدرس ٥٧: الأشخاص في السيرة — فهرس جامع ٩٦ شخصًا"},"unit-t4-58":{"href":"lesson-t4c-58.html","title":"الدرس ٥٨: الأماكن والخرائط — فهرس جامع ٦٥ موضعًا"},"unit-t4-59":{"href":"lesson-t4c-59.html","title":"الدرس ٥٩: الأحداث والخط الزمني — فهرس جامع ٥٨ حدثًا"},"unit-t4-60":{"href":"lesson-t4c-60.html","title":"الدرس ٦٠: الخاتمة والامتحان الشامل — هل تعرف كل السيرة؟"}};
  const unitLabel = id => UNIT_INFO[id]?.title || id;
  const unitLink = id => { const a = el("a", unitLabel(id)); a.href = UNIT_INFO[id]?.href || "academy.html"; return a; };
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };

  // ---- local (guest) data, same keys academy.js / enhance.js already use ----
  function localRecords() {
    const records = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const m = k.match(/^khuta:academy:v2:(unit-.+)$/);
        if (m) records[m[1]] = JSON.parse(localStorage.getItem(k) || "null");
        const v1 = k.match(/^khuta:academy:v1:(unit-.+)$/);
        if (v1 && localStorage.getItem(k) === "1" && !records[v1[1]])
          records[v1[1]] = { passed: true };
      }
    } catch { /* private mode */ }
    return records;
  }
  function localFavourites() {
    try {
      const raw = JSON.parse(localStorage.getItem("noor-bookmarks") || "[]");
      const norm = (window.KhutaFavs && window.KhutaFavs.mergeFavs)
        ? window.KhutaFavs.mergeFavs(raw, [])
        : raw.map(f => ({ u: f.u || f.url, t: f.t || f.title, ts: f.ts || 0 })).filter(f => f.u);
      return norm.map(f => ({ url: f.u, title: f.t }));
    } catch { return []; }
  }
  async function importLocal() {
    const records = localRecords();
    if (Object.keys(records).length)
      await api("/api/progress", { method: "POST", body: JSON.stringify({ records }) })
        .catch(() => {});
    const favs = localFavourites();
    if (favs.length)
      await api("/api/favourites", { method: "POST",
        body: JSON.stringify({ items: favs.map(f => ({ u: f.url, t: f.title })) }) })
        .catch(() => {});
  }

  function localBanner(main) {
    const p = el("p", "أنت تتصفح دون حساب: هذا التقدّم محفوظ على هذا الجهاز فقط ولا ينتقل بين الأجهزة. " +
                      "أنشئ حسابًا اختياريًا لحفظه ومزامنته.", "note local-only");
    const a = el("a", "إنشاء حساب / تسجيل الدخول"); a.href = "login.html";
    p.append(" ", a);
    main.prepend(p);
  }

  // ---- page renderers ----
  function injectProgressStyles() {
    if (document.getElementById("kh-prog-v6-css")) return;
    const st = document.createElement("style");
    st.id = "kh-prog-v6-css";
    st.textContent = `
      .khp-wrap{max-width:1040px;margin:0 auto;display:grid;gap:1.15rem}
      .khp-hero{background:linear-gradient(135deg,#0b493e 0%,#144d41 65%,#1c5b4d 100%);color:#fffefa;
        border-radius:20px;padding:1.6rem 1.7rem;box-shadow:0 12px 30px rgba(11,73,62,.16);text-align:right}
      .khp-hero > div{width:100%;text-align:right}
      .khp-hero h1{margin:.35rem 0 .4rem!important;font-family:'Amiri',serif;font-size:clamp(1.65rem,3vw,2.15rem);color:#fffefa;text-align:right!important}
      .khp-hero .khp-sub{margin:0!important;color:#d6ebe2;font-size:.96rem;line-height:1.7;max-width:640px;text-align:right!important}
      .khp-eyebrow{display:inline-block;font-size:.8rem;font-weight:700;letter-spacing:.02em;
        color:#f2d18b;background:rgba(255,255,255,.1);padding:.22rem .75rem;border-radius:999px}
      .khp-quick{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.85rem}
      .khp-quick a{display:inline-flex;align-items:center;gap:.35rem;padding:.45rem .9rem;border-radius:999px;
        font-size:.88rem;font-weight:700;text-decoration:none;transition:transform .15s,background .15s}
      .khp-q-primary{background:#d4a34b;color:#11231d!important}
      .khp-q-primary:hover{background:#e2b45d;transform:translateY(-1px)}
      .khp-q-ghost{background:rgba(255,255,255,.13);color:#fffefa!important;border:1px solid rgba(255,255,255,.26)}
      .khp-q-ghost:hover{background:rgba(255,255,255,.22)}

      .khp-guest-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem;
        background:#fff9eb;border:1px solid #e6cb8e;border-right:4px solid #c38a27;border-radius:14px;
        padding:.9rem 1.15rem;color:#4a3510;font-size:.93rem;line-height:1.65}
      .khp-guest-bar a{display:inline-block;padding:.45rem 1rem;border-radius:999px;background:#0b493e;
        color:#fff!important;font-weight:700;text-decoration:none;white-space:nowrap}
      .khp-guest-bar a:hover{background:#093b32}

      .khp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.85rem}
      .khp-kpi{background:#fffefa;border:1px solid #dde6e0;border-radius:16px;padding:1.05rem 1.15rem;
        box-shadow:0 4px 14px rgba(11,73,62,.05);display:flex;flex-direction:column;gap:.25rem}
      .khp-kpi-lbl{font-size:.82rem;color:#556b62;font-weight:700}
      .khp-kpi-val{font-family:'Amiri',serif;font-size:1.75rem;font-weight:700;color:#0b493e;line-height:1.2}
      .khp-kpi-meta{font-size:.82rem;color:#5b7067}
      .khp-mini-bar{height:7px;background:#e6eee9;border-radius:999px;overflow:hidden;margin-top:.35rem}
      .khp-mini-bar span{display:block;height:100%;background:linear-gradient(90deg,#0d5042,#2a9276);border-radius:999px}

      .khp-next-card{background:linear-gradient(135deg,#f3faf6,#fdfaf2);border:1px solid #cfe0d6;
        border-radius:16px;padding:1.1rem 1.3rem;display:flex;flex-wrap:wrap;align-items:center;
        justify-content:space-between;gap:1rem}
      .khp-next-card h2{margin:0 0 .2rem;font-size:1.05rem;color:#0b493e}
      .khp-next-card p{margin:0;color:#41584f;font-size:.93rem}
      .khp-next-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.65rem 1.25rem;border-radius:999px;
        background:#0b493e;color:#fff!important;font-weight:800;text-decoration:none;white-space:nowrap;
        box-shadow:0 6px 16px rgba(11,73,62,.18)}
      .khp-next-btn:hover{background:#08382f}

      .khp-tabs-bar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem}
      .khp-tab{border:1px solid #d2dfd8;background:#fffefa;border-radius:14px;padding:.8rem .9rem;
        text-align:right;cursor:pointer;font:inherit;transition:all .16s;display:flex;flex-direction:column;gap:.25rem}
      .khp-tab:hover{border-color:#0b493e;transform:translateY(-1px)}
      .khp-tab[aria-selected="true"]{background:#0b493e;color:#fffefa;border-color:#0b493e;
        box-shadow:0 8px 20px rgba(11,73,62,.18)}
      .khp-tab-title{font-weight:800;font-size:.93rem;line-height:1.35}
      .khp-tab-stat{font-size:.8rem;opacity:.85;display:flex;justify-content:space-between;gap:.4rem}
      .khp-tab-pct{font-weight:800;color:#b87e22}
      .khp-tab[aria-selected="true"] .khp-tab-pct{color:#f5d083}

      .khp-track-box{background:#fffefa;border:1px solid #dce5df;border-radius:18px;padding:1.25rem 1.35rem;
        box-shadow:0 6px 22px rgba(11,73,62,.05)}
      .khp-track-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem;margin-bottom:.85rem}
      .khp-track-head h2{margin:0;font-family:'Amiri',serif;font-size:1.4rem;color:#0b493e}
      .khp-track-pct-badge{padding:.3rem .85rem;border-radius:999px;background:#e6f4ed;color:#0b493e;font-weight:800;font-size:.88rem}
      .khp-bar{height:11px;background:#e7efea;border-radius:999px;overflow:hidden;margin-bottom:1rem}
      .khp-bar-fill{height:100%;background:linear-gradient(90deg,#0b493e,#1d7c64,#c8963e);border-radius:999px;transition:width .35s ease}

      .khp-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.7rem;margin-bottom:1rem}
      .khp-filters{display:flex;flex-wrap:wrap;gap:.4rem}
      .khp-fbtn{border:1px solid #cddad2;background:#f7faf8;color:#1d3b31;border-radius:999px;
        padding:.36rem .82rem;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer}
      .khp-fbtn.active{background:#0b493e;color:#fff;border-color:#0b493e}
      .khp-search{padding:.44rem .85rem;border:1px solid #c9d8cf;border-radius:999px;font:inherit;
        font-size:.88rem;min-width:210px;background:#fff;color:#162620}

      .khp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}
      .khp-card{border:1px solid #e0e8e3;border-radius:14px;padding:.9rem 1rem;background:#fbfcfa;
        display:flex;flex-direction:column;justify-content:space-between;gap:.65rem;
        transition:border-color .15s,box-shadow .15s}
      .khp-card:hover{border-color:#0b493e;box-shadow:0 5px 14px rgba(11,73,62,.08)}
      .khp-card.st-passed{border-right:4px solid #167c5c;background:#f4fbf7}
      .khp-card.st-in-progress{border-right:4px solid #c58822;background:#fffcf4}
      .khp-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:.6rem}
      .khp-num{flex:none;width:28px;height:28px;border-radius:8px;background:#e8f1ec;color:#0b493e;
        display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.82rem}
      .khp-card.st-passed .khp-num{background:#167c5c;color:#fff}
      .khp-title{flex:1;font-weight:700;font-size:.96rem;line-height:1.5;color:#132a22;text-decoration:none}
      .khp-title:hover{color:#0b493e;text-decoration:underline}
      .khp-badge{flex:none;padding:.2rem .62rem;border-radius:999px;font-size:.76rem;font-weight:800;white-space:nowrap}
      .khp-b-passed{background:#dcf4e7;color:#0c5c40}
      .khp-b-prog{background:#fdf0d5;color:#8a5508}
      .khp-b-new{background:#edf2ef;color:#4a5f56}
      .khp-b-lock{background:#f1ecea;color:#7a4a40}
      .khp-card-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;
        padding-top:.45rem;border-top:1px dashed #e2eae5;font-size:.82rem;color:#52695f}
      .khp-chips{display:flex;flex-wrap:wrap;gap:.45rem}
      .khp-chip{background:#eef4f0;color:#274439;padding:.15rem .52rem;border-radius:6px;font-weight:600}
      .khp-go{color:#0b493e;font-weight:800;text-decoration:none;font-size:.84rem;white-space:nowrap}
      .khp-go:hover{text-decoration:underline}
      .khp-empty{text-align:center;padding:2rem 1rem;color:#556b62;font-size:.95rem}

      /* Dark Mode */
      html[data-theme="dark"] .khp-kpi,
      html[data-theme="dark"] .khp-track-box,
      html[data-theme="dark"] .khp-tab{background:#13241f;border-color:#26453c;color:#e7f2ec}
      html[data-theme="dark"] .khp-kpi-lbl,
      html[data-theme="dark"] .khp-kpi-meta{color:#9eb9ad}
      html[data-theme="dark"] .khp-kpi-val,
      html[data-theme="dark"] .khp-track-head h2{color:#8be4c5}
      html[data-theme="dark"] .khp-mini-bar,
      html[data-theme="dark"] .khp-bar{background:#1d3730}
      html[data-theme="dark"] .khp-next-card{background:#152a24;border-color:#2b4f45}
      html[data-theme="dark"] .khp-next-card h2{color:#f3cf80}
      html[data-theme="dark"] .khp-next-card p{color:#d3e5dc}
      html[data-theme="dark"] .khp-guest-bar{background:#231e12;border-color:#6e5523;color:#f3dfb4}
      html[data-theme="dark"] .khp-tab[aria-selected="true"]{background:#196250;border-color:#2a8d75;color:#fff}
      html[data-theme="dark"] .khp-fbtn{background:#19312a;border-color:#2c5247;color:#d6e8df}
      html[data-theme="dark"] .khp-fbtn.active{background:#1f7a63;color:#fff;border-color:#2ca184}
      html[data-theme="dark"] .khp-search{background:#101f1b;border-color:#2b4e44;color:#eef6f1}
      html[data-theme="dark"] .khp-card{background:#162b25;border-color:#27473e}
      html[data-theme="dark"] .khp-card.st-passed{background:#133128;border-right-color:#34b38a}
      html[data-theme="dark"] .khp-card.st-in-progress{background:#272214;border-right-color:#e0a43b}
      html[data-theme="dark"] .khp-title{color:#edf6f1}
      html[data-theme="dark"] .khp-num{background:#1e3a32;color:#93e5c7}
      html[data-theme="dark"] .khp-card-foot{border-top-color:#25433b;color:#a5bfb3}
      html[data-theme="dark"] .khp-chip{background:#1e3830;color:#cbe0d6}
      html[data-theme="dark"] .khp-go{color:#8be4c5}
      html[data-theme="dark"] .khp-b-passed{background:#174737;color:#8ef0cb}
      html[data-theme="dark"] .khp-b-prog{background:#473513;color:#f7cb75}
      html[data-theme="dark"] .khp-b-new{background:#1d352e;color:#b2cbc0}
      html[data-theme="dark"] .khp-track-pct-badge{background:#174336;color:#8be4c5}

      @media (max-width: 860px){
        .khp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
        .khp-tabs-bar{grid-template-columns:repeat(2,minmax(0,1fr))}
        .khp-grid{grid-template-columns:1fr}
      }
      @media (max-width: 520px){
        .khp-hero{padding:1.25rem 1.15rem}
        .khp-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
        .khp-kpi{padding:.85rem .9rem}
        .khp-kpi-val{font-size:1.45rem}
        .khp-search{width:100%}
      }
    `;
    document.head.append(st);
  }

  async function renderProgress(main, user) {
    injectProgressStyles();
    let tracks;
    if (user) {
      ({ tracks } = await api("/api/progress"));
    } else {
      const recs = localRecords();
      const U = (p, n) => Array.from({ length: n },
        (_, i) => `unit-${p}-${String(i + 1).padStart(2, "0")}`);
      const seqs = [
        ["t1", "ما لا يسع المسلم جهله", U("t1", 14)],
        ["t3", "المستوى المتوسط — مكة والمدينة",
         [...U("t3l1", 11), ...U("t3l2", 12)]],
        ["t4", "الدراسة المتقدمة الشاملة", U("t4", 60)],
        ["t2", "السيرة للأطفال (١٥ درسًا في ٣٠ نسخة لسن ٧–٩ و١٠–١٢)",
         Array.from({ length: 15 }, (_, i) => {
           const n = String(i + 1).padStart(2, "0");
           return [`unit-t2-${n}-young`, `unit-t2-${n}-older`];
         }).flat()],
      ];
      tracks = seqs.map(([track, title, unitIds]) => {
        const n = unitIds.length;
        const lessons = unitIds.map((unitId) => {
          const r = recs[unitId];
          return { unitId, best: r?.best ?? null, last: r?.last ?? null,
                   attempts: r?.attempts ?? 0, passedAt: r?.date ?? null,
                   state: r?.passed ? "passed" : r?.attempts ? "in-progress" : "not-started" };
        });
        const done = lessons.filter(l => l.state === "passed").length;
        return { track, title, total: n, completed: done,
                 percent: Math.round(done / n * 100), lessons,
                 lastLesson: [...lessons].reverse()
                   .find(l => l.state !== "not-started" && l.state !== "locked")?.unitId };
      });
    }

    const wrap = el("div", null, "khp-wrap");

    // 1. Hero Header
    const hero = el("header", null, "khp-hero");
    const hLeft = el("div");
    hLeft.append(el("span", user ? "حسابك متزامن عبر أجهزتك ✓" : "لوحة تقدّم المتعلّم · حفظ تلقائي محلي", "khp-eyebrow"));
    const displayName = user ? (user.displayName || user.username) : null;
    hLeft.append(el("h1", displayName ? `تقدّمي — أهلًا بك يا ${displayName}` : "لوحة تقدّمي في أكاديمية السيرة"));
    hLeft.append(el("p", "تابع إنجازك في المسارات الأربعة (١٢٧ درسًا) ودرجات اختباراتك وشهاداتك المجانية في مكان واحد منظّم.", "khp-sub"));
    const qNav = el("div", null, "khp-quick");
    const mkQ = (href, txt, cls) => { const a = el("a", txt, cls); a.href = href; return a; };
    qNav.append(
      mkQ("/academy", "الأكاديمية المفتوحة", "khp-q-primary"),
      mkQ("/certificate", "🎓 شهاداتي", "khp-q-ghost"),
      mkQ("/attempts", "محاولات الاختبارات", "khp-q-ghost"),
      mkQ("/favourites", "مكتبتي المحفوظة", "khp-q-ghost"),
      user ? mkQ("/settings", "إعدادات الحساب", "khp-q-ghost") : mkQ("/login#register", "إنشاء حساب / دخول", "khp-q-ghost")
    );
    hLeft.append(qNav);
    hero.append(hLeft);
    wrap.append(hero);

    // Guest Sync Banner
    if (!user) {
      const gb = el("div", null, "khp-guest-bar");
      const gt = el("span", "تقدّمك محفوظ حاليًا على هذا الجهاز فقط. أنشئ حسابًا مجانيًا في ١٠ ثوانٍ لمزامنة دروسك وشهاداتك على كل أجهزتك.");
      const ga = el("a", "إنشاء حساب أو دخول ←"); ga.href = "/login?next=%2Fprogress#register";
      gb.append(gt, ga);
      wrap.append(gb);
    }

    // 2. KPI Cards
    const adult = tracks.filter(t => t.track !== "t2");
    const kids = tracks.find(t => t.track === "t2");
    const adultDone = adult.reduce((n, t) => n + t.completed, 0);
    const adultTotal = adult.reduce((n, t) => n + t.total, 0);
    const adultPct = adultTotal ? Math.round(adultDone / adultTotal * 100) : 0;
    const allLessons = tracks.flatMap(t => t.lessons);
    const totalAttempts = allLessons.reduce((n, l) => n + (l.attempts || 0), 0);
    const bestScores = allLessons.map(l => l.best).filter(v => v != null);
    const avgScore = bestScores.length ? (bestScores.reduce((a, b) => a + b, 0) / bestScores.length).toFixed(1) : null;
    const completedTracks = tracks.filter(t => t.total > 0 && t.completed >= t.total).length;

    const kpis = el("section", null, "khp-kpis");
    const mkKpi = (lbl, val, meta, pct) => {
      const c = el("div", null, "khp-kpi");
      c.append(el("span", lbl, "khp-kpi-lbl"), el("div", val, "khp-kpi-val"), el("span", meta, "khp-kpi-meta"));
      if (pct != null) {
        const mb = el("div", null, "khp-mini-bar");
        const sp = el("span"); sp.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        mb.append(sp); c.append(mb);
      }
      return c;
    };
    kpis.append(
      mkKpi("إنجاز مسارات الكبار", `${fmt(adultPct)}٪`, `${fmt(adultDone)} من ${fmt(adultTotal)} درسًا`, adultPct),
      mkKpi("متوسط أعلى الدرجات", avgScore ? `${fmt(Number(avgScore))} / ٥` : "—", bestScores.length ? `عبر ${fmt(bestScores.length)} درسًا مُختبَرًا` : "ابدأ أول اختبار الآن"),
      mkKpi("محاولات الاختبارات", fmt(totalAttempts), kids ? `الأطفال: ${fmt(kids.completed)} من ${fmt(kids.total)}` : "كل المسارات مفتوحة"),
      mkKpi("الشهادات الجاهزة", `${fmt(completedTracks)} / ٤`, completedTracks ? "يمكنك تنزيل شهادتك الآن!" : "أتمّ أي مسار ١٠٠٪ للشهادة")
    );
    wrap.append(kpis);

    // 3. Smart Resume / Next Lesson Card
    const activeAdult = adult.find(t => t.completed < t.total) || adult[adult.length - 1];
    const nextLesson = activeAdult?.lessons.find(l => l.state === "in-progress" || l.state === "not-started");
    const nextCard = el("section", null, "khp-next-card");
    const nInfo = el("div");
    if (nextLesson) {
      nInfo.append(el("h2", "تابع رحلتك من حيث توقفت"));
      nInfo.append(el("p", `الدرس المقترح التالي في «${activeAdult.title}»: ${unitLabel(nextLesson.unitId)}`));
      const btn = el("a", "ابدأ الدرس الآن ←", "khp-next-btn");
      btn.href = UNIT_INFO[nextLesson.unitId]?.href || "/academy";
      nextCard.append(nInfo, btn);
    } else {
      nInfo.append(el("h2", "أحسنت! أتممت مسارات الكبار بالكامل 🎉"));
      nInfo.append(el("p", "يمكنك الآن إصدار شهادتك التقديرية المجانية أو مراجعة دروسك ومحاولاتك."));
      const btn = el("a", "أصدر شهادتك المجانية ←", "khp-next-btn");
      btn.href = "/certificate";
      nextCard.append(nInfo, btn);
    }
    wrap.append(nextCard);
    // 3b. Learning Streak + Spaced-Repetition Mistakes Review Panel
    try {
      const stk = JSON.parse(localStorage.getItem("khuta:streak:v1") || '{"days":0}');
      const mRaw = JSON.parse(localStorage.getItem("khuta:mistakes:v1") || "[]");
      if (stk.days > 0 || mRaw.length > 0) {
        const mSec = el("section", null, "khp-track-box");
        mSec.id = "khp-mistakes-panel";
        const mh = el("div", null, "khp-track-head");
        mh.append(
          el("h2", `🔥 سلسلة التعلّم اليومي (${fmt(stk.days || 0)} أيام) · مراجعة الأخطاء بالتكرار المتباعد`),
          el("span", `${fmt(mRaw.length)} سؤالًا للمراجعة`, "khp-track-pct-badge")
        );
        mSec.append(mh);
        if (mRaw.length) {
          const mGrid = el("div", null, "khp-grid");
          const renderM = () => {
            mGrid.replaceChildren();
            const cur = JSON.parse(localStorage.getItem("khuta:mistakes:v1") || "[]");
            if (!cur.length) { mGrid.append(el("p", "أحسنت! أتقنت كل الأسئلة التي أخطأت فيها سابقًا ✓", "khp-empty")); return; }
            cur.slice(0, 8).forEach(mk => {
              const card = el("article", null, "khp-card st-in-progress");
              card.append(el("strong", mk.q));
              if (mk.reason) card.append(el("p", mk.reason, "khp-kpi-meta"));
              const row = el("div", null, "khp-card-foot");
              const okBtn = el("button", "أتقنته ✓ (إزالة)", "khp-fbtn active"); okBtn.type = "button";
              okBtn.onclick = () => {
                const nextM = cur.filter(x => x.id !== mk.id);
                localStorage.setItem("khuta:mistakes:v1", JSON.stringify(nextM));
                renderM();
              };
              const goA = el("a", "راجع الدرس ←", "khp-go"); goA.href = mk.url || "/academy";
              row.append(okBtn, goA);
              card.append(row);
              mGrid.append(card);
            });
          };
          renderM();
          mSec.append(mGrid);
        } else {
          mSec.append(el("p", "سلسلة تعلّمك نشطة! واصل حل درس واحد يوميًا (٥ دقائق) للحفاظ عليها.", "khp-kpi-meta"));
        }
        wrap.append(mSec);
      }
    } catch {}


    // 4. Interactive 4-Track Tab Switcher + Card Grid (NO UGLY TABLE!)
    const SHORT_TITLES = {
      t1: "١. ما لا يسع المسلم جهله",
      t3: "٢. المستوى المتوسط",
      t4: "٣. المستوى المتقدم",
      t2: "٤. السيرة للأطفال"
    };
    const tabsBar = el("div", null, "khp-tabs-bar");
    tabsBar.setAttribute("role", "tablist");
    const trackBox = el("section", null, "khp-track-box");
    const tabBtns = [];

    let selectedIdx = Math.max(0, tracks.findIndex(t => t.completed > 0 && t.completed < t.total));
    let currentFilter = "all";
    let currentQuery = "";

    function renderTrackPanel(idx) {
      selectedIdx = idx;
      tabBtns.forEach((b, i) => b.setAttribute("aria-selected", String(i === idx)));
      const t = tracks[idx];
      trackBox.replaceChildren();

      const head = el("div", null, "khp-track-head");
      head.append(
        el("h2", t.title),
        el("span", `${fmt(t.completed)} من ${fmt(t.total)} درسًا · ${fmt(t.percent)}٪`, "khp-track-pct-badge")
      );
      trackBox.append(head);

      const bar = el("div", null, "khp-bar");
      const fill = el("div", null, "khp-bar-fill");
      fill.style.width = `${Math.min(100, Math.max(0, t.percent))}%`;
      bar.append(fill);
      trackBox.append(bar);

      const controls = el("div", null, "khp-controls");
      const filters = el("div", null, "khp-filters");
      const counts = {
        all: t.lessons.length,
        passed: t.lessons.filter(l => l.state === "passed").length,
        "in-progress": t.lessons.filter(l => l.state === "in-progress").length,
        "not-started": t.lessons.filter(l => l.state === "not-started" || l.state === "locked").length
      };
      const fDefs = [
        ["all", `الكل (${fmt(counts.all)})`],
        ["passed", `مُجتاز ✓ (${fmt(counts.passed)})`],
        ["in-progress", `قيد الدراسة (${fmt(counts["in-progress"])})`],
        ["not-started", `لم يبدأ (${fmt(counts["not-started"])})`]
      ];
      const fBtns = [];
      for (const [fk, flbl] of fDefs) {
        const fb = el("button", flbl, "khp-fbtn" + (currentFilter === fk ? " active" : ""));
        fb.type = "button";
        fb.addEventListener("click", () => {
          currentFilter = fk;
          fBtns.forEach(x => x.classList.toggle("active", x === fb));
          renderCards();
        });
        fBtns.push(fb);
        filters.append(fb);
      }

      const search = el("input", null, "khp-search");
      search.type = "search";
      search.placeholder = "ابحث عن درس داخل هذا المسار...";
      search.value = currentQuery;
      search.addEventListener("input", () => { currentQuery = search.value.trim(); renderCards(); });
      controls.append(filters, search);
      trackBox.append(controls);

      const grid = el("div", null, "khp-grid");
      trackBox.append(grid);

      function renderCards() {
        grid.replaceChildren();
        const q = currentQuery.toLowerCase();
        const filtered = t.lessons.map((l, idx0) => ({ l, num: idx0 + 1 })).filter(({ l }) => {
          if (currentFilter === "passed" && l.state !== "passed") return false;
          if (currentFilter === "in-progress" && l.state !== "in-progress") return false;
          if (currentFilter === "not-started" && l.state !== "not-started" && l.state !== "locked") return false;
          if (q && !unitLabel(l.unitId).toLowerCase().includes(q)) return false;
          return true;
        });

        if (!filtered.length) {
          const emp = el("div", "لا توجد دروس مطابقة لهذا التصنيف في هذا المسار.", "khp-empty");
          emp.style.gridColumn = "1 / -1";
          grid.append(emp);
          return;
        }

        for (const { l, num } of filtered) {
          const stKey = l.state === "passed" ? "passed" : l.state === "in-progress" ? "in-progress" : "not-started";
          const card = el("article", null, `khp-card st-${stKey}`);
          const top = el("div", null, "khp-card-top");
          top.append(el("span", fmt(num), "khp-num"));
          const a = el("a", unitLabel(l.unitId), "khp-title");
          a.href = UNIT_INFO[l.unitId]?.href || "/academy";
          top.append(a);
          const bCls = l.state === "passed" ? "khp-b-passed"
                     : l.state === "in-progress" ? "khp-b-prog"
                     : l.state === "locked" ? "khp-b-lock" : "khp-b-new";
          top.append(el("span", STATE_AR[l.state] || "لم يبدأ", `khp-badge ${bCls}`));
          card.append(top);

          const foot = el("div", null, "khp-card-foot");
          const chips = el("div", null, "khp-chips");
          if (l.best != null) chips.append(el("span", `أعلى درجة: ${fmt(l.best)}/٥`, "khp-chip"));
          if (l.attempts > 0) chips.append(el("span", `المحاولات: ${fmt(l.attempts)}`, "khp-chip"));
          if (l.passedAt) chips.append(el("span", `أُنجز: ${l.passedAt}`, "khp-chip"));
          if (!chips.childNodes.length) chips.append(el("span", "اختبار قصير من ٥ أسئلة بعد الدرس"));
          const go = el("a", l.state === "passed" ? "مراجعة ✓" : l.state === "in-progress" ? "أكمل الدرس ←" : "ابدأ الدرس ←", "khp-go");
          go.href = UNIT_INFO[l.unitId]?.href || "/academy";
          foot.append(chips, go);
          card.append(foot);
          grid.append(card);
        }
      }
      renderCards();
    }

    tracks.forEach((t, idx) => {
      const tb = el("button", null, "khp-tab");
      tb.type = "button";
      tb.setAttribute("role", "tab");
      tb.append(el("span", SHORT_TITLES[t.track] || t.title, "khp-tab-title"));
      const st = el("span", null, "khp-tab-stat");
      st.append(el("span", `${fmt(t.completed)} / ${fmt(t.total)} درس`), el("span", `${fmt(t.percent)}٪`, "khp-tab-pct"));
      tb.append(st);
      tb.addEventListener("click", () => { currentFilter = "all"; currentQuery = ""; renderTrackPanel(idx); });
      tabBtns.push(tb);
      tabsBar.append(tb);
    });

    wrap.append(tabsBar, trackBox);
    main.replaceChildren(wrap);
    renderTrackPanel(selectedIdx);
  }

  async function renderAttempts(main, user) {
    if (!user) {
      localBanner(main);
      main.append(el("p", "تفاصيل كل محاولة (الدرجة والأخطاء وشرحها) تُحفظ مع الحساب. " +
                          "دون حساب ترى ملخص الدرجات في صفحة تقدّمي على هذا الجهاز."));
      return;
    }
    const { attempts } = await api("/api/attempts?limit=100");
    if (!attempts.length) { main.append(el("p", "لا محاولات بعد.")); return; }
    for (const a of attempts) {
      const sec = el("section", null, "attempt");
      const h = el("h3"); h.append(unitLink(a.unit_id), ` — المجموعة (${a.bank === "a" ? "أ" : "ب"})`); sec.append(h);
      sec.append(el("p", `الدرجة: ${fmt(a.score)} من ${fmt(a.total)} — ` +
                         (a.passed ? "اجتاز ✓" : "لم يجتز بعد") +
                         ` — ${new Date(a.created_at).toLocaleDateString("ar-EG")}`));
      if (a.mistakes?.length) {
        const ul = el("ul");
        for (const m of a.mistakes)
          ul.append(el("li", `السؤال ${fmt((m.q ?? 0) + 1)}: ${m.reason || ""}` +
                             (m.source ? ` (${m.source})` : "")));
        sec.append(el("h4", "ما أخطأت فيه وشرحه"), ul);
      }
      main.append(sec);
    }
  }

  async function renderFavourites(main, user) {
    let items;
    if (user) {
      ({ favourites: items } = await api("/api/favourites"));
      items = items.map(f => ({ u: f.url, t: f.title }));
    } else { localBanner(main); items = localFavourites(); }
    if (!items.length) { main.append(el("p", "لا صفحات محفوظة بعد.")); return; }
    const ul = el("ul", null, "bm-list");
    for (const it of items) {
      const li = el("li");
      const a = el("a", it.t); a.href = it.u;
      li.append(a);
      if (user) {
        const btn = el("button", "إزالة"); btn.type = "button";
        btn.addEventListener("click", async () => {
          await api("/api/favourites", { method: "DELETE",
            body: JSON.stringify({ url: it.u }) });
          li.remove();
        });
        li.append(" ", btn);
      }
      ul.append(li);
    }
    main.append(ul);
  }

  function renderSettings(main, user) {
    if (!user) {
      localBanner(main);
      main.append(el("p", "إعدادات الحساب تظهر بعد تسجيل الدخول."));
      return;
    }
    main.append(el("p", `اسم المستخدم: ${user.username}` +
                        (user.isChild ? " (حساب طفل — الدرجات خاصة ولا تظهر علنًا)" : "")));
    const msg = el("p", "", "note"); msg.setAttribute("role", "status");

    const nameForm = el("form");
    nameForm.innerHTML = `<label>الاسم الظاهر (اختياري)
      <input name="displayName" maxlength="60"></label>
      <button type="submit">حفظ</button>`;
    nameForm.displayName.value = user.displayName || "";
    nameForm.addEventListener("submit", async e => {
      e.preventDefault();
      try { await api("/api/account", { method: "PATCH",
        body: JSON.stringify({ displayName: nameForm.displayName.value }) });
        msg.textContent = "حُفظ الاسم الظاهر."; }
      catch (err) { msg.textContent = err.message; }
    });

    const pwForm = el("form");
    pwForm.innerHTML = `<h3>تغيير أو تعيين كلمة المرور</h3>
      <label>الحالية (اتركها فارغة لحسابات جوجل/أبل/فيسبوك) <input type="password" name="current" autocomplete="current-password"></label>
      <label>الجديدة (8 أحرف على الأقل) <input type="password" name="next" autocomplete="new-password" minlength="8" required></label>
      <button type="submit">حفظ كلمة المرور</button>`;
    pwForm.addEventListener("submit", async e => {
      e.preventDefault();
      try { await api("/api/account", { method: "POST", body: JSON.stringify(
        { currentPassword: pwForm.current.value, newPassword: pwForm.next.value }) });
        location.href = "login.html?reason=password-changed"; }
      catch (err) { msg.textContent = err.message; }
    });

    const exportBtn = el("button", "تنزيل جميع بياناتي (JSON)"); exportBtn.type = "button";
    exportBtn.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/account/export", { credentials: "same-origin" });
        if (!res.ok) throw new Error("تعذر تصدير البيانات.");
        const blob = await res.blob();
        const a = el("a"); a.href = URL.createObjectURL(blob);
        a.download = "alakhuta-account-export.json"; a.click();
        URL.revokeObjectURL(a.href);
      } catch (err) { msg.textContent = err.message; }
    });

    const delForm = el("form");
    delForm.innerHTML = `<h3>حذف الحساب نهائيًا</h3>
      <p>يحذف الحساب وكل التقدّم والمحاولات والمحفوظات ودفتر القارئ نهائيًا ولا يمكن التراجع.</p>
      <label>كلمة المرور (لحسابات كلمة المرور) <input type="password" name="password" autocomplete="current-password"></label>
      <label>أو اكتب عبارة «احذف حسابي» (لحسابات جوجل/أبل/فيسبوك) <input type="text" name="confirm" placeholder="احذف حسابي"></label>
      <button type="submit">حذف حسابي نهائيًا</button>`;
    delForm.addEventListener("submit", async e => {
      e.preventDefault();
      if (!confirm("هل أنت متأكد من حذف الحساب وجميع بياناته نهائيًا؟")) return;
      try { await api("/api/account", { method: "DELETE",
        body: JSON.stringify({ password: delForm.password.value, confirm: delForm.confirm.value.trim() }) });
        location.href = "index.html"; }
      catch (err) { msg.textContent = err.message; }
    });

    const logoutBtn = el("button", "تسجيل الخروج"); logoutBtn.type = "button";
    logoutBtn.addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST", body: "{}" }).catch(() => {});
      location.href = "index.html";
    });

    const logoutAllBtn = el("button", "تسجيل الخروج من جميع الأجهزة"); logoutAllBtn.type = "button";
    logoutAllBtn.addEventListener("click", async () => {
      await api("/api/auth/logout-all", { method: "POST", body: "{}" }).catch(() => {});
      location.href = "login.html";
    });

    const emailBox = el("section", null, "account-panel");
    emailBox.append(el("h3", "بريد موثّق لاستعادة الحساب"));
    emailBox.append(el("p", user.emailVerified
      ? `البريد الموثق الحالي: ${user.email || "—"}. يمكنك تحديثه بإرسال رمز جديد.`
      : "إضافة بريد موثّق اختيارية، لكنها تتيح استعادة الحساب إذا فقدت كلمة المرور ورمز الاستعادة."));
    const emailForm = el("form");
    emailForm.innerHTML = `<label>البريد الإلكتروني
      <input type="email" name="email" autocomplete="email" maxlength="254" required></label>
      <button type="submit">إرسال رمز التحقق</button>`;
    emailForm.email.value = user.email || "";
    emailForm.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/account/email/request", { method: "POST",
          body: JSON.stringify({ email: emailForm.email.value }) });
        msg.textContent = data.message || "أرسلنا رمز التحقق إلى بريدك.";
      } catch (err) { msg.textContent = err.message; }
    });
    const verifyEmailForm = el("form");
    verifyEmailForm.innerHTML = `<label>رمز التحقق المرسل إلى بريدك
      <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <button type="submit">تأكيد البريد</button>`;
    verifyEmailForm.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        await api("/api/account/email/verify", { method: "POST",
          body: JSON.stringify({ code: verifyEmailForm.code.value }) });
        msg.textContent = "تم توثيق البريد الإلكتروني. يمكنك الآن استعادة الحساب به.";
        setTimeout(() => location.reload(), 700);
      } catch (err) { msg.textContent = err.message; }
    });
    emailBox.append(emailForm, verifyEmailForm);

    if (!user.isChild) {
      const guardianLink = el("a", "فتح لوحة ولي الأمر");
      guardianLink.href = "guardian.html";
      emailBox.append(guardianLink);
    } else {
      const acceptBox = el("section", null, "account-panel");
      acceptBox.append(el("h3", "الارتباط بولي الأمر"));
      acceptBox.append(el("p", "إذا أنشأ ولي أمرك رمز ربط، أدخله هنا من حساب الطفل لإتمام الربط."));
      const acceptForm = el("form");
      acceptForm.innerHTML = `<label>رمز الربط
        <input name="code" autocomplete="one-time-code" minlength="8" maxlength="24" required></label>
        <button type="submit">قبول الربط</button>`;
      acceptForm.addEventListener("submit", async e => {
        e.preventDefault();
        try {
          const result = await api("/api/guardian/accept-link", { method: "POST",
            body: JSON.stringify({ code: acceptForm.code.value }) });
          msg.textContent = result.message || "تم الربط.";
          acceptForm.reset();
        } catch (err) { msg.textContent = err.message; }
      });
      emailBox.append(acceptBox);
    }

    main.append(emailBox, nameForm, pwForm, exportBtn, delForm, logoutBtn, msg);
  }

  async function renderGuardian(main, user) {
    if (!user) {
      localBanner(main);
      main.append(el("p", "سجّل الدخول بحساب ولي الأمر لعرض تقدم الأبناء."));
      return;
    }
    if (user.isChild) {
      main.append(el("p", "هذه اللوحة متاحة لحساب ولي الأمر فقط."));
      const link = el("a", "إعدادات حساب الطفل"); link.href = "settings.html";
      main.append(link);
      return;
    }
    if (!user.emailVerified) {
      main.append(el("p", "يجب توثيق بريد ولي الأمر قبل إنشاء حسابات أطفال أو الاطلاع على تقدمهم."));
      const link = el("a", "توثيق البريد من إعدادات الحساب"); link.href = "settings.html";
      main.append(link);
      return;
    }

    const status = el("p", "", "note"); status.setAttribute("role", "status");
    const actions = el("section", null, "account-panel");
    actions.append(el("h2", "إضافة طفل"));
    actions.append(el("p", "يمكنك إنشاء حساب طفل مرتبط بك مباشرة. احتفظ ببيانات الدخول ورمز الاستعادة في مكان آمن."));
    const createForm = el("form");
    createForm.innerHTML = `<label>اسم مستخدم الطفل
      <input name="username" minlength="3" maxlength="32" autocomplete="off" required></label>
      <label>الاسم الظاهر (اختياري)
      <input name="displayName" maxlength="60"></label>
      <label>كلمة مرور الطفل (8 أحرف على الأقل)
      <input type="password" name="password" minlength="8" autocomplete="new-password" required></label>
      <button type="submit">إنشاء حساب وربطه</button>`;
    createForm.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/guardian/children", { method: "POST",
          body: JSON.stringify({ username: createForm.username.value,
            displayName: createForm.displayName.value, password: createForm.password.value }) });
        const result = el("p", `تم إنشاء ${data.child.username}. رمز الاستعادة: ${data.recoveryCode}. احفظه الآن؛ لن يظهر مرة أخرى.`, "note");
        result.setAttribute("role", "status");
        actions.append(result);
        createForm.reset();
        await refreshChildren();
      } catch (err) { status.textContent = err.message; }
    });

    const inviteBox = el("section", null, "account-panel");
    inviteBox.append(el("h2", "ربط حساب طفل موجود"));
    inviteBox.append(el("p", "أنشئ رمزًا مؤقتًا، ثم أدخله من حساب الطفل في صفحة إعدادات الحساب. لا يُفعّل الربط إلا بعد قبول الرمز من حساب الطفل."));
    const codeButton = el("button", "إنشاء رمز ربط");
    codeButton.type = "button";
    const codeOutput = el("p", "", "note");
    codeButton.addEventListener("click", async () => {
      codeButton.disabled = true;
      try {
        const data = await api("/api/guardian/link-code", { method: "POST", body: "{}" });
        codeOutput.textContent = `رمز الربط: ${data.code} — صالح حتى ${new Date(data.expiresAt).toLocaleTimeString("ar-EG")}. يستخدم مرة واحدة.`;
      } catch (err) { codeOutput.textContent = err.message; }
      finally { codeButton.disabled = false; }
    });
    inviteBox.append(codeButton, codeOutput);
    actions.append(createForm);
    main.append(actions, inviteBox, el("h2", "الأبناء المرتبطون"), status);
    const childrenRoot = el("div", null, "guardian-children");
    main.append(childrenRoot);

    async function refreshChildren() {
      childrenRoot.replaceChildren();
      try {
        const data = await api("/api/guardian/children");
        if (!data.children?.length) {
          childrenRoot.append(el("p", "لا توجد حسابات أطفال مرتبطة حتى الآن."));
          return;
        }
        for (const child of data.children) {
          const card = el("section", null, "account-panel guardian-child");
          const name = child.displayName || child.username;
          card.append(el("h3", name));
          card.append(el("p", `اسم المستخدم: ${child.username}`));
          card.append(el("p", `دروس بدأت: ${fmt(child.startedLessons || 0)} · دروس اجتازها: ${fmt(child.passedLessons || 0)} · المحاولات: ${fmt(child.attemptsCount || 0)}`));
          if (child.lastActivity) card.append(el("p", `آخر نشاط: ${new Date(child.lastActivity.replace(" ","T")+"Z").toLocaleString("ar-EG")}`));
          const detail = el("div", null, "guardian-detail");
          const detailButton = el("button", "عرض تفاصيل التقدم"); detailButton.type = "button";
          detailButton.addEventListener("click", async () => {
            detail.replaceChildren();
            try {
              const progress = await api("/api/guardian/child-progress?childId=" + encodeURIComponent(child.childId));
              const table = el("table");
              const header = el("tr");
              ["الوحدة","الحالة","أفضل درجة","آخر درجة","المحاولات"].forEach(v => header.append(el("th",v)));
              table.append(header);
              for (const item of progress.progress || []) {
                const tr = el("tr");
                [item.unit_id, item.passed ? "اجتاز" : "لم يجتز",
                 item.best_score == null ? "—" : fmt(item.best_score),
                 item.last_score == null ? "—" : fmt(item.last_score),
                 fmt(item.attempts_count || 0)].forEach(v => tr.append(el("td",String(v))));
                table.append(tr);
              }
              detail.append(table);
              detailButton.textContent = "تحديث تفاصيل التقدم";
            } catch (err) { detail.append(el("p",err.message)); }
          });
          const unlink = el("button", "إلغاء الربط"); unlink.type = "button";
          unlink.addEventListener("click", async () => {
            if (!window.confirm("إلغاء ربط هذا الطفل؟ لن يُحذف حسابه أو تقدمه.")) return;
            try {
              await api("/api/guardian/unlink", { method: "POST",
                body: JSON.stringify({ childId: child.childId }) });
              await refreshChildren();
            } catch (err) { status.textContent = err.message; }
          });
          card.append(detailButton, unlink, detail);
          childrenRoot.append(card);
        }
      } catch (err) { status.textContent = err.message; }
    }
    await refreshChildren();
  }

  function safeNext(raw) {
    if (!raw || typeof raw !== "string") return "academy.html";
    const s = raw.trim();
    if (!s || s.startsWith("//") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) return "academy.html";
    try {
      const u = new URL(s, location.origin);
      if (u.origin !== location.origin) return "academy.html";
      return u.pathname + u.search + u.hash;
    } catch { return "academy.html"; }
  }

  function renderAuth(main) {
    const params = new URLSearchParams(location.search);
    const next = safeNext(params.get("next"));
    if (params.get("reason") === "locked")
      main.prepend(el("p", "هذا الدرس مغلق حتى تجتاز الدرس السابق بنسبة ٦٠٪ (٣ من ٥ أسئلة). " +
                           "سجّل الدخول لمتابعة تقدّمك، أو اقرأ المقال المرجعي الموازي دون حساب.", "note"));
    const msg = el("p", "", "note"); msg.setAttribute("role", "status");

    const login = el("form");
    login.innerHTML = `<h2>تسجيل الدخول</h2>
      <label>اسم المستخدم <input name="username" autocomplete="username" required></label>
      <label>كلمة المرور <input type="password" name="password" autocomplete="current-password" required></label>
      <button type="submit">دخول</button>`;
    login.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        await api("/api/auth/login", { method: "POST", body: JSON.stringify(
          { username: login.username.value, password: login.password.value,
            turnstileToken: (window.khTurnstileTokenFor ? window.khTurnstileTokenFor(login) : "") }) });
        await importLocal();
        location.href = next;
      } catch (err) { msg.textContent = err.message; }
    });

    const register = el("form");
    register.innerHTML = `<h2>إنشاء حساب (اختياري)</h2>
      <p class="note"><strong>تنبيه مهم قبل التسجيل:</strong> البريد الإلكتروني <strong>مطلوب</strong> لإنشاء الحساب واستعادة كلمة المرور، وسيُعرض لك فور إنشاء الحساب <strong>«رمز استعادة» لمرة واحدة فقط</strong> — احفظه في مكان آمن.</p>
      <label>اسم المستخدم <input name="username" autocomplete="username" required></label>
      <label>البريد الإلكتروني <input type="email" name="email" autocomplete="email" inputmode="email" dir="ltr" required></label>
      <label>كلمة المرور (٨ أحرف على الأقل)
        <input type="password" name="password" autocomplete="new-password" minlength="8" required></label>
      <label><input type="checkbox" name="isChild"> حساب طفل (ينشئه ولي الأمر — يُخفي الدرجات علنًا ولا يجمع أي بيانات تواصل ويمكن ربطه بلوحة ولي الأمر)</label>
      <button type="submit">إنشاء الحساب</button>`;
    register.addEventListener("submit", async e => {
      e.preventDefault();
      const em = (register.email.value || "").trim();
      if (!em) { msg.textContent = "يرجى إدخال البريد الإلكتروني، فهو مطلوب لإنشاء الحساب واستعادة كلمة المرور."; register.email.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = "يرجى إدخال بريد إلكتروني صحيح مثل name@example.com."; register.email.focus(); return; }
      try {
        const data = await api("/api/auth/register", { method: "POST", body: JSON.stringify(
          { username: register.username.value, password: register.password.value, email: em,
            isChild: register.isChild.checked,
            turnstileToken: (window.khTurnstileTokenFor ? window.khTurnstileTokenFor(register) : "") }) });
        await importLocal();
        msg.textContent = `أُنشئ الحساب. رمز الاستعادة (احفظه في مكان آمن، لن يظهر مرة أخرى): ${data.recoveryCode}`;
        const go = el("a", "المتابعة إلى الأكاديمية"); go.href = next;
        main.append(go);
      } catch (err) { msg.textContent = err.message; }
    });

    const recover = el("form");
    recover.innerHTML = `<h2>نسيت كلمة المرور؟</h2>
      <label>اسم المستخدم <input name="username" autocomplete="username" required></label>
      <label>رمز الاستعادة <input name="code" required></label>
      <label>كلمة مرور جديدة
        <input type="password" name="password" autocomplete="new-password" minlength="8" required></label>
      <button type="submit">استعادة الحساب</button>`;
    recover.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/auth/recover", { method: "POST", body: JSON.stringify(
          { username: recover.username.value, recoveryCode: recover.code.value,
            newPassword: recover.password.value }) });
        msg.textContent = `تمت الاستعادة. رمز الاستعادة الجديد (احفظه): ${data.recoveryCode} — سجّل الدخول الآن.`;
      } catch (err) { msg.textContent = err.message; }
    });

    const emailRecoverRequest = el("form");
    emailRecoverRequest.innerHTML = `<h2>استعادة الحساب بالبريد الموثّق</h2>
      <p>أدخل اسم المستخدم أو البريد الذي سبق توثيقه في إعدادات الحساب. سيُرسل رمز مؤقت إلى البريد الموثّق.</p>
      <label>اسم المستخدم أو البريد الإلكتروني
        <input name="identifier" autocomplete="username" required></label>
      <button type="submit">إرسال رمز الاستعادة</button>`;
    emailRecoverRequest.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/auth/recovery/request", { method: "POST",
          body: JSON.stringify({ identifier: emailRecoverRequest.identifier.value }) });
        msg.textContent = data.message || "إذا كان للحساب بريد موثّق فسيصلك رمز استعادة.";
      } catch (err) { msg.textContent = err.message; }
    });

    const emailRecoverComplete = el("form");
    emailRecoverComplete.innerHTML = `<h3>إكمال الاستعادة بالبريد</h3>
      <label>اسم المستخدم أو البريد الإلكتروني
        <input name="identifier" autocomplete="username" required></label>
      <label>رمز الاستعادة المرسل إلى البريد
        <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <label>كلمة مرور جديدة
        <input type="password" name="password" autocomplete="new-password" minlength="8" required></label>
      <button type="submit">تغيير كلمة المرور</button>`;
    emailRecoverComplete.addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/auth/recovery/complete", { method: "POST",
          body: JSON.stringify({ identifier: emailRecoverComplete.identifier.value,
            code: emailRecoverComplete.code.value, newPassword: emailRecoverComplete.password.value }) });
        msg.textContent = `تمت الاستعادة. رمز الاستعادة الاحتياطي الجديد: ${data.recoveryCode}. احفظه الآن ثم سجّل الدخول.`;
      } catch (err) { msg.textContent = err.message; }
    });

    main.append(login, register, recover, emailRecoverRequest, emailRecoverComplete, msg);
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const main = document.querySelector("[data-account-page]");
    if (!main) return;
    const page = main.dataset.accountPage;
    if (page === "auth" || page === "login") return renderAuth(main);
    let user = null;
    try { ({ user } = await api("/api/auth/me")); } catch { /* offline/static preview */ }
    const render = { progress: renderProgress, attempts: renderAttempts,
                     favourites: renderFavourites, settings: renderSettings,
                     guardian: renderGuardian }[page];
    if (render) render(main, user).catch(err =>
      main.append(el("p", err.message, "note")));
  });

  // Used by academy.js: submit an attempt for server grading + sync.
  // Returns server result, or null for guests / offline / unseeded keys
  // (local grading already shown; nothing is lost).
  window.KhutaSync = {
    async submitAttempt(unitId, bank, answers, idempotencyKey) {
      try {
        return await api("/api/attempts", { method: "POST",
          body: JSON.stringify({ unitId, bank, answers, idempotencyKey }) });
      } catch { return null; }
    },
  };
})();
