# تسجيل ودخول alakhuta.top — Cloudflare Pages Functions + D1

الواجهة (`account.js` و`login-fix.js`) بتنادي المسارات دي بنفس الـorigin:

| المسار | الطريقة | الـbody | الرد |
|---|---|---|---|
| /api/auth/register | POST | {username, password, email?, isChild} | 201 {ok, user, recoveryCode} |
| /api/auth/login | POST | {username, password} | 200 {ok, user} + cookie |
| /api/auth/me | GET | — | 200 {user} أو 401 {user:null} |
| /api/auth/logout | POST | {} | 200 {ok:true} + مسح الكوكي |
| /api/auth/logout-all | POST | {} | 200 {ok:true} + مسح كل الجلسات |

- `user` = {id, username, displayName, isChild, email}.
- الأخطاء كلها `{message: "..."}` — نفس اللي `api()` في الواجهة بيقراه.
- كلمة المرور: PBKDF2-SHA256، ٢١٠٠٠٠ دورة، salt عشوائي ١٦ بايت، مخزّنة `pbkdf2$iter$salt$hash`.
- الجلسة: توكن عشوائي ٣٢ بايت في كوكي `kh_session` (HttpOnly, Secure, SameSite=Lax, ٣٠ يوم)؛ المخزّن في D1 هو SHA-256 للتوكن فقط.
- رمز الاستعادة: ٩ بايت عشوائي، بيتخزن كـSHA-256، وبيترجع مرة واحدة وقت التسجيل (الواجهة بتعرضه في `recoveryBox`).

## خطوات النشر (محتاجة صلاحية الناشر)
1. `wrangler d1 create alakhuta` ثم حط الـ`database_id` في إعدادات المشروع.
2. `wrangler d1 execute alakhuta --file=./schema.sql --remote` (الملف في جذر الريبو).
3. اربط الـbinding باسم **DB** للمشروع (Pages: Settings → Functions → D1 bindings، أو في `wrangler.toml`).
4. انشر الـfunctions مع الموقع. المجلد `functions/` لازم يبقى في جذر الريبو اللي بيتنشر منه.
5. purge لـjsDelivr/الكاش بعد النشر.

من غير خطوة ٣ (binding) كل مسار بيرجع 503 برسالة واضحة، مش 500.
