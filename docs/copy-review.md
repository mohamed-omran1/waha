# Waitlist copy review

_Phase 0 · T7–T8 · last updated 2026-12-19_

The Arabic copy in `messages/ar.json` is a complete **draft** for launch parity
and is marked as pending human review. The landing page root carries
`data-copy-status="pending-review"` in `ar`, driven by
`PENDING_REVIEW_LOCALES` in `src/i18n/copy-status.ts`, until the founder
records review below.

Do not remove the marker or ship the Arabic launch before a fluent human
reviewer confirms the strings in context. The English strings are also open
to founder copy edits, but do not carry the pending-review marker.

## Launch wait — founder-owned items

- Human review of all Arabic UI strings, including the draft list below.
- Legal text for privacy and terms (currently non-published stubs with
  `data-legal-status="stub"`).
- Resend verified sender/domain (`RESEND_FROM_EMAIL`) and API key
  (`RESEND_API_KEY`).
- Production `NEXT_PUBLIC_SITE_URL`.

## Draft Arabic copy pending review

### Landing

| Key | Draft |
| --- | --- |
| `landing.meta.title` | واحة — ملاذ هادئ للتركيز |
| `landing.meta.description` | ملاذ هادئ للتركيز يكافئك على حضورك، ولا يعاقبك على الانقطاع. |
| `landing.meta.ogAlt` | واحة — ملاذ هادئ للتركيز |
| `landing.skipToContent` | تخطَّ إلى المحتوى |
| `landing.header.navLabel` | التنقل الرئيسي |
| `landing.brand` | واحة |
| `landing.hero.eyebrow` | ملاذ هادئ للتركيز |
| `landing.hero.title` | احضر لتركيزك، وازرع سكينة تدوم. |
| `landing.hero.tagline` | ينمو ملاذ تركيزك مع كل جلسة، ويمكنك التوقف في أي وقت دون أن يضيع ما زرعته. |
| `landing.hero.primaryCta` | انضم إلى قائمة الانتظار |
| `landing.hero.secondaryCta` | استكشف الهدوء |
| `landing.hero.note` | البداية مجانية. رسالة تأكيد واحدة بلا إزعاج. |
| `landing.pillars.label` | وعد واحة |
| `landing.pillars.mercy.title` | رحمة دائمًا |
| `landing.pillars.mercy.body` | رموز التوقف مجانية للجميع. لا يموت ما تزرعه أبدًا، والحصاد المبكر يمنحك بذورًا ونقاطًا جزئية. |
| `landing.pillars.privacy.title` | الخصوصية افتراضيًا |
| `landing.pillars.privacy.body` | عالمك ملكك. لا إعلانات، ولا بيع بيانات، ولا إشراف إداري على جلساتك. |
| `landing.pillars.social.title` | رفقة بلا إلزام |
| `landing.pillars.social.body` | رافق الآخرين في التركيز متى شئت. لا كاميرا إلزامية، ولا حجوزات إلزامية، ولا لوم على الانصراف. |
| `landing.demo.eyebrow` | تجربة مباشرة |
| `landing.demo.title` | زاوية هادئة لتجربة واحة |
| `landing.demo.body` | ازرع بذرة وشاهد جلسة تركيز مدتها عشرون ثانية. بلا تسجيل، وبلا بريد إلكتروني. |
| `landing.demo.start` | ازرع بذرة |
| `landing.demo.startHint` | تستغرق عشرين ثانية. |
| `landing.demo.progressLabel` | تقدّم الجلسة |
| `landing.demo.stages.planted` | بذرتك تستقر في الرمل. |
| `landing.demo.stages.sprout` | أول ورقة تتفتح نحو الضوء. |
| `landing.demo.stages.grown` | نخلتك تتخذ شكلها. |
| `landing.demo.complete.title` | لقد نمت. |
| `landing.demo.complete.body` | تلك جلسة واحدة. في واحة، كل جلسة تحضرها تضيف إلى عالم يبقى لك، ولا يضيع ما زرعته أبدًا. |
| `landing.demo.complete.cta` | انضم إلى قائمة الانتظار |
| `landing.demo.replay` | ازرع بذرة أخرى |
| `landing.footer.navLabel` | تذييل الصفحة |
| `landing.footer.tagline` | ملاذ هادئ للتركيز ينمو معك. |
| `landing.footer.privacy` | الخصوصية |
| `landing.footer.terms` | الشروط |

### Waitlist

| Key | Draft |
| --- | --- |
| `waitlist.eyebrow` | قائمة الانتظار |
| `waitlist.title` | كن أول من يدخل الواحة |
| `waitlist.description` | اترك بريدك الإلكتروني لترسل إليك رسالة تأكيد واحدة وأخبار الإطلاق بين حين وآخر. يمكنك إلغاء الاشتراك متى شئت. |
| `waitlist.form.ariaLabel` | الانضمام إلى قائمة الانتظار |
| `waitlist.form.emailLabel` | البريد الإلكتروني |
| `waitlist.form.emailHint` | نستخدم هذا العنوان لقائمة الانتظار فقط. |
| `waitlist.form.emailPlaceholder` | بريدك@مثال.كوم |
| `waitlist.form.consentLabel` | أوافق على استلام تحديثات قائمة الانتظار عبر البريد الإلكتروني. |
| `waitlist.form.honeypot` | اترك هذا الحقل فارغًا |
| `waitlist.form.submit` | انضم إلى قائمة الانتظار |
| `waitlist.form.submitting` | جارٍ الانضمام… |
| `waitlist.privacyNote` | لا نبيع عنوانك ولا نشاركه. |
| `waitlist.success` | شكرًا لك. إذا كان هذا العنوان مؤهلًا للانضمام، فرسالة التأكيد في طريقها إليك. |
| `waitlist.errors.invalid_email` | يرجى إدخال بريد إلكتروني صالح. |
| `waitlist.errors.consent_required` | يرجى الموافقة على استلام تحديثات قائمة الانتظار. |
| `waitlist.errors.rate_limited` | كانت تلك محاولات كثيرة. يرجى الانتظار قليلًا ثم المحاولة مرة أخرى. |
| `waitlist.errors.generic` | تعذّر إرسال طلبك الآن. يرجى المحاولة بعد قليل. |

### Confirmation, legal, email

| Key | Draft |
| --- | --- |
| `confirm.meta.title` | أكّد مكانك في قائمة انتظار واحة |
| `confirm.meta.description` | أكّد بريدك الإلكتروني للانضمام إلى قائمة انتظار واحة. |
| `confirm.eyebrow` | قائمة الانتظار |
| `confirm.title` | نقرة واحدة للتأكيد |
| `confirm.loading` | جارٍ التحقق من رابط التأكيد… |
| `confirm.valid` | اضغط أدناه لتأكيد هذا البريد الإلكتروني وحفظ مكانك. |
| `confirm.button` | أكّد مكاني |
| `confirm.confirming` | جارٍ التأكيد… |
| `confirm.confirmed` | تم تأكيد مكانك. سنراسلك عندما يكون لدينا خبر حقيقي نشاركه. |
| `confirm.expired` | انتهت صلاحية رابط التأكيد. يمكنك طلب رابط جديد من الصفحة الرئيسية. |
| `confirm.invalid` | رابط التأكيد غير موجود أو مستخدم بالفعل أو غير صالح. عُد إلى الصفحة الرئيسية للانضمام مجددًا. |
| `confirm.error` | تعذّر التأكيد الآن. يرجى المحاولة بعد قليل. |
| `confirm.backHome` | العودة إلى الرئيسية |
| `legal.backHome` | العودة إلى الرئيسية |
| `legal.privacy.metaTitle` | إشعار الخصوصية — واحة |
| `legal.privacy.title` | إشعار الخصوصية |
| `legal.privacy.notPublished` | إشعار الخصوصية لم يُنشر بعد. يرجى العودة قبل الإطلاق. |
| `legal.terms.metaTitle` | شروط الاستخدام — واحة |
| `legal.terms.title` | شروط الاستخدام |
| `legal.terms.notPublished` | شروط الاستخدام لم تُنشر بعد. يرجى العودة قبل الإطلاق. |
| `waitlistEmail.subject` | أكّد مكانك في قائمة انتظار واحة |
| `waitlistEmail.heading` | أكّد بريدك للانضمام إلى قائمة انتظار واحة |
| `waitlistEmail.body` | اضغط على الزر أدناه لتأكيد هذا البريد الإلكتروني والانضمام إلى قائمة انتظار واحة. |
| `waitlistEmail.button` | أكّد مكاني |
| `waitlistEmail.fallback` | إذا لم يعمل الزر، فانسخ هذا الرابط إلى متصفحك: |
| `waitlistEmail.ignore` | إذا لم تطلب هذا، يمكنك تجاهل هذه الرسالة. |
