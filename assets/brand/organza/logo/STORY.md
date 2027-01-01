# Organza: the mark

Couture is the primary mark, built on Atelier's O and wordmark. Every number on this page is measured from the final path data. The earlier Atelier build is retired, unchanged.

## Meaning

Organza is the sheer, crisp silk that couture houses use for veils, linings and the thin layer over a gown. The
product is Organza, a system for people who sell clothes, fabric, jewellery and uniforms. The mark is that cloth, cut
to the shape of the label every one of those shops sews, swings or sticks onto what it sells.

- **The cloth.** A tab of burgundy shot organza: a darker warp under a lighter weft, so the colour shifts as it folds.
  Two bands catch the light, one fold falls into shadow, and a rose veil lies over the lower third. It is the product's
  promise in one picture: the software knows the material.
- **The tab.** A rounded square with the proportions of a woven garment label. It says "this is made, and someone
  stands behind it".
- **The O.** A Didone capital, hairline-thin at the top and bottom and heavy in the stems. Fashion has used Didone to
  say "atelier" for two centuries. It is also the shape of a ring, a button and a bobbin.
- **Burgundy, ink, ivory, white.** Burgundy `#6B1E33` is the merchandising colour and the cloth; the product page
  stays white and its primary action stays black. Champagne `#CBA977` is foil on print only, never text or a button.

The family's craftsman personality holds: the mark does not shout "luxury". It shows the material.

## Construction

- **Grid.** The tab is 64 units on an 8 × 8 grid, corner radius one unit (8), a ratio of 0.125 (`radius.tab`).
- **The cloth.** A diagonal ground `#4A1322 → #6B1E33 → #4A1322`. Band A (`#82304A`, 75 %), the fold (`#4A1322`,
  55 %) and band B (`#82304A`, 60 %) run past the tab and are clipped by it; a drape filter softens them. The rose veil
  (`#E8B4BC`, 16 %) sits above the O. A 0.6-unit warp and weft give the weave. The cloth is the master: lockups and
  small sizes use the flat burgundy tab cut from the same tab and O.
- **The O in the tab.** 35.4 × 39.02 units (width to height 0.907), 0.61 of the tab's height, centred at (32, 32).
  Stems 10.29 and 10.26, hairlines 0.94: stem to hairline 10.95 : 1, stress vertical (−0.04°). Ivory `#F7F2EA`.
- **The wordmark.** `ORGANZA` in Bodoni Moda 600, tracked 0.14 em. Its O has stems 15.05 and hairlines 1.8 (8.36 : 1).
  Its height with overshoot, 77 units at size 100, is the lockup unit **C**.
- **Horizontal lockup (primary).** Flat tab at 1.291 C, centred on the ascent; gap 0.447 C.
- **Stacked lockup.** The same tab and gap, the tab centred over the name.
- **Arabic.** أورجانزا in El Messiri 600, 1.419 × the English cap height. The tab sits on the right, where an Arabic
  line begins.
- **Clear space.** 0.5 C around a lockup or wordmark (38.5 units at size 100); 2 T around the symbol, T = one eighth of
  the tab.
- **Minimum sizes.** Horizontal 257 × 40 px / 51.5 mm; stacked 217 × 84 px / 43.5 mm; fabric symbol 35 px (below it
  the weave turns to noise, so the flat tab takes over); flat symbol 7 mm; 16 px cut for favicons. Rule: the thinnest
  hairline is at least 0.5 px on screen and 0.1 mm in print.

## Anatomy

| Part | File | Note |
| --- | --- | --- |
| Symbol, the cloth (master) | `svg/organza-symbol-fabric.svg` | APPROVED; byte for byte the Couture master |
| Symbol, flat | `svg/organza-symbol-{light,dark}.svg` | burgundy tab, ivory O; rose tab, burgundy O on dark |
| Primary horizontal | `svg/organza-horizontal-{en,ar}-*.svg` | flat tab and name |
| Stacked | `svg/organza-stacked-{en,ar}-*.svg` | same proportions as the horizontal |
| Wordmarks | `svg/organza-wordmark-{en,ar}-*.svg` | separate masters: a rename swaps only these and the letter in the tab |
| Mono and print fallback | `svg/*-mono-{black,white}.svg`, `svg/organza-symbol-{ink,ivory}.mono.svg` | Atelier's flat ink tab; one colour, the O knocked out |
| 16 px cut and favicon | `svg/organza-symbol-16-*.svg`, `favicon.svg` | flat tab; the favicon reverses in dark mode |
| Brand-kit symbol | `symbol.svg` | square, one colour, `currentColor` |
| App icons | `app-icon/` | see `app-icon/README.md` |

Versions: **light** (ink name, burgundy tab, ivory O), **dark** (ivory name, rose tab, burgundy O), **mono black**,
**mono white**. Champagne never fills a tab on screen.

## Evolution

1. **Brief** (until 2026-10-26). The kit used shared tokens, with no mark of its own.
2. **Names.** "Fashion" was a working name (MUS-7), never a brand. **Muslin** was retired because it sounds like
   "Muslim" (MUS-18a). **Organza / أورجانزا** was picked in naming round 4.
3. **Three directions**: A Atelier (Didone capitals, the label tab), B Sheer layers, C Selvedge. The owner
   picked **A**. B and C stay as rejected records in `../versions/`.
4. **Atelier identity** (2026-10-27, run 1): ink on ivory, the ink O tab, champagne foil. Archived in
   `../versions/atelier-root/`.
5. **Couture** (2026-10-27. Imported from the Organza brand book as `versions/couture/`. The owner made it
   primary: the shot-organza tile became the APPROVED symbol and app icon, burgundy joined the core palette, headlines
   moved to Bodoni Moda Italic, and the liquid fabric drift became the logo motion. The O and the wordmark are
   Atelier's, unchanged; Atelier's ink tab lives on as the mono and print fallback.

---

# أورجانزا: العلامة

«كوتور». صار الاتجاه الأساسي في ٢٧ أكتوبر ٢٠٢٦، وهو مبني على حرف O والكلمة المعتمدَين من «الأتيليه». كل رقم هنا مصدره
`construction.json`، المحسوب آليًا من مسارات العلامة المعتمدة. لوحة البناء في `construction.svg`، ونسخة «الأتيليه»
محفوظة كما هي في `../versions/atelier-root/`.

## المعنى

الأورجانزا حرير شفاف متماسك، تستعمله دور الأزياء في الطرحة والبطانة والطبقة الرقيقة فوق الفستان. والمنتج هو نظام
أورجانزا لمن يبيع الملابس والأقمشة والمجوهرات والزي الموحد. والعلامة هي هذا القماش نفسه، مقصوصًا على شكل الملصق الذي
يخيطه كل محل من هذه المحلات أو يعلّقه أو يلصقه على بضاعته.

- **القماش.** لسان من أورجانزا عنابي «متقلّب اللون»: سَدى أغمق تحت لُحمة أفتح، فيتغيّر اللون كلما انثنى القماش. شريطان
  يلتقطان الضوء، وثنية تقع في الظل، وغلالة وردية فوق الثلث الأسفل. هذا وعد المنتج في صورة واحدة: النظام يعرف الخامة.
- **اللسان.** مربع بزوايا مستديرة بنسب الملصق المنسوج في الثوب. يقول: «هذا مصنوع بإتقان، ووراءه من يضمنه».
- **حرف O.** بخط «ديدون»: أفقيّاته رفيعة كالشعرة وجذوعه ثقيلة. بهذا الخط تكتب الموضة كلمة «أتيليه» منذ قرنين. وفي
  شكله خاتم وزر وبكرة خيط.
- **العنابي والحبر والعاجي والأبيض.** العنابي `#6B1E33` لون العرض والقماش، أما صفحة المنتج فتبقى بيضاء وزرّها الأساسي
  أسود. والشمبانيا `#CBA977` للطباعة الذهبية فقط، لا لنص ولا لزر.

وتبقى شخصية العائلة كما هي: صانع متقن هادئ. العلامة لا تصرخ «فخامة»، بل تُري الخامة.

## البناء

- **الشبكة.** اللسان ٦٤ وحدة على شبكة ٨ × ٨، ونصف قطر زاويته وحدة واحدة (٨)، أي ٠٫١٢٥ من ضلعه (`radius.tab`).
- **القماش.** أرضية قُطرية `#4A1322 ← #6B1E33 ← #4A1322`. الشريط الأول (`#82304A`، ٧٥٪) والثنية (`#4A1322`، ٥٥٪)
  والشريط الثاني (`#82304A`، ٦٠٪) تمتد خارج اللسان ويقصّها حدّه، ومرشّح «الانسدال» يليّنها. الغلالة الوردية (`#E8B4BC`،
  ١٦٪) فوق الحرف. سَدى ولُحمة بخطوة ٠٫٦ وحدة يصنعان النسيج. القماش هو الأصل، أما التوقيعات والمقاسات الصغيرة فتستعمل
  اللسان العنابي المسطّح المقصوص من اللسان والحرف نفسيهما.
- **حرف O داخل اللسان.** ٣٥٫٤ × ٣٩٫٠٢ وحدة (العرض إلى الارتفاع ٠٫٩٠٧)، ارتفاعه ٠٫٦١ من اللسان، ومركزه (٣٢، ٣٢).
  الجذعان ١٠٫٢٩ و١٠٫٢٦، والخطان الرفيعان ٠٫٩٤: نسبة ١٠٫٩٥ : ١، والمحور عمودي (−٠٫٠٤°). اللون عاجي `#F7F2EA`.
- **الكلمة.** `ORGANZA` بخط «بودوني مودا» ٦٠٠ ومسافة ٠٫١٤ em. ارتفاعها مع التجاوز ٧٧ وحدة عند المقاس ١٠٠، وهو وحدة
  التوقيع **C**.
- **التوقيع الأفقي (الأساسي).** اللسان المسطّح بارتفاع ١٫٢٩١ C، والفراغ ٠٫٤٤٧ C.
- **التوقيع العمودي.** اللسان نفسه والفراغ نفسه، واللسان في الوسط فوق الاسم.
- **العربية.** «أورجانزا» بخط «المسيري» ٦٠٠، بارتفاع ١٫٤١٩ من ارتفاع الحرف الإنجليزي الكبير. اللسان على اليمين حيث
  يبدأ السطر العربي.
- **المساحة الخالية.** ٠٫٥ C حول التوقيع أو الكلمة، و٢ T حول الرمز، وT ثُمن اللسان.
- **أصغر مقاس.** الأفقي ٢٥٧ × ٤٠ بكسل / ٥١٫٥ مم، والعمودي ٢١٧ × ٨٤ بكسل / ٤٣٫٥ مم، ورمز القماش ٣٥ بكسل (تحته يصير
  النسيج تشويشًا فيحلّ محلّه اللسان المسطّح)، والرمز المسطّح ٧ مم، ونسخة ١٦ بكسل للأيقونة المفضّلة. القاعدة: أرفع خط لا
  يقل عن ٠٫٥ بكسل على الشاشة و٠٫١ مم في الطباعة.

## التشريح

| الجزء | الملف | ملاحظة |
| --- | --- | --- |
| الرمز، القماش (الأصل) | `svg/organza-symbol-fabric.svg` | مطابق بايتًا ببايت لأصل «كوتور» |
| الرمز المسطّح | `svg/organza-symbol-{light,dark}.svg` | لسان عنابي وحرف <bdi>O</bdi> عاجي؛ وعلى الداكن لسان وردي وحرف <bdi>O</bdi> عنابي |
| الصيغة الأفقية (الأساسية) | `svg/organza-horizontal-{en,ar}-*.svg` | اللسان المسطّح والاسم |
| الصيغة العمودية | `svg/organza-stacked-{en,ar}-*.svg` | بنسب الصيغة الأفقية نفسها |
| الشعارات النصية | `svg/organza-wordmark-{en,ar}-*.svg` | ملفات أصلية منفصلة: إن تغيّر الاسم تغيّرت هي والحرف الذي في اللسان فقط |
| بلون واحد وبديل الطباعة | `svg/*-mono-{black,white}.svg`، `svg/organza-symbol-{ink,ivory}.mono.svg` | لسان «الأتيليه» الحبري المسطّح؛ بلون واحد، والحرف <bdi>O</bdi> مفرّغ |
| نسخة 16 بكسل وأيقونة الموقع | `svg/organza-symbol-16-*.svg`، `favicon.svg` | لسان مسطّح؛ وتنعكس أيقونة الموقع في الوضع الداكن |
| رمز حزمة العلامة | `symbol.svg` | مربّع بلون واحد هو `currentColor` |
| أيقونات التطبيق | `app-icon/` | |

الصيغ: **الفاتحة** (الاسم بالحبر، واللسان عنابي، والحرف عاجي)، و**الداكنة** (الاسم عاجي، واللسان وردي، والحرف عنابي)، و**الأسود بلون واحد**، و**الأبيض بلون واحد**. ولا تملأ الشمبانيا لسانًا على الشاشة أبدًا.

- **الرمز (الأصل):** `svg/organza-symbol-fabric.svg`، معتمد ومطابق حرفًا بحرف لأصل «كوتور».
- **الرمز المسطّح:** `svg/organza-symbol-{light,dark}.svg`.
- **صيغ الشعار:** الأفقية والعمودية بالإنجليزية والعربية.
- **الشعاران النصيان:** ملفّان منفصلان، فإن تغيّر الاسم يومًا تغيّر الشعار النصي والحرف الذي في اللسان فقط.
- **بلون واحد وللطباعة:** لسان «الأتيليه» الحبري بلون واحد والحرف مفرّغ منه.
- **نسخة 16 بكسل وأيقونة الموقع** و`symbol.svg` بلون `currentColor` لحزمة العلامة.
- **أيقونات التطبيق:** في `app-icon/`.

## التطوّر

١. **الموجز** (حتى ٢٦ أكتوبر ٢٠٢٦): رموز مشتركة بلا علامة خاصة.
٢. **الأسماء:** «Fashion» اسم عمل لا علامة. «موسلين» استُبعد لقربه في السمع من «مسلم». ثم اختير **أورجانزا** في الجولة
   الرابعة.
٣. **ثلاثة اتجاهات** (٢٦ أكتوبر): «الأتيليه» و«الطبقات الشفافة» و«الحاشية». اختار المالك «الأتيليه»، وبقي الآخران سجلًا.
٤. **هوية «الأتيليه»** (٢٧ أكتوبر، الدورة الأولى): حبر على عاجي ولسان حبري وذهب شمبانيا. محفوظة في `versions/atelier-root/`.
٥. **«كوتور»** (٢٧ أكتوبر): جعله المالك الأساس. صار لسان الأورجانزا المتقلّب الرمز وأيقونة التطبيق، ودخل العنابي اللوحة
   الأساسية، وصارت العناوين بخط «بودوني مودا» المائل، وصار انسياب القماش حركة العلامة. الحرف والكلمة من «الأتيليه» دون
   تغيير، ولسانه الحبري باقٍ للطباعة والنسخة الأحادية.
