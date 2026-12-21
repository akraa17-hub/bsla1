# هندسة الأدلة والفصل بين أنواع القياس — بوصلة (BOUSALAH 2.0)

- **الحالة:** معتمد ضمن الأمر 04
- **التاريخ:** 2026-12-21
- **الهدف:** ضمان ألا يُعامل أي رقم عرضي أو نتيجة لعبة أو إكمال درس أو `XP` بوصفه دليلًا معرفيًا مباشرًا متساوي القيمة.

---

## 1. الفصل الصارم بين مجالات القياس السبعة

| المجال | ما يقيسه فعليًا | أمثلة | لا يُخلط مع |
|---|---|---|---|
| **A. Decision Performance** | جودة القرار داخل محاكاة محددة | `overallDecisionQuality`, `decisionQuality` | `overallOutcomeQuality` أو `XP` |
| **B. Cognitive Skill Evidence** | دليل تدريبي محدد لمهارة معرفية | `CognitiveEvidence` | نتيجة اللعبة الخام أو إكمال الدرس |
| **C. Game Performance** | أداء داخل لعبة مصغرة | `score`, `accuracyRate`, `avgReactionTimeMs`, `impulsivityIndex` | قياس معرفي مستقل ومؤكد |
| **D. Learning Mastery** | إتقان مفهوم تعليمي | (مؤجل للأوامر `25–29`) | فتح الدرس أو قراءته (`completedLessonIds`) |
| **E. Self-Assessment** | تقدير المستخدم لنفسه | (عقد `self_assessment` مخصص) | التقييم الناتج عن المحركات |
| **F. Gamification Progress** | التحفيز والمواظبة | `xp`, `level`, `streakDays`, الأوسمة | الإتقان المعرفي |
| **G. Real-World Transfer** | تطبيق المهارات في قرارات واقعية | (عقد `real_world_review` مؤجل) | محاكاة افتراضية |

---

## 2. تصنيف مصادر الأدلة (`EvidenceSourceType`)

1. `scenario_simulation` — نتيجة محاكاة قرار مكتملة.
2. `decision_node_response` — استجابة داخل عقدة قرار محددة.
3. `learning_activity_check` — نشاط/درس تعليمي (لا يُحوَّل تلقائيًا إلى دليل مهارة).
4. `lab_exercise` — تدريب تطبيقي في مختبر التفكير.
5. `microgame_indirect` — نتيجة لعبة مصغرة (مؤشر تدريبي **غير مباشر** فقط).
6. `written_justification` — إشارات لغوية من تبرير كتابي (regex حاليًا — مؤجل تطويره للأمر `08`).
7. `initial_assessment` — تقييم أولي مستقبلي (الأمر `06`).
8. `self_assessment` — تقييم ذاتي مستقبلي (لا يُدمج تلقائيًا).
9. `ai_assisted_analysis` — تحليل مساعد من AI (لا يُعد حقيقة موضوعية بلا تحقق).
10. `legacy_unverified` — بيانات قديمة غير موثقة (**ممنوع** ترقيتها إلى `MEASURED`).

---

## 3. مراجعة ارتباط `impulse_radar` بالتفكير النقدي (`critical_thinking`)

- **مصدر العلاقة الحالية:**
  - `src/engines/microGameEngine.ts:30`: `MICRO_GAMES_CATALOG.impulse_radar.targetSkill = 'critical_thinking'`.
  - `src/services/storageService.ts:421-428`: يكتب `result.score` مباشرة في `cumulativeSkillScores[result.targetSkill]` (بنسبة 100% لأول قراءة و`0.8/0.2` لللاحقة).
  - `src/services/legacyMigrationService.ts`: يعيد بناء نفس الربط من `recentResults`.
- **التقييم الهندسي في الأمر 04:**
  - تمثل الدرجة `93` **أداء اللعبة المركب** (`accuracyRate: 100%`, `impulsivityIndex: 0`, `avgReactionTimeMs: 1200ms`, `speedBonus: +8`) ولا تمثل قياسًا معرفيًا مستقلًا ومثبتًا لمهارة التفكير النقدي.
- **الإجراء المنفذ الآن (دون حذف نتائج أو اختراع ربط جديد):**
  - تبقى النتيجة الخام مستقلة تمامًا داخل `behavioralTelemetry.recentResults`.
  - يُسجّل أي دليل مشتق منها بنوع `sourceType: 'microgame_indirect'` وحالة `mappingStatus: 'legacy_unvalidated_mapping'` وإصدار مصدر `LEGACY_UNKNOWN`.
  - إعادة تصميم قياس الألعاب وارتباطها بالمهارات مؤجلة إلى الأوامر **`30–36`**.

---

## 4. مراجعة أدلة المهارات الست في السيناريو `prof_01`

في `prof_01` (`difficulty: 2`، `targetSkills: ['stakeholder_empathy', 'critical_thinking', 'alternative_generation']`):

| المهارة | `prof_01_o1` (الخيار الأول) | مكافأة المعلومات (`node_stage1`) | مكافأة التبرير (المثال) | `prof_01_a1` (الخيار الثاني) | متوسط التقرير | تصنيف `mappingStatus` الجديد |
|---|---|---|---|---|---|---|
| `logical_analysis` | `55` | `+5` | `+5` | `85 (+5 تبرير)` | **`78`** | `broad_rubric_estimate` (خارج `targetSkills`) |
| `critical_thinking` | `40` | `+8` | `—` | `88` | **`68`** | `direct_rubric` (ضمن `targetSkills`) |
| `alternative_generation` | `38` | `—` | `—` | `86` | **`62`** | `direct_rubric` (ضمن `targetSkills`) |
| `consequence_foresight` | `42` | `—` | `+6` | `85 (+6 تبرير)` | **`70`** | `broad_rubric_estimate` (خارج `targetSkills`) |
| `stakeholder_empathy` | `35` | `—` | `+6` | `90 (+6 تبرير)` | **`69`** | `direct_rubric` (ضمن `targetSkills`) |
| `cognitive_flexibility` | `45` | `—` | `—` | `95` | **`70`** | `broad_rubric_estimate` (خارج `targetSkills`) |

> **الاستنتاج:** خيارات `prof_01` الحالية تضع درجات للـ6 مهارات جميعها حتى المهارات غير المعلنة في `targetSkills`. لذلك صُنّفت المهارات الثلاث خارج `targetSkills` بـ`broad_rubric_estimate` للشفافية، دون تغيير أوزان السيناريو (المؤجلة للأمرين `05` و`07`).

---

## 5. القيود المعرفية الحالية والوظائف المؤجلة

- قاعدة `evidenceCount >= 3` للترقية من `PRELIMINARY` إلى `MEASURED` هي **قاعدة تشغيلية مؤقتة** ولا تعني الإتقان أو الاعتماد النفسي/العلمي.
- فصل حالة توفر القياس (`UNMEASURED`/`PRELIMINARY`/`MEASURED`) عن الدرجة والثقة وتنوع الأدلة وحداثتها موثق الآن في النموذج، بينما معادلات الثقة والإتقان مؤجلة للأوامر `05`, `07`, `10`.
- تطوير تحليل التبرير الكتابي من مطابقة regex إلى تحليل معمّق مؤجل للأمر `08`.
- إعادة هندسة كشف الأنماط والتوأم المعرفي مؤجلة للأمرين `09` و`10`.
- دفتر التحفيز الموحد الكامل (`xpLedger`) ومراجعة شروط الأوسمة (`BOU-006`) مؤجلان للأمر `51`.

---

## 6. ملحق Order 05-A — تدقيقات جديدة مؤكدة
- **`BOU-022` (تم الإصلاح):** فُصل `requestedAssistance` عن `requestedAdditionalInfo` في `evidenceTrackingService.ts`.
- **`BOU-023` (مفتوحة وموثقة):** إثبات اختبارات تجاوز الحدود الأربعة (`120/300/150/150`) لحذف FIFO والمراجع اليتيمة وانحراف XP مع بقاء منع التكرار عبر `processedSessionIds`؛ المعالجة النهائية مؤجلة إلى `54–56`.
- **`BOU-024` (مفتوحة وموثقة):** لا يزال `storageService.ts:526-533, 582-586` يمزج درجة `impulse_radar` في `cumulativeSkillScores.critical_thinking` ويرفع `skillEvidenceCounts.critical_thinking` رغم وسم `legacy_unvalidated_mapping`؛ مؤجل إلى الأمر `07` والأوامر `30–36`.
- **تصحيح `BOU-007`:** المرجعان المفقودان (`fam_04`, `phil_03`) مؤجلان إلى الأوامر **`25–29` (الأكاديمية)** وليس `30–36`.

---

## 7. ملحق الأمر 06 — أدلة التقييم الأولي (`initial_assessment`)
- فُعّل مصدر `initial_assessment` رسميًا ضمن `src/engines/baselineAssessmentEngine.ts` بمقياس `rubric_level_0_4` وحالة `PRELIMINARY` وربط `direct_rubric` بالمؤشر (`indicatorId`).
- تشترك جميع الأدلة الصادرة عن استجابة واحدة في `decisionId = response.responseId` لمنع عدّها مستقلة إحصائيًا.
- لا يصدر أي دليل للمهام المتخطاة (`SKIPPED`) أو غير المعروضة (`NOT_ASSESSED`) أو المفتوحة (`PENDING_ASSESSMENT`).
- تُحفظ أدلة التقييم الأولي في `profile.baselineAssessment.protectedEvidence` خارج `appendWithCap` (`BOU-023`)، ويعزل محرك التقييم الأولي نتائجه كليًا عن `cumulativeSkillScores` و`impulse_radar` (`BOU-024`) و`XP` و`SelfAssessment`.



## تحديث الأمر 07 — بوابة صلاحية الأدلة وتجميع المصادر
- تمر جميع الأدلة الآن عبر بوابة `evaluateEvidenceEligibility` المركزية في `src/engines/evidenceScoringEngine.ts`.
- تُجمع المؤشرات الصادرة عن استجابة واحدة (مثل `bl_la_01_o2` → `LA-01, LA-02, LA-05`) داخل `EvidenceGroup` واحد لمنع تضخيم كفاية الأدلة.
- فُصلت `microgame_indirect` (`BOU-024`) و`0_100` القديمة و`broad_rubric_estimate` عن التقييم المعرفي المباشر دون حذف السجلات التاريخية.
