# بناء ملفات الـCSS

الموقع بيحمّل ملف ستايل واحد لكل صفحة. الملفات دي **مبنية** (مدمجة) ومش بتتعدّل بإيدك:

| الملف المنشور | المصادر (في `css-src/`) | الصفحات اللي بتحمّله |
|---|---|---|
| `bundle-9ab633f0.css` | fonts.css + style.css + academy.css + merged.css + enhance.css + site3.css + modern.css + v8/legacy.css + hadith-page.css | كل الصفحات الأساسية + صفحات الحديث |
| `bundle-v8-3e23cbf0.css` | css-src/v8/style.css + css-src/v8/legacy.css | صفحات `ahadith-*` و`reading/*` و`how-he-treated-them` (التصميم القديم v8) |
| `kh-system.css` | — | ٧ صفحات (منها `day-life` و`ghazawat`) |
| `kh-type-legacy.css` | — | ٣ صفحات (`index`, `academy`, `ghazawat`) |

## طريقة التعديل

1. عدّل الملف المصدر جوه `css-src/`.
2. أعد بناء الحزمة بالترتيب نفسه (الترتيب مهم، خاصة `v8/legacy.css` و`hadith-page.css` في الآخر):
   ```bash
   cat css-src/fonts.css css-src/style.css css-src/academy.css css-src/merged.css \
       css-src/enhance.css css-src/site3.css css-src/modern.css css-src/v8/legacy.css \
       css-src/hadith-page.css > bundle-<hash>.css
   ```
   و`hash` = أول ٨ حروف من `sha256` للمحتوى (زي أسماء الحزم القديمة).
3. غيّر اسم الملف في كل صفحات HTML (`/bundle-<hash>.css?v=1`) وفي `sw.js` (`PRECACHE_URLS`)، وزوّد `CACHE_KEY` في `sw.js` برقم.
4. الملفات القديمة اللي اتشالت: `bundle-19c3bfc9` و`bundle-54df779c` و`bundle-eaee60e4` — كلها كانت نسخ أقدم من نفس التصميم، وكلها بقت غير مستخدمة.

> ملاحظة: صفحات `v8` ليها تصميم مختلف (خط IBM Plex بدل Amiri)، وعشان كده ليها حزمة لوحدها. توحيد التصميمين قرار تصميمي، مش مجرد تنظيف ملفات.
