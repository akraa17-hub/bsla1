# نموذج البيانات الموحد — بوصلة (BOUSALAH 2.0)

- **الحالة:** معتمد ومنفذ ضمن الأمر 04 (إضافات متوافقة رجعيًا)
- **التاريخ:** 2026-12-21
- **إصدار مخطط البيانات (`CURRENT_DATA_SCHEMA_VERSION`):** `2` (لم يُرفع لأن الحقول الجديدة اختيارية ومتوافقة بالكامل مع بيانات الإصدار 2)
- **الإصدارات المستقلة (`src/core/constants.ts`):**
  - `CURRENT_DATA_SCHEMA_VERSION = 2` (مخطط التخزين المحلي)
  - `CONTENT_BASELINE_VERSION = '2026.12.1'` (المحتوى التأسيسي)
  - `ENGINE_VERSION = '0.4.0'` (محركات التشغيل)
  - `ASSESSMENT_RULES_VERSION = '0.3.1'` (قواعد التقييم)
  - `APPLICATION_VERSION = '2.0.0-alpha'` (نسخة التطبيق)
  - `LEGACY_UNKNOWN_VERSION = 'LEGACY_UNKNOWN'` (وسم البيانات التاريخية مجهولة الإصدار)

---

## 1. المجالات المنطقية العشرة

| المجال | الكيانات الفعلية | حالة التنفيذ |
|---|---|---|
| أ. الهوية والتفضيلات | `UserProfile` (`id`, `name`, `email`, `roleTitle`, `preferences`, `identityLink`) | مستخدم فعليًا |
| ب. المهارات والأدلة المعرفية | `CognitiveEvidence`, `cumulativeSkillScores`, `skillEvidenceCounts`, `cognitiveAssessmentStatus` | مستخدم فعليًا (مع تمييز `mappingStatus`) |
| ج. السيناريوهات والجلسات | `Scenario`, `ScenarioNode`, `ScenarioOption`, `ScenarioEnding`, `ScenarioSession`, `DecisionRecord` | مستخدم فعليًا |
| د. التعلم والإتقان | `AcademyLesson`, `ThinkingExercise`, `completedLessonIds`, `completedExerciseIds` | مستخدم فعليًا (الإتقان مؤجل إلى `25–29`) |
| هـ. التدريب والألعاب المصغرة | `MicroGameTelemetryResult`, `BehavioralTelemetryProfile` | مستخدم فعليًا (بنك التحديات مؤجل إلى `30–36`) |
| و. أنماط التفكير | `PatternObservation`, `patternCounts`, `DetectedThinkingPattern` | عقد مفعَّل عند إكمال السيناريو (إعادة هندسة الكشف في `09`) |
| ز. التحفيز والإنجازات | `xp`, `level`, `streakDays`, `unlockedAchievementIds`, `XpTransaction` | تأسيسي متصل (دفتر التحفيز الكامل في `51`) |
| ح. سجل الأنشطة | `ActivityRecord` (Discriminated Union) | مستخدم فعليًا للسيناريو/الدرس/التمرين/الألعاب |
| ط. بيانات الذكاء الاصطناعي | `AiGenerationMetadata`, `generationContext` | عقد تأسيسي (منظومة AI الكاملة في `20`) |
| ي. حوكمة البيانات والترحيل | `schemaVersion`, `processedSessionIds`, `processedMicroGameIds`, `legacyUnverifiedSnapshot` | مستخدم فعليًا |

---

## 2. مخطط العلاقات بين الكيانات (ERD — Mermaid)

```mermaid
erDiagram
    USER_PROFILE ||--o{ SCENARIO_SESSION : "يخوض"
    USER_PROFILE ||--o{ ACTIVITY_RECORD : "ينجز"
    USER_PROFILE ||--o{ COGNITIVE_EVIDENCE : "يتراكم له"
    USER_PROFILE ||--o{ PATTERN_OBSERVATION : "تُسجل له"
    USER_PROFILE ||--o{ XP_TRANSACTION : "يكسب"
    USER_PROFILE ||--o{ MICROGAME_RESULT : "يسجل أداء خام"
    USER_PROFILE ||--o| LEGACY_UNVERIFIED_SNAPSHOT : "يعزل"

    SCENARIO ||--o{ SCENARIO_SESSION : "مرجع إصدار"
    SCENARIO_SESSION ||--o{ DECISION_RECORD : "يحتوي"
    ACTIVITY_RECORD ||--o{ COGNITIVE_EVIDENCE : "ينتج"
    ACTIVITY_RECORD ||--o{ PATTERN_OBSERVATION : "يرتبط بـ"
    ACTIVITY_RECORD ||--o{ XP_TRANSACTION : "مبرر منح"
    DECISION_RECORD ||--o{ PATTERN_OBSERVATION : "مصدر"
    MICROGAME_RESULT ||--o| ACTIVITY_RECORD : "ينشئ"
    MICROGAME_RESULT ||--o| COGNITIVE_EVIDENCE : "رابط قديم غير مباشر"
```

---

## 3. مصادر الحقيقة (Source of Truth) وتصنيف البيانات

| المؤشر / السجل | التصنيف (`DataOriginClass`) | مصدر الحقيقة | طريقة التحديث / إعادة البناء |
|---|---|---|---|
| `ScenarioSession` + `DecisionRecord` | `source_record` | `bousalah_sessions_map_v1_<userId>` | يُكتب عبر `saveUserSession`؛ الجلسة المكتملة لا تُعدَّل صمتًا |
| `ActivityRecord` | `source_record` | `profile.activityRecords` (حد أقصى 120) | يُضاف مع `idempotencyKey` عند الإكمال الفعلي |
| `CognitiveEvidence` | `source_record` | `profile.evidenceRecords` (حد أقصى 300) | يُنشأ من تقارير السيناريوهات والألعاب (موسوم بـ`mappingStatus`) |
| `PatternObservation` | `source_record` | `profile.patternObservations` (حد أقصى 150) | يُنشأ عند خيار يحتوي `patternSignal` |
| `MicroGameTelemetryResult` | `source_record` | `behavioralTelemetry.recentResults` (حد أقصى 12) | يُحفظ خامًا مستقلًا عن القياس المعرفي المشتق |
| `XpTransaction` | `source_record` | `profile.xpTransactions` (حد أقصى 150) | يُضاف عند السيناريو/الإنجاز/الدرس/التمرين/اللعبة |
| `cumulativeSkillScores` | `derived_value` | مشتق من أدلة الجلسات/الألعاب | متوسط متحرك (`EMA`) — أول دليل مباشر بلا مزج مع `70` |
| `skillEvidenceCounts` | `derived_value` | مشتق من عدد الأدلة | يُزاد +1 عند كل دليل جديد غير مكرر |
| `patternCounts` | `derived_value` | تجميعي من `patternObservations`/الجلسات | قابل لإعادة البناء من الجلسات الموثقة |
| `xp`, `level`, `streakDays` | `cached_projection` | مشتقة من الأنشطة والمعاملات | تُحدّث عبر `saveProfile` (`computeNextStreakDays`) |
| `legacyUnverifiedSnapshot` | `legacy_snapshot` | ناتج ترحيل v1→v2 | معزول للشفافية فقط ولا يدخل في القياس النشط |

---

## 4. سياسة المعرفات والتواريخ والتحقق

- **المعرفات (`src/core/idGenerator.ts`):** `crypto.randomUUID()` أولًا ← `crypto.getRandomValues` ← بديل تسلسلي زمني. خالية من البريد الإلكتروني أو الاسم الشخصي، مع إقرار صريح بأن التفرد العالمي المطلق عبر أجهزة متعددة يتطلب قيود قاعدة بيانات (الأمران `54–55`).
- **التواريخ (`src/core/dateTime.ts`):**
  - `IsoTimestamp`: لحظة UTC بصيغة ISO-8601 (`2026-12-21T09:54:28.279Z`).
  - `CalendarDate`: يوم تقويمي `YYYY-MM-DD` (UTC افتراضيًا مع دعم `timeZone` صريح).
  - وحدات رقمية صريحة: `DurationMs`, `DurationSeconds`, `DurationMinutes`, `ReactionTimeMs`.
- **التحقق أثناء التشغيل (`src/core/validation.ts`):** دوال تحقق نقية بلا مكتبات إضافية تفحص النطاق `[0, 100]`، `NaN`/`Infinity`، التواريخ، المعرفات المكررة، إصدارات المخطط، وتمنع ترقية `legacy_unverified` إلى `MEASURED`.

---

## 5. سياسة الخصوصية والحد الأدنى من البيانات

- **بيانات هوية شخصية (PII):** `name`, `email`, `roleTitle` فقط (غير مستخدمة في مفاتيح الجلسات أو الأدلة).
- **نصوص حرة شخصية:** `justificationText`, `userDilemmaBrief` — لا تُكتب في السجلات التشغيلية العامة (`console`/`server logs`).
- **إعادة الضبط (`resetAllUserData`):** تحذف ملف المستخدم والجلسات والسيناريوهات المولدة والنسخة الاحتياطية الخاصة به بالكامل.
- **الربط المستقبلي بالحساب الموثق (`identityLink`):** `{ identityScope: 'local_only' | 'linked_account', externalAuthUserId: string | null }` جاهز للأمر `55` دون تفعيل مصادقة حاليًا.

---

## 6. حدود `localStorage` والتوافق مع الترحيل السابق

- تحفظ `localStorage` نفس المفاتيح التراثية الستة (`bousalah_*_v1`) دون كسر أي بيانات حالية.
- السقوف (`120` نشاطًا / `300` دليل / `150` ملاحظة نمط / `150` معاملة XP) تحمي المساحة المحلية من النمو غير المحدود عبر حذف FIFO صامت (`appendWithCap`)، **مما يؤدي بعد التجاوز إلى مراجع يتيمة وانحراف مجموع `xpTransactions` عن `profile.xp` (`BOU-023`)**. يبقى منع تكرار الجلسات والألعاب ساريًا لأن `processedSessionIds` و`processedMicroGameIds` غير مقيدتين بسقف.
- أُضيف الحقل الاختياري `indicatorId?: CognitiveIndicatorId` على `CognitiveEvidence` ضمن الأمر `05-A` دون رفع `CURRENT_DATA_SCHEMA_VERSION` (`2`) ودون تخمين قيم للأدلة التاريخية، كما فُصل `requestedAssistance` عن `requestedAdditionalInfo` (`BOU-022`).
- الترحيل `v1 → v2` من الأمر `03-A` محفوظ بالكامل ولا يعيد ترقية القيم المعزولة إلى `evidenceRecords`.
- لا يمنع الحارس المحلي حالات السباق المتزامنة بين علامتي تبويب في المتصفح نفسه أو بين أجهزة مختلفة؛ هذا مؤجل إلى المزامنة السحابية والأرشفة (`54–56`).

---

## 7. ملحق الأمر 06 — التقييم الأولي المعرفي المحمي
- أُضيف الإصداران المستقلان `BASELINE_ASSESSMENT_VERSION = '1.0.0'` و`BASELINE_RUBRIC_VERSION = '1.0.0'` مع بقاء `CURRENT_DATA_SCHEMA_VERSION = 2` (توافق رجعي كامل).
- أُضيف حقلان اختياريان على `UserProfile`:
  - `selfAssessment?: SelfAssessmentRecord` — تقييم ذاتي منفصل تمامًا عن أدلة الأداء الموضوعي.
  - `baselineAssessment?: ProtectedBaselineStore` (`sessions`, `activeSessionId`, `originalBaselineSessionId`, `protectedEvidence`) — مخزن محمي **خارج** مصفوفات `appendWithCap` (`BOU-023`) يمثل مصدر الحقيقة الوحيد للتقييم الأولي وإعادة التقييم.
- وُسّع `CognitiveEvidence.measurementScale` ليدعم `'0_100' | 'rubric_level_0_4'` لتجنب تحويل المستويات الوصفية إلى نسب مئوية مصطنعة.



## تحديث الأمر 07 — عقود محرك التقييم القائم على الأدلة
- أُضيفت العقود المشتقة المستقلة في `src/core/scoringModel.ts` (مُعاد تصديرها من `src/core/types.ts`) دون رفع `CURRENT_DATA_SCHEMA_VERSION` (بقي `2`).
- أُضيف إصدار السياسة المستقل `SCORING_POLICY_VERSION = '1.0.0'` في `src/core/constants.ts`.
- أُضيفت حقول الإكمال الصريحة (`sessionCompletionStatus`, `assessmentCompletionStatus`, `isPartialReport`) على `BaselineAssessmentReport`.
