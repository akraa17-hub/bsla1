# سجل المشكلات الهندسية — بوصلة (BOUSALAH)

> تاريخ الإنشاء: 2026-12-21  
> مستويات الخطورة: **Critical** (حرجة) · **High** (عالية) · **Medium** (متوسطة) · **Low** (منخفضة)  
> نوع الملاحظة: **مؤكدة** (بدليل مباشر من الشفرة أو الاختبار) · **مخاطر محتملة** (تحتاج اختبارًا إضافيًا).

## ملخص عددي للمشكلات
| مستوى الخطورة | العدد | المعرفات |
|---|---:|---|
| Critical | 2 | BOU-001, BOU-011 |
| High | 8 | BOU-002, BOU-003, BOU-004, BOU-005, BOU-006, BOU-007, BOU-023, BOU-024 |
| Medium | 10 | BOU-008, BOU-009, BOU-010, BOU-012, BOU-013, BOU-014, BOU-015, BOU-016, BOU-017, BOU-022 |
| Low | 4 | BOU-018, BOU-019, BOU-020, BOU-021 |
| **الإجمالي** | **24** | |

---

### BOU-001 — زرع بيانات مستخدم ومهارات وأنماط وهمية عند إنشاء ملف جديد أو إعادة الضبط
- **النوع:** مؤكدة
- **الخطورة:** Critical
- **الملف المتأثر:** `src/services/storageService.ts`
- **الدالة:** `createDefaultProfile` (سطور 20–68)، `resetAllUserData` (سطور 329–337)
- **الدليل البرمجي:** ينشئ ملفًا باسم `'أكرم المنصور'` وبريد `'akram@bousalah.io'`، مع `xp: 220`، `level: 2`، `streakDays: 4`، `completedLessonIds: ['acad_first_principles']`، ودرجات مهارات (`68`–`75`) و`patternCounts` غير صفرية (`rushed_closure: 2` وغيرها) رغم أن `completedScenarioIds: []` و`skillHistory: []`. كما تعيد `resetAllUserData` هذه البيانات الوهمية مع `xp: 100`.
- **التأثير على المستخدم:** يرى المستخدم الجديد والمُعيد للضبط تقييمًا معرفيًا وأنماطًا ليست مبنية على أدائه الفعلي.
- **التأثير على المنظومة:** يفسد دقة التوصيات، وتحدي كسر النمط، والتوليد التكيّفي، وموثوقية القياس المعرفي.
- **تحديث الأمر 03:** أُزيلت جميع البيانات الوهمية من `createDefaultProfile` و`resetAllUserData` في `src/services/storageService.ts` (`name=''`, `email=''`, `roleTitle=''`, `xp=0`, `level=1`, `streakDays=0`, `lastActiveDate=null`, `cognitiveAssessmentStatus='UNMEASURED'`, جميع المهارات `null`، جميع `skillEvidenceCounts` و`patternCounts` تساوي `0`، والمصفوفات المكتملة فارغة). كما أُوقفت تعبئة `email`/`name`/`roleTitle` الافتراضية عند الحفظ الفارغ في `LandingAndOnboarding.tsx`، وضُبطت `saveProfile` بعدم تسجيل `lastActiveDate` عند التحميل أو التصفير (`markActivity: false`). تم التحقق عبر `tests/data-integrity-order03.test.ts` و`tests/engines-baseline.test.ts`.
- **تحديث الأمر 03-A:** أُضيف الترحيل الآمن التلقائي (`src/services/legacyMigrationService.ts`، `schemaVersion: 2`) لمعالجة الحسابات القديمة دون مطالبة المستخدم بالتصفير اليدوي، مع نسخة احتياطية واحدة (`bousalah_legacy_backup_v1_<userId>`) وحماية الهوية المعدّلة والتقدم الحقيقي (`tests/legacy-migration-order03a.test.ts`: الحالات أ–ل).
- **أمر التطوير المسؤول:** الأمر 03 / الأمر 03-A (إزالة البيانات الوهمية وترحيل البيانات القديمة)
- **الحالة:** Resolved (Verified incl. Legacy Migration)

### BOU-002 — حقن قياسات أولية مصطنعة في التوأم المعرفي عند أول لعبة مصغرة
- **النوع:** مؤكدة
- **الخطورة:** High
- **الملف المتأثر:** `src/services/storageService.ts`
- **الدالة:** `recordMicroGameResult` (سطور 218–234)
- **الدليل البرمجي:** يستخدم قيمًا ابتدائية مفترضة (`avgReactionTimeMs: 1450`, `impulseControlScore: 72`, `workingMemoryScore: 74`, `analyticalFilterScore: 73`) ويدمج أول نتيجة معها بوزن `0.6 / 0.4`.
- **التأثير على المستخدم:** يشوّه متوسط سرعة الاستجابة ومؤشرات الألعاب الفعلية.
- **التأثير على المنظومة:** يمرّر قيمًا غير حقيقية لـ`server.ts` عبر `buildBehavioralTelemetryBrief`.
- **تحديث الأمر 03:** أُزيلت البذور المصطنعة (`1450/72/74/73`) من `recordMicroGameResult` في `src/services/storageService.ts`، وأُزيلت القيم الوهمية (`78`, `15`, `76`, `1350ms`) من `CognitiveMicroGamesModal.tsx` و`microGameEngine.ts`. يُسجَّل الآن فقط المؤشر الذي تقيسه اللعبة الملعوبة فعليًا، وتبقى مؤشرات الألعاب غير الملعوبة `null` («غير مقاس»)، مع تحقق صريح في `tests/data-integrity-order03.test.ts` و`tests/architecture-and-repository.test.ts`.
- **تحديث الأمر 03-A:** أُضيفت إعادة بناء `behavioralTelemetry` من السجلات الموثقة فقط (`recentResults`) أثناء ترحيل الحسابات المختلطة، مع حارس منع التكرار `processedMicroGameIds`.
- **أمر التطوير المسؤول:** الأمر 03 / الأمر 03-A
- **الحالة:** Resolved (Verified incl. Legacy Rebuild & Idempotency)

### BOU-003 — تعويض المهارات غير المقاسة بقيمة `70%` في محرك التقييم والتخزين
- **النوع:** مؤكدة
- **الخطورة:** High
- **الملف المتأثر:** `src/engines/scoringEngine.ts` (سطور 275–288)، `src/services/storageService.ts` (سطور 168–169, 258)
- **الدالة:** `generateFinalAnalysisReport`, `recordCompletedScenarioImpact`, `recordMicroGameResult`
- **الدليل البرمجي:** `const skillBreakdown = { logical_analysis: 70, ... }` و`prev || 70` و`curr || 70`.
- **التأثير على المستخدم:** تظهر مهارة لم تُقَس فعليًا وكأنها 70%.
- **التأثير على المنظومة:** يخفي غياب الأدلة ويضعف الموثوقية الإحصائية للتقارير.
- **تحديث الأمر 03:** اعتُمد النوع `SkillScoreValue = number | null` وحالة `MeasurementStatus = 'UNMEASURED' | 'PRELIMINARY' | 'MEASURED'` في `src/types/bousalah.ts`. أُزيلت جميع القيم التعويضية `70` و`|| 70` من `scoringEngine.ts` و`storageService.ts` و`DashboardView.tsx` و`microGameEngine.ts`. تُحفظ أول قراءة فعلية مباشرة دون مزجها مع `70`، وتُميَّز الدرجة الصفرية الحقيقية `0` عن غياب القياس `null`، مع إعادة تطبيع الأوزان على المهارات المقاسة فقط.
- **تحديث الأمر 03-A:** عُزلت درجات المهارات القديمة غير الموثقة في `legacyUnverifiedSnapshot` أثناء الترحيل، وأُعيد بناء الدرجات الموثقة فقط (بما فيها الدرجة الحقيقية التي تطابق `74` رقميًا)، مع حارس منع التكرار `processedSessionIds` وتفرد معرفات الجلسات في `createScenarioSession`.
- **أمر التطوير المسؤول:** الأمر 03 / الأمر 03-A
- **الحالة:** Resolved (Verified incl. Legacy Isolation & Idempotency)

### BOU-004 — خلط نقاط التحفيز `XP` بإتقان المهارات وصعوبة التوليد
- **النوع:** مؤكدة
- **الخطورة:** High
- **الملف المتأثر:** `src/engines/achievementEngine.ts` (سطور 11–61)، `src/components/DashboardView.tsx` (سطور 136–139)، `src/components/AdaptiveGeneratorModal.tsx` (سطر 84)
- **الدالة:** `BOUSALAH_LEVELS`, `resolveLevelFromXp`, `AdaptiveGeneratorModal`
- **الدليل البرمجي:** تسمي الواجهة المستوى المشتق من `XP` بـ«المستوى المعرفي الحالي» بألقاب (`المحلل`, `الاستراتيجي`, `الحكيم`)، ويضبط `AdaptiveGeneratorModal` الصعوبة على `profile.level + 1`.
- **التأثير على المستخدم:** قد يحصل المستخدم على لقب «الاستراتيجي» من قراءة دروس أو ألعاب دون إثبات جودة قرار عالية.
- **التأثير على المنظومة:** يكسر الفصل المعماري بين التحفيز (`XP`) والإتقان المعرفي المبني على الأدلة.
- **تحديث الأمر 03 (تحسين جزئي ضمن النطاق):** استُبدل وصف `XP` في `DashboardView.tsx` و`ObservatoryAndProfileView.tsx` ليصبح «مستوى الرحلة (تحفيزي)» و«سلم مستويات الرحلة (7 مستويات تحفيزية)»، وتوقّف `AdaptiveGeneratorModal.tsx` عن اشتقاق الصعوبة من `profile.level + 1` ليستخدم تفضيل المستخدم الصريح `preferredDifficulty || 3`. يبقى الفصل المعماري الكامل لمنظومة التحفيز والإتقان ضمن الأمر 51 والأمر 07.
- **أمر التطوير المسؤول:** الأمر 51 (منظومة التحفيز) والأمر 07 (إعادة هندسة محرك التقييم)
- **الحالة:** Partially Resolved (UI & Difficulty Decoupled)

### BOU-005 — اختلاق `occurrences: 1` لنمط `rushed_closure` للمستخدم بدون أدلة
- **النوع:** مؤكدة
- **الخطورة:** High
- **الملف المتأثر:** `src/engines/patternEngine.ts`
- **الدالة:** `getBreakPatternChallenge` (سطور 135–153)
- **الدليل البرمجي:** عند خلو `detected` من أي نمط فعلي، يُرجع `occurrences: 1` و`confidence: 'مؤشر أولي'` لـ`rushed_closure`.
- **التأثير على المستخدم:** يرى المستخدم أنه أظهر ميلًا للتسرع قبل أن يتخذ أي قرار.
- **التأثير على المنظومة:** مخالفة صريحة للمبدأ 14.
- **تحديث الأمر 03:** أُعيدت كتابة `getBreakPatternChallenge` في `src/engines/patternEngine.ts` لتُرجع `targetPattern: null` و`isDiagnostic: false` ورسالة صريحة «لا تتوفر أدلة كافية لرصد أنماط التفكير بعد» عند غياب الأدلة، وعُدِّلت `DashboardView.tsx` و`ObservatoryAndProfileView.tsx` و`AdaptiveGeneratorModal.tsx` لعرض الحالة الاستكشافية دون اختلاق نمط `rushed_closure`.
- **تحديث الأمر 03-A:** عُزلت عدادات الأنماط القديمة غير الموثقة في `legacyUnverifiedSnapshot.isolatedPatternCounts` أثناء الترحيل وأُعيد بناؤها من الجلسات المكتملة ونتائج الألعاب الموثقة فقط.
- **أمر التطوير المسؤول:** الأمر 03 / الأمر 03-A
- **الحالة:** Resolved (Verified incl. Legacy Isolation)

### BOU-006 — عدم تطابق شروط فتح الأوسمة مع أوصافها وخلل احتساب العوالم من بادئة `id`
- **النوع:** مؤكدة
- **الخطورة:** High
- **الملف المتأثر:** `src/engines/achievementEngine.ts`
- **الدالة:** `evaluateNewAchievements` (سطور 185–230)
- **الدليل البرمجي:**
  - `distinctPrefixes = new Set(profile.completedScenarioIds.map((id) => id.split('_')[0]))`: السيناريوهات المولّدة تبدأ بـ`gen_` بغض النظر عن `worldId`.
  - `badge_analyst`: الوصف «3 سيناريوهات و≥80%»، الشرط البرمجي `>= 2` و`>= 78`.
  - `badge_fallacy_hunter`: الوصف «4 تدريبات + درسين»، الشرط البرمجي `>= 3 || >= 2` (`OR` بدل `AND`).
- **التأثير على المستخدم:** منح أوسمة بشروط لا تطابق المعلن أو حرمانه من وسام رغم استيفائه.
- **التأثير على المنظومة:** عدم اتساق منطق الإنجازات.
- **الحل المقترح:** توحيد الشروط مع الكتالوج، وتمرير `scenarios` لقراءة `worldId` الفعلي بدل `split('_')[0]`.
- **أمر التطوير المسؤول:** الأمر 03
- **الحالة:** Open

### BOU-007 — ثلاثة مراجع مكسورة من السيناريوهات إلى دروس الأكاديمية
- **النوع:** مؤكدة (مثبتة باختبار `tests/content-integrity.test.ts`)
- **الخطورة:** High
- **الملفات المتأثرة:**
  - `src/data/scenarios/familyScenarios.ts:1294` (`fam_04` → `'acad_alternative_generation' as string`)
  - `src/data/scenarios/dailyScenarios.ts:1613` (`daily_05` → `'acad_Logical_fallacies' as string` — خطأ حالة حرف `L` مقابل `acad_logical_fallacies`)
  - `src/data/scenarios/philosophyScenarios.ts:968` (`phil_03` → `'acad_stakeholder_empathy' as string`)
- **التأثير على المستخدم:** النقر على «الدرس المرتبط» قد يعيده صمتًا لأول درس في الأكاديمية (`AcademyView.tsx` / `App.tsx:309`).
- **التأثير على المنظومة:** كسر الربط المعرفي بين المحاكاة والأكاديمية؛ وقد أُخفيت الأخطاء النوعية بـ`as string`.
- **الحل المقترح:** تصحيح `acad_Logical_fallacies` إلى `acad_logical_fallacies`، وربط `fam_04` و`phil_03` بدروس قائمة أو إضافة الدرسين الناقصين مع إزالة `as string` وإضافة اختبار يمنع عودتها.
- **تحديث الأمر 02:** أُضيفت دالة الوقاية `validateScenarioLessonReferences` في `src/engines/scenarioValidator.ts` واختبار يرصد المراجع الثلاثة القديمة لمنع إضافة مراجع مكسورة جديدة.
- **تحديث الأمر 04:** صُحّح الخطأ الكتابي المؤكد في حالة الأحرف بـ`src/data/scenarios/dailyScenarios.ts:1613` (`'acad_Logical_fallacies' as string` → `'acad_logical_fallacies'`) مع تطابق المحتوى وإزالة `as string`. بقي المرجعان المفقودان فعليًا (`fam_04 -> acad_alternative_generation` و`phil_03 -> acad_stakeholder_empathy`) موثّقَين دون اختلاق دروس وهمية.
- **تحديث الأمر 05-A (تصحيح خارطة التأجيل):** صُحّح موقع تأجيل المرجعين المفقودين (`fam_04 -> acad_alternative_generation` و`phil_03 -> acad_stakeholder_empathy`) ليكون ضمن **الأوامر `25–29` (الأكاديمية)** وليس الأوامر `30–36` (مختبر التفكير والألعاب).
- **أمر التطوير المسؤول:** الأوامر 25–29 (الأكاديمية)
- **الحالة:** Partially Resolved (daily_05 Fixed; 2 Missing Lessons Remain)

### BOU-008 — انتقال صامت من Gemini إلى المولّد الإجرائي دون كشف المصدر للواجهة
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملف المتأثر:** `server.ts` (سطور 960–982)، `src/services/aiGeneratorService.ts` (سطور 407–425)
- **الدليل البرمجي:** يُرجع الخادم `res.json({ blueprint })` في حالتَي نجاح Gemini والفشل نحو `synthesizeProceduralBlueprint` دون أي حقل `source` أو `fallbackReason`.
- **التأثير على المستخدم:** يعتقد المستخدم أن السيناريو مولّد بالذكاء الاصطناعي خصيصًا لمعضلته بينما هو قالب إجرائي.
- **التأثير على المنظومة:** ضعف الشفافية ومخالفة المبدأ 17.
- **الحل المقترح:** إرجاع `{ blueprint, meta: { source: 'gemini' | 'procedural_fallback', modelUsed, fallbackReason } }` وعرض المصدر بوضوح في الواجهة.
- **أمر التطوير المسؤول:** الأمر 04 (شفافية وأمان الذكاء الاصطناعي)
- **الحالة:** Open

### BOU-009 — مصطلحات تشخيصية وعصبية مبالغ فيها
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملفات المتأثرة:** `src/components/AdaptiveGeneratorModal.tsx` (سطور 335, 382)، `src/components/CognitiveMicroGamesModal.tsx` (سطر 782)، `src/engines/microGameEngine.ts` (سطر 411)، `server.ts` (سطر 946)
- **الدليل البرمجي:** استخدام عبارات «القراءة العصبية-السلوكية»، «التشخيص السلوكي»، و«تشخيص التوأم المعرفي».
- **التأثير على المستخدم:** يوحي بأن المنصة أداة قياس نفسي/عصبي معتمدة.
- **التأثير على المنظومة:** مخالفة للمبدأ 15.
- **تحديث الأمر 03:** استُبدلت عبارات «القراءة العصبية-السلوكية» و«التشخيص السلوكي الفوري» و«تشخيص التوأم المعرفي» في `AdaptiveGeneratorModal.tsx` و`CognitiveMicroGamesModal.tsx` و`microGameEngine.ts` و`server.ts` بعبارات تربوية دقيقة مثل «مؤشرات الأداء الأولية من التمارين السريعة» و«ملخص الأداء الفوري» و«ملخص القياس المعرفي الحالي (حسب الأدلة الفعلية)».
- **تحديث الأمر 05:** رُصدت عبارة عصبية متبقية واحدة (`القشرة الجبهية`) في `src/engines/microGameEngine.ts:34` وأُزيلت (`يدرب على كبح الاستجابة المتسرعة...`). كما أُضيفت قائمة `COGNITIVE_TERMINOLOGY.prohibitedTerms` داخل `src/core/cognitiveFramework.ts` مع فحص آلي في `tests/cognitive-framework-order05.test.ts` لمنع عودة العبارات المحظورة.
- **أمر التطوير المسؤول:** الأمر 03 / الأمر 05
- **الحالة:** Resolved (Verified & Guarded)

### BOU-010 — تقدير غير دقيق لـXP داخل وسام مختبر التفكير
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملف المتأثر:** `src/components/ThinkingLabView.tsx` (سطور 77–87)، `src/App.tsx` (سطر 190)
- **الدليل البرمجي:** يحسب `labDrillsXp = completedLabDrillsCount * 30` (مع أن الإجابة غير المثلى تعطي `15 XP`)، و`estimatedMicroGamesXp` بضرب الألعاب الأقدم من آخر 12 في `* 28`. كما يكتب `App.tsx` نصًا ثابتًا `(+120 XP)` للثلاثية اليومية.
- **التأثير على المستخدم:** عرض أرقام XP غير مطابقة لما كسبه المستخدم فعليًا.
- **التأثير على المنظومة:** غياب دفتر نقاط (`xpLedger`) كمصدر حقيقة وحيد.
- **الحل المقترح:** إنشاء سجل `xpLedger` فعلي أو تخزين إجمالي XP المكتسب لكل فئة مباشرة داخل `UserProfile`.
- **تحديث الأمر 04:** أُنشئ العقد التأسيسي `XpTransaction` ووُصل بـ`storageService.ts` و`useUserWorkspace.ts` لتسجيل معاملات السيناريو (`107`) والإنجاز (`40` لـ`milestone_first_compass`) والألعاب والدرس والتمرين مع `idempotencyKey`. يبقى استبدال التقديرات داخل `ThinkingLabView` بالدفتر الكامل مؤجلًا للأمر `51`.
- **أمر التطوير المسؤول:** الأمر 51 (منظومة التحفيز)
- **الحالة:** Open (Foundation Contract Added)

### BOU-011 — غياب المصادقة والتحقق من المدخلات وتحديد معدل الطلبات على نقطة `/api/scenarios/generate`
- **النوع:** مؤكدة
- **الخطورة:** Critical
- **الملف المتأثر:** `server.ts` (سطور 900–983)
- **الدليل البرمجي:** `app.use(express.json({ limit: '2mb' }))` دون CORS صريح أو Rate Limiting أو تحقق مخطط/طول للمدخلات (`dilemmaDescription`, `worldId`, `difficulty`) أو حد استهلاك للـAI أو مصادقة مستخدم.
- **التأثير على المستخدم:** احتمالية إساءة استخدام المفتاح/الحصة أو إرسال حمولات مشوّهة أو حقن تعليمات (Prompt Injection).
- **التأثير على المنظومة:** خطر استنزاف تكاليف/حصة Gemini وتدهور توفر الخدمة عند النشر العام.
- **الحل المقترح:** إضافة تحقق صارم للمدخلات (طول/أنواع/قوائم بيضاء)، Rate Limiting لكل IP/جلسة، حد حجم `64kb`، وحماية ضد Prompt Injection.
- **تحديث الأمر 02 (احتواء جزئي):** أُضيفت وحدة `server/apiGuard.ts` ووُصلت بـ`server.ts` مع حد `64kb`، معالج أخطاء JSON آمن، تحقق Allowlist صارم لجميع الحقول والأطوال، Rate Limiter بنافذة منزلقة لكل عميل، سقف يومي عام، مهلة تنفيذ `25s`، وتنقية السجلات من PII والأسرار. **المخاطر المتبقية:** لا توجد مصادقة مستخدمين فعلية بعد، والعداد في الذاكرة المحلية للخادم؛ لذلك تبقى الحالة محتواة جزئيًا وغير مغلقة نهائيًا.
- **تحديث الأمر 08:** أُشرك مسار `POST /api/reasoning/analyze` في `quotaGuard` المركزي مع `validateReasoningRequestBody` (قائمة سماح ترفض PII) ومفاتيح API على الخادم فقط دون تسجيل نص المستخدم. **تبقى `BOU-011` غير مغلقة** لأن المصادقة الخادمية وحالة الحصص الموزعة مؤجلتان للأمرين `55` و`57`.
- **أمر التطوير المسؤول:** الأمر 04 / الأمر 55 / الأمر 57 (إضافة المصادقة والحماية الموزعة)
- **الحالة:** Partially Contained

### BOU-012 — قيم رقمية ثابتة داخل الواجهات بدل الحساب الديناميكي
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملفات المتأثرة:**
  - `src/components/ObservatoryAndProfileView.tsx` (سطور 214, 661, 665): `/ 5`, `الـ25 (100% صالحة)`, `PASSED (25/25)`
  - `src/components/JourneyAndLibraryView.tsx` (سطور 108, 333): `الـ25`, `ابحث في 25 سيناريو...`
  - `src/components/DashboardView.tsx` (سطر 456): `الـ25`
  - `src/components/ThinkingLabView.tsx` (سطر 41): `'جميع التدريبات (10)'`
  - `src/components/LandingAndOnboarding.tsx` (سطر 82): `5 عوالم تفاعلية · 25 محاكاة متفرعة`
- **التأثير على المستخدم:** عند إضافة سيناريوهات مولّدة أو تدريبات جديدة أو فشل أحد الأشجار تظهر أرقام خاطئة.
- **التأثير على المنظومة:** مخالفة للمبدأ 11.
- **الحل المقترح:** اشتقاق جميع الأعداد والحالات من أطوال المصفوفات الفعلية ونتيجة `validateAllScenarios`.
- **أمر التطوير المسؤول:** الأمر 05 (تحسين الواجهات وحالات البيانات)
- **الحالة:** Open

### BOU-013 — غياب `ErrorBoundary` وابتلاع صامت لأخطاء `localStorage`
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملفات المتأثرة:** `src/App.tsx`, `src/main.tsx`, `src/services/storageService.ts` (سطور 83, 117, 126, 144, 301, 313, 324)
- **الدليل البرمجي:** لا يوجد أي مكون يطبق `componentDidCatch` أو `getDerivedStateFromError`، وتبتلع دوال التخزين جميع الأخطاء (`catch { return ... }`).
- **التأثير على المستخدم:** قد تظهر شاشة بيضاء عند خطأ غير متوقع، أو يفقد المستخدم تقدمه بصمت عند امتلاء مساحة المتصفح أو تعطيل التخزين.
- **التأثير على المنظومة:** ضعف قابلية التشخيص والموثوقية.
- **الحل المقترح:** إضافة `ErrorBoundary` عربي متوافق مع الثيمات الثلاثة وإرجاع نتيجة مهيكلة من `storageService` لإبلاغ المستخدم عند تعذر الحفظ.
- **تحديث الأمر 02:** أُضيف `ErrorBoundary` عربي متوافق مع الثيمات الثلاثة في `src/components/ErrorBoundary.tsx` وغُلّف به `<App />` في `src/main.tsx` (يلتقط أخطاء العرض فقط). كما أُنشئ `LocalStorageUserDataRepository` ليرمي `StorageError` مع مستمع تنبيه `setStorageErrorListener` متصل بإشعار الواجهة في `useUserWorkspace.ts`.
- **تحديث الأمر 03-A:** أُضيفت `loadActiveProfileWithStatus` لمنع استبدال `JSON` تالف أو `schemaVersion` غير معروف بحساب جديد صمتًا؛ يرجع النظام الحالة `'error'` مع `user_readonly_fallback` الذي يمنع `saveProfile` من الكتابة فوق التخزين الأصلي، مع اختبار فشل الحصة (`QuotaExceededError`) والاحتفاظ بالنسخة الاحتياطية.
- **أمر التطوير المسؤول:** الأمر 02 / الأمر 03-A (تم الإنجاز) / مراجعة رسائل الحالات لاحقًا
- **الحالة:** Resolved (Render, Storage & Recovery Boundaries)

### BOU-014 — عدم اتصال `supabase/schema.sql` وغياب RLS عن جداول المحتوى وجداول جديدة ناقصة
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملف المتأثر:** `supabase/schema.sql`
- **الدليل البرمجي:** لا توجد حزمة `@supabase/supabase-js` ولا استخدام للمخطط. الجداول العامة (`worlds`, `scenarios`, إلخ) دون `ENABLE ROW LEVEL SECURITY` للقراءة العامة الصريحة، كما لا توجد جداول للألعاب المصغرة أو السيناريوهات المولّدة أو دفتر XP.
- **التأثير على المستخدم:** البيانات محلية في جهاز واحد وتُفقد عند مسح بيانات المتصفح.
- **التأثير على المنظومة:** لا توجد مصادقة حقيقية أو مزامنة بين الأجهزة.
- **الحل المقترح:** تأجيل الربط لأمر مخصص لتكامل قاعدة البيانات، وتوسيع المخطط وتفعيل سياسات RLS كاملة قبل أي نشر.
- **تحديث الأمر 04:** أُنشئت وثيقة `docs/SUPABASE_DATA_MAPPING.md` لمقارنة `supabase/schema.sql` مع النموذج الموحد الجديد ورصد القيم الافتراضية القديمة (`DEFAULT 65`, `streak_days DEFAULT 1`) والجداول الناقصة وغياب RLS عن جداول المحتوى. لم يُفعَّل Supabase.
- **أمر التطوير المسؤول:** الأمر 54 / 55 (المزامنة السحابية والمصادقة — مؤجل لحين الموافقة)
- **الحالة:** Open (Mapping Documented)

### BOU-015 — خلط منطق حساب الألعاب المصغرة داخل مكون الواجهة ومحدودية بنك التحديات
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملفات المتأثرة:** `src/components/CognitiveMicroGamesModal.tsx` (سطور 219–380)، `src/engines/microGameEngine.ts`
- **الدليل البرمجي:** تحسب `finalizeGameResult` ومعالجات الألعاب الثلاث الدرجات والاندفاع مباشرة داخل المكون؛ ويحتوي `IMPULSE_RADAR_CHALLENGES` على تحدٍ واحد فقط، و`STAKEHOLDER_MATRIX_CHALLENGE` على تحدٍ واحد فقط، و`FACT_FILTER_ITEMS` على 6 عناصر فقط.
- **التأثير على المستخدم:** تكرار نفس الأسئلة عند إعادة اللعب مما يضعف مصداقية قياس التقدم.
- **التأثير على المنظومة:** يصعّب اختبار منطق الألعاب في Node/Vitest (مخالفة المبدأ 8 و9).
- **الحل المقترح:** نقل دوال التقييم إلى `microGameEngine.ts`، وتوسيع بنك العناصر وإضافة تدوير/عشوائية مضبوطة.
- **تحديث الأمر 02:** استُخرجت دالة التقييم والتشخيص النقية `evaluateMicroGameResult` إلى `src/engines/microGameEngine.ts` وحُذفت من `CognitiveMicroGamesModal.tsx` مع اختبار وحدتها. بقي توسيع بنك التحديات للأمر 06.
- **أمر التطوير المسؤول:** الأمر 06 (توسيع بنك التحديات فقط)
- **الحالة:** Partially Resolved (Scoring Extracted)

### BOU-016 — ترقيع `/@vite/client` في وضع التطوير داخل `server.ts`
- **النوع:** مخاطر محتملة
- **الخطورة:** Medium
- **الملف المتأثر:** `server.ts` (سطور 999–1012)
- **الدليل البرمجي:** استبدال نصي لسلاسل `await wsTransport.connect(handlers);` و`disconnect` و`send` في مخرج `/@vite/client`.
- **التأثير على المستخدم:** لا يؤثر على بناء الإنتاج (`NODE_ENV=production`)، لكن قد ينكسر عند ترقية Vite مستقبلاً.
- **التأثير على المنظومة:** هشاشة صيانة بيئة التطوير.
- **الحل المقترح:** إعادة مراجعة الترقيع عند كل ترقية لـVite، أو استبداله بإعداد رسمي فور دعم Vite 8 تعطيل اتصال عميل WS في وضع الوسيط.
- **أمر التطوير المسؤول:** صيانة دورية / الأمر 04
- **الحالة:** Open

### BOU-017 — غياب `package-lock.json` وتعذر تشغيل `npm audit`
- **النوع:** مؤكدة
- **الخطورة:** Medium
- **الملف المتأثر:** جذر المشروع (`bun.lock` موجود ولا يوجد `package-lock.json`)
- **الدليل البرمجي:** `npm audit --omit=dev` أعاد `ENOLOCK`.
- **التأثير على المستخدم:** لا يوجد تأثير مباشر.
- **التأثير على المنظومة:** تعذّر الفحص الآلي لثغرات التبعيات عبر `npm audit`.
- **الحل المقترح:** توحيد مدير الحزم أو توفير آلية فحص متوافقة مع `bun.lock` (`bun audit` إن توفر أو توليد lockfile وفق سياسة المشروع).
- **تحديث الأمر 08-A.2:** أُزيلت التبعية المباشرة القديمة غير المستخدمة `"esbuild": "^0.25.0"` من `package.json`، وأُعيد توليد `bun.lock` ليُثبَّت `esbuild@0.28.2` المتوافق مع `vite@8.3.6` (`^0.27.0 || ^0.28.0`) و`tsx@4.23.15`، ووُحّد مدير الحزم رسميًا على **`Bun 1.4.5`** (`bun install --frozen-lockfile`) في `.github/workflows/android-apk.yml`. نجح التثبيت النظيف المعزول عبر Bun (`557` حزمة، exit `0`) وفحص التوافق الصارم `npm install --package-lock-only --dry-run` دون `--force` أو `--legacy-peer-deps` (exit `0`). يبقى الفحص الأمني الآلي للتبعيات داخل `GitHub Actions` / `npm audit` قيد المتابعة ضمن الأمر `57`.
- **أمر التطوير المسؤول:** الأمر 08-A.2 (توحيد مدير الحزم وحل التعارض) · الأمر 57 (التدقيق الأمني الشامل)
- **الحالة:** Partially Resolved (Package Manager Unified on Bun 1.4.5; Automated Vulnerability Audit Pending)

### BOU-018 — عدم حفظ مدخل التأمل في تمرين الأكاديمية وتبويب `auth` الشكلي
- **النوع:** مؤكدة
- **الخطورة:** Low
- **الملف المتأثر:** `src/components/AcademyView.tsx` (سطر 22, 178–184)، `src/components/LandingAndOnboarding.tsx` (سطر 18, 175, 207)
- **الدليل البرمجي:** `reflectionInput` يُعاد تفريغه عند تغيير الدرس ولا يُحفظ؛ و`mode === 'auth'` يحفظ في `localStorage` فقط تحت عنوان «تسجيل حساب».
- **التأثير على المستخدم:** فقدان النص المكتوب وتضليل جزئي حول وجود حساب فعلي.
- **التأثير على المنظومة:** مخالفة المبدأ 12.
- **تحديث الأمر 03 (جزء الملف المحلي):** عُدّلت تسمية تبويب `auth` في `LandingAndOnboarding.tsx` إلى «إعداد الملف الشخصي المحلي» وأُزيل حقن البريد الافتراضي `user@bousalah.io`. يبقى حفظ تأملات الأكاديمية للمرحلة المخصصة.
- **أمر التطوير المسؤول:** الأمر 30–36 / 55
- **الحالة:** Partially Resolved (Local Profile Labeling)

### BOU-019 — مخاطر التخزين المحلي لبيانات شخصية دون تشفير أو تنبيه
- **النوع:** مخاطر محتملة
- **الخطورة:** Low
- **الملف المتأثر:** `src/services/storageService.ts`
- **الدليل البرمجي:** تخزين الاسم والبريد ووصف المعضلات الحقيقية المولّدة (`userDilemmaBrief`) كنص واضح في `localStorage` (`bousalah_profiles_map_v1`, `bousalah_generated_scenarios_v1_*`).
- **التأثير على المستخدم:** قد تنكشف معضلات شخصية إذا استخدم الجهاز أكثر من شخص أو في حال حدوث ثغرة XSS.
- **التأثير على المنظومة:** خصوصية البيانات (مبدأ 18).
- **الحل المقترح:** تنبيه المستخدم بأن البيانات محلية، وتوفير خيار تصدير/حذف فوري للبيانات المولّدة، وتجنب إدخال بيانات حساسة قبل ربط خادم آمن.
- **أمر التطوير المسؤول:** الأمر 04 / 05
- **الحالة:** Open

### BOU-020 — تفاوت توزيع السيناريوهات بين العوالم وهشاشة مطابقة التبرير بالـregex
- **النوع:** مؤكدة
- **الخطورة:** Low
- **الملفات المتأثرة:** `src/data/scenarios/*`، `src/engines/scoringEngine.ts` (سطور 124–158)
- **الدليل البرمجي:** توزيع السيناريوهات: `professional: 6`, `family: 5`, `daily: 5`, `strategic: 5`, `philosophy: 4`. وتقييم التبرير النصي يعتمد regex كلمات مفتاحية فقط.
- **التأثير على المستخدم:** قد يكسب المستخدم نقاطًا لكتابة كلمات مفتاحية دون استدلال حقيقي، أو يجد محتوى أقل في عالم الفلسفة.
- **التأثير على المنظومة:** جودة التقييم التربوي وتوازن المحتوى.
- **الحل المقترح:** توضيح أن تحليل التبرير "مؤشر إشارات لغوية أولي"، وموازنة عالم الفلسفة مستقبلًا.
- **تحديث الأمر 08 (عزل regex وتنفيذ المحرك الدلالي):** أُنشئ محرك التحليل الدلالي النقي `src/engines/semanticReasoningEngine.ts`، ومسار الخادم `POST /api/reasoning/analyze` (`server/reasoningProvider.ts` عبر `gemini-helium` و`store: false`)، مع التحقق الصارم من المقتطفات الحرفية ورفض الحقول المجهولة والمؤشرات غير المسموحة والمصطلحات التشخيصية. عُزلت `evaluateWrittenJustification` القديمة تمامًا عن القياس المعرفي للأمرين `07` و`08` وعُرضت كملحوظة تاريخية غير معرفية فقط. نجح التحقق الهندسي (`12/12` ملفًا، `126/126` اختبارًا)، بينما أعاد اختبار التشغيل الحي `504 TIMEOUT` بعد `25s` دون fallback مزيّف. **ملاحظة:** لا يزال تفاوت عدد السيناريوهات بين العوالم (`philosophy: 4`) خارج نطاق الأمر `08`.
- **أمر التطوير المسؤول:** الأمر 08 (التحليل الدلالي — التحقق الحي معلّق) · موازنة العوالم لاحقًا
- **الحالة:** Partially Resolved (Engineered & Mock-Verified; Live Provider Pending)

### BOU-021 — غياب مستودع Git لتتبع التغييرات وإرجاعها بأمان
- **النوع:** مؤكدة
- **الخطورة:** Low
- **الملف المتأثر:** جذر المشروع
- **الدليل البرمجي:** `git status -s` أعاد `fatal: not a git repository`.
- **التأثير على المستخدم:** لا يوجد.
- **التأثير على المنظومة:** يصعّب إنشاء نقاط استرجاع (tags/commits) ومقارنة التغييرات (`git diff`).
- **الحل المقترح:** تهيئة Git أو حفظ أرشيف `tar.gz` دوري لخط الأساس خارج مجلد `node_modules`/`dist`.
- **أمر التطوير المسؤول:** إجراء إداري عند تفعيل بيئة Git
- **الحالة:** Open

---

### BOU-022 — خلط `requestedAdditionalInfo` (الاستقصاء الإيجابي) مع `requestedAssistance` (طلب المساعدة/التلميح)
- **النوع:** مؤكدة (اكتُشفت وأُصلحت في الأمر `05-A`)
- **الخطورة:** Medium
- **الملف المتأثر:** `src/services/evidenceTrackingService.ts:111`
- **الدليل البرمجي:** كان `buildScenarioSkillEvidenceRecords` يسند `requestedAssistance: session.decisions.some((d) => d.requestedAdditionalInfo)`. طلب معلومات إضافية عن الموقف سلوك استقصائي إيجابي يُكافأ بـ `+4` في `scoringEngine.ts:147`، وليس طلب تلميح أو مساعدة لحل المهمة.
- **الإصلاح المنفذ في الأمر 05-A:** أُزيل هذا الخلط وأُضيف معامل اختياري `options?: { requestedAssistance?: boolean }`؛ يبقى الحقل `undefined` ما لم يُسجَّل حدث مساعدة صريح. تم التحقق في `tests/cognitive-framework-order05a.test.ts`.
- **أمر التطوير المسؤول:** الأمر 05-A
- **الحالة:** Resolved (Verified)

### BOU-023 — حذف FIFO صامت عند تجاوز حدود الاحتفاظ الأربعة يؤدي إلى مراجع يتيمة وانحراف رصيد XP
- **النوع:** مؤكدة (مثبتة باختبار `tests/cognitive-framework-order05a.test.ts`)
- **الخطورة:** High
- **الملف المتأثر:** `src/services/evidenceTrackingService.ts:30-33, 262-265` (`appendWithCap`)
- **الدليل البرمجي:** عند تجاوز `activityRecords: 120` أو `evidenceRecords: 300` أو `patternObservations: 150` أو `xpTransactions: 150` تحذف `appendWithCap` أقدم السجلات عبر `slice(combined.length - cap)` بلا أرشفة.
- **الأثر الفعلي المثبت باختبار:**
  1. تسجيل 121 نشاطًا يحذف `act_1` فيترك الأدلة المرتبطة به كـ **مراجع يتيمة**.
  2. تسجيل 151 معاملة XP بقيمة 10 يُبقي مجموع السجل `1500` مقابل `1510` فعليًا (**انحراف رصيد XP**).
  3. تسجيل 121 جلسة سيناريو (726 دليلًا) يحذف أقدم الأدلة فيتعذر إعادة بناء `skillEvidenceCounts` (`121`) من `evidenceRecords` (`300`).
  4. **منع التكرار يظل ساريًا** للجلسات والألعاب لأن `processedSessionIds` و`processedMicroGameIds` غير مقيدتين بسقف.
- **المعالجة المؤقتة الآمنة:** عدم إلغاء السقوف عشوائيًا لحماية `localStorage` من الامتلاء، مع الإبقاء على `processedSessionIds` غير مقيدة وتوثيق الانحراف بوضوح.
- **تحديث الأمر 06 (حماية التقييم الأولي فقط):** عُزلت جلسات التقييم الأولي واستجاباتها وأدلتها الأساسية في `profile.baselineAssessment` (`ProtectedBaselineStore`) **خارج** مصفوفات `appendWithCap`؛ وأثبت اختبار `tests/baseline-assessment-order06.test.ts` (الرحلة الخامسة) بقاء خط الأساس وأدلته سليمة بعد تجاوز `120` نشاطًا و`300` دليل و`150` معاملة XP.
- **تحديث الأمر 07 (رصد الأدلة اليتيمة على مستوى التقييم):** أُضيفت دالة `auditOrphanAndIncompleteEvidence` داخل `src/engines/evidenceScoringEngine.ts` لكشف `orphanActivityRefEvidenceIds` و`missingResponseRefEvidenceIds` وتباين `skillEvidenceCounts` ووسم النتيجة بـ`partialRebuildOnly: true` دون حذف الأدلة المتبقية. **تظل `BOU-023` مفتوحة** للاحتفاظ والأرشفة العامة للأنشطة في الأوامر `54–56`.
- **تحديث الأمر 08 (حماية سجلات التحليل الدلالي):** أُضيف مخزن `profile.reasoningAnalyses` (`ProtectedReasoningStore`) **خارج** مصفوفات `appendWithCap` لحماية النص الأصلي وسجلات التحليل الدلالي من الحذف الصامت FIFO. **تظل `BOU-023` مفتوحة** للاحتفاظ والأرشفة العامة للأنشطة في الأوامر `54–56`.
- **أمر التطوير المسؤول:** الأوامر 54–56 (الأرشفة والترحيل إلى مخزن دائم)
- **الحالة:** Open (Exposed, Audited in Order 07; Baseline Protected in Order 06; Reasoning Analyses Protected in Order 08)

### BOU-024 — استمرار مزج نتيجة `impulse_radar` في `cumulativeSkillScores.critical_thinking` رغم وسم `legacy_unvalidated_mapping`
- **النوع:** مؤكدة (موثقة في الأمر `05-A`)
- **الخطورة:** High
- **الملف المتأثر:** `src/services/storageService.ts:526-533, 582-586` و`src/engines/microGameEngine.ts:31`
- **الدليل البرمجي:** رغم أن `evidenceTrackingService.ts:197` يسم الدليل بـ `mappingStatus: 'legacy_unvalidated_mapping'`، لا تزال `recordMicroGameResult` تمزج `result.score` مباشرة في `cumulativeSkillScores.critical_thinking` (`100%` لأول قراءة ثم `0.8/0.2`) وترفع `skillEvidenceCounts.critical_thinking += 1`. وبالتالي 3 جولات من `impulse_radar` تكفي لترقية `critical_thinking` إلى حالة `MEASURED`.
- **تحديث الأمر 06 (عزل التقييم الأولي فقط):** محرك وتقرير التقييم الأولي (`baselineAssessmentEngine.ts`) لا يقرآن `cumulativeSkillScores` أو `skillEvidenceCounts` أو `behavioralTelemetry` أو `XP` أو `SelfAssessment`؛ وأثبت اختبار `tests/baseline-assessment-order06.test.ts` أن ثلاث نتائج مرتفعة في `impulse_radar` (`98`) لا تغيّر خط الأساس إطلاقًا مع الإبقاء على بيانات الألعاب الأصلية.
- **تحديث الأمر 07 (إصلاح جميع مسارات القياس):** أُوقف تأثير جميع الألعاب المصغرة (`impulse_radar`, `stakeholder_matrix`, `fact_filter`) على `cumulativeSkillScores` و`skillEvidenceCounts` و`cognitiveAssessmentStatus` في **كلا المسارين**: `src/services/storageService.ts` (`recordMicroGameResult`) و`src/services/legacyMigrationService.ts` (`migrateLegacyProfile`)، مع استبعاد `microgame_indirect` من المحرك المركزي `evidenceScoringEngine.ts` والحفاظ الكامل على البيانات الخام و`behavioralTelemetry` و`XP`. (إعادة تصميم الألعاب نفسها تبقى مؤجلة للأوامر `30–36`). تم التحقق في `tests/cognitive-scoring-order07.test.ts` و`tests/data-integrity-order03.test.ts` و`tests/legacy-migration-order03a.test.ts`.
- **أمر التطوير المسؤول:** الأمر 07 (إغلاق مسار القياس غير المبرر) · الأوامر 30–36 (إعادة تصميم الألعاب)
- **الحالة:** Resolved (Measurement Paths Fixed & Verified in Order 07; Game Redesign Deferred to 30–36)
