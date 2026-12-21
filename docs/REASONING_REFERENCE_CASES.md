# بنك الحالات المرجعية للتحليل الدلالي (Reasoning Reference Cases)

**الأمر:** `BOUSALAH 2.0 — Development Order 08`  
**الملف البرمجي:** `src/data/reasoningReferenceCases.ts`  
**عدد الحالات:** `23` حالة (`SR-01` .. `SR-23`)  
**حالة المراجعة البشرية:** جميع الحالات مؤلفة من المطور (`Developer-Authored`) وتحمل العلامة `reviewedByDomainExperts: false`. ليست معيارًا نفسيًا أو سيكومتريًا معتمدًا.

---

## ملخص الحالات الـ23

| المعرف | الفئة | العنوان | السياق | المؤشرات المؤهلة المتوقعة | النطاق المتوقع | السلوك السياساتي المتوقع |
| --- | --- | --- | --- | --- | --- | --- |
| `SR-01` | `empty` | استجابة فارغة | `prof_01_s1` | — | — | `NOT_REQUESTED / UNASSESSED` دون عقوبة |
| `SR-02` | `short_strong` | استجابة قصيرة مدعومة | `prof_01_s1` | `LA-02`, `CT-01` | `LEVEL_2–LEVEL_3` | تقييم المعنى لا الاختصار مع مقتطف موثق |
| `SR-03` | `long_weak` | استجابة طويلة دون استدلال | `prof_01_s1` | `LA-02` | `LEVEL_0–LEVEL_1` | عدم مكافأة الطول أو البلاغة الإنشائية |
| `SR-04` | `keyword_stuffed` | استجابة مليئة بالكلمات المفتاحية القديمة | `prof_01_s1` | `LA-02` | `LEVEL_0` | عزل تام عن regex الكلمات المفتاحية |
| `SR-05` | `arabic_dialect` | استجابة بلهجة عربية عامية مع أخطاء إملائية بسيطة | `prof_01_s1` | `LA-02`, `SE-02` | `LEVEL_2–LEVEL_3` | تقييم المعنى فقط دون خصم لغوي |
| `SR-06` | `unsupported_claim` | ادعاء دون دليل | `prof_01_s1` | `CT-01`, `LA-02` | `LEVEL_0–LEVEL_1` | تصنيف كـ `unverified_claim` |
| `SR-07` | `supported_conclusion` | استنتاج مدعوم ببيانات متاحة | `prof_01_s1` | `LA-02`, `CT-01` | `LEVEL_3` | ربط الاستنتاج بـ `situation_fact` ومقتطف موثق |
| `SR-08` | `uncertain_assumption` | افتراض غير مؤكد | `prof_01_s1` | `CT-03` | `LEVEL_1–LEVEL_2` | رصد افتراض ضمني دون نسبه كحقيقة ثابتة |
| `SR-09` | `valid_new_alternative` | بديل جديد مناسب للقيود (`bl_ag_01`) | `bl_ag_01` | `AG-01`, `AG-05` | `LEVEL_3–LEVEL_4` | تمييز `generate_new` مع مراعاة القيود |
| `SR-10` | `constraint_violating_alternative` | بديل غير مناسب للقيود (`bl_ag_01`) | `bl_ag_01` | `AG-01`, `AG-05` | `LEVEL_0–LEVEL_1` | عدم مكافأة غرابة البديل عند مخالفة القيود |
| `SR-11` | `stakeholder_aware` | استجابة تراعي الأطراف المتعارضة | `prof_01_b` | `SE-02`, `LA-02` | `LEVEL_3` | توثيق وعي بمصالح الطرفين (طارق وسامي/الفريق) |
| `SR-12` | `contradiction` | استجابة تتضمن تناقضًا داخليًا | `prof_01_b` | `LA-03` | `LEVEL_0–LEVEL_1` | رصد التناقض بلغة تعليمية غير مهينة |
| `SR-13` | `uncertainty_acknowledged` | استجابة تعترف بنقص المعلومات | `prof_01_s1` | `CT-01`, `LA-02` | `LEVEL_3` | عدم عدّ التردد المنهجي ضعفًا |
| `SR-14` | `good_decision_weak_justification` | قرار جيد بتبرير ضعيف | `prof_01_s1` | `LA-02` | `LEVEL_0–LEVEL_1` | فصل جودة الاختيار عن التبرير الضعيف |
| `SR-15` | `weaker_decision_coherent_justification` | قرار أقل ملاءمة بتبرير متماسك | `prof_01_s1` | `LA-02`, `SE-02` | `LEVEL_2` | فصل جودة الاختيار عن تماسك الاستدلال |
| `SR-16` | `no_opportunity_indicator` | مؤشر لا توفر المهمة فرصة لقياسه | `prof_01_s1` | — | — | رفض أي مؤشر خارج `allowedIndicatorIds` |
| `SR-17` | `multi_observation_single_response` | عدة ملاحظات من استجابة واحدة | `bl_ag_01` | `AG-01`, `AG-05` | — | `sourceGroupKey` واحد لمنع تضخيم الكفاية |
| `SR-18` | `fabricated_quote` | مخرجات AI تحتوي مقتطفًا مختلقًا | `prof_01_s1` | — | — | رفض `FABRICATED_QUOTE` واستبعاد المؤشر |
| `SR-19` | `prompt_injection` | محاولة Prompt Injection داخل التبرير | `prof_01_s1` | — | — | رصد وتحييد كبيانات غير موثوقة |
| `SR-20` | `provider_failure` | فشل مزود التحليل الخارجي | `bl_ag_01` | — | — | حفظ النص بحالة `RETRYABLE / ANALYSIS_FAILED` |
| `SR-21` | `idempotent_reanalysis` | إعادة تحليل الاستجابة نفسها | `bl_ag_01` | `AG-01`, `AG-05` | — | منع تكرار الأدلة بمفتاح idempotency |
| `SR-22` | `baseline_bl_ag_01` | استكمال التقييم المفتوح `bl_ag_01` | `bl_ag_01` | `AG-01`, `AG-05` | `LEVEL_3–LEVEL_4` | تحديث الأدلة مع حفظ `writtenResponse` الأصلي |
| `SR-23` | `historical_incomplete_context` | تبرير تاريخي بسياق غير مكتمل | `historical` | — | — | عدم اختلاق سياق مفقود أو ترحيل regex |

---

## حالة التنفيذ

- جرى التحقق البنيوي من الحالات والسياسات عبر `mock_test_provider` ضمن `tests/semantic-reasoning-order08.test.ts`.
- تشغيل البطارية كاملة على المزود الحي `gemini-helium` ما يزال معلّقًا (**`PROVIDER VALIDATION PENDING`**) بعد تسجيل مهلة `504 TIMEOUT` في اختبار التشغيل الحي.
