# قاموس البيانات المركزي — بوصلة (BOUSALAH 2.0)

> يتطابق هذا القاموس مباشرة مع الشفرة المصدرية في `src/types/bousalah.ts`, `src/core/evidenceModel.ts`, `src/core/dateTime.ts`, `src/core/constants.ts`, و`src/core/validation.ts`.

---

## 1. الكيان: `UserProfile` (ملف المستخدم المحلي)

| الاسم البرمجي | الاسم العربي | الوصف | النوع | القيم المسموحة | يقبل `null` | القيمة الابتدائية | المصدر | الجهة المحدّثة | قواعد التحقق | أصلي/مشتق | PII | يحتاج ترحيلًا مستقبلًا |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `id` | معرف المستخدم المحلي | معرف مستقر غير مرتبط بالاسم | `string` | regex `[a-zA-Z0-9_-]` بلا `@` | لا | `'user_default'` | النظام | `createDefaultProfile` | `isValidEntityId` | أصلي | لا | نعم (ربط بـ`auth.users.id`) |
| `schemaVersion` | إصدار مخطط البيانات | يحدد بنية الملف المحلي | `number?` | `1` أو `2` | لا | `2` | النظام | `storageService` | integer `1..2` | حوكمة | لا | نعم |
| `name` | الاسم | اسم المستخدم الاختياري | `string` | نص حر | لا | `''` | المستخدم | `LandingAndOnboarding` / `Profile` | لا يدخل في IDs | أصلي | **نعم** | نعم |
| `email` | البريد الإلكتروني | بريد اختياري محلي | `string` | نص حر | لا | `''` | المستخدم | `LandingAndOnboarding` / `Profile` | لا يدخل في IDs | أصلي | **نعم** | نعم |
| `roleTitle` | المسمى/الدور | وصف اختياري | `string` | نص حر | لا | `''` | المستخدم | `Profile` | — | أصلي | **نعم** | نعم |
| `onboardingCompleted` | حالة التهيئة | هل أتم المستخدم الإعداد | `boolean` | `true/false` | لا | `false` | النظام | `LandingAndOnboarding` | boolean | أصلي | لا | لا |
| `preferences` | التفضيلات | العوالم/الصعوبة/الدقائق/الأهداف | `object` | `WorldId[]`, `1..5`, minutes, `string[]` | لا | `{[], 3, 10, []}` | المستخدم | `Profile` / `Onboarding` | تحقق القيم المسموحة | أصلي | لا | لا |
| `identityLink` | مرجع الربط المستقبلي | يفصل المحلي عن المصادقة | `AuthLinkReference?` | `'local_only' \| 'linked_account'` | `externalAuthUserId: null` | `{local_only, null}` | النظام | الأمر `55` مستقبلًا | — | أصلي | لا | نعم |
| `xp` | نقاط التحفيز | رصيد نقاط الرحلة التحفيزي | `number` | `≥ 0` | لا | `0` | النظام | `storageService` | finite `>= 0` | تجميعي | لا | نعم (إلى `xpLedger` في `51`) |
| `level` | مستوى الرحلة | مستوى تحفيزي مشتق من XP | `number` | `1..7` | لا | `1` | النظام | `resolveLevelFromXp` | integer `>= 1` | مشتق | لا | لا |
| `levelTitle` | لقب المستوى | اسم المستوى التحفيزي | `string` | من `BOUSALAH_LEVELS` | لا | `'الملاحظ'` | النظام | `resolveLevelFromXp` | — | مشتق | لا | لا |
| `streakDays` | الاستمرارية اليومية | أيام النشاط المؤهل المتتالية | `number` | integer `≥ 0` | لا | `0` | النظام | `computeNextStreakDays` | finite integer `>= 0` | مشتق/تجميعي | لا | لا |
| `lastActiveDate` | آخر يوم نشاط مؤهل | يوم تقويمي لآخر نشاط فعلي | `CalendarDate \| null` | `YYYY-MM-DD` أو `null` | **نعم** | `null` | النظام | `saveProfile({markActivity:true})` | `isValidCalendarDate` | أصلي | لا | لا |
| `cognitiveAssessmentStatus` | حالة القياس الكلي | حالة توفر الأدلة المعرفية | `MeasurementStatus?` | `UNMEASURED \| PRELIMINARY \| MEASURED` | لا | `'UNMEASURED'` | النظام | `resolveAssessmentStatus` | Allowlist | مشتق | لا | لا |
| `completedScenarioIds` | السيناريوهات المكتملة | قائمة المعرفات | `string[]` | معرفات سيناريوهات | لا | `[]` | النظام | `recordCompletedScenarioImpact` | — | تجميعي | لا | لا |
| `completedLessonIds` | الدروس المكتملة | قائمة الدروس المقروءة | `string[]` | معرفات دروس | لا | `[]` | النظام | `completeLesson` | لا يعني إتقانًا | تجميعي | لا | نعم (الأمر `25–29`) |
| `completedExerciseIds` | تدريبات المختبر المكتملة | قائمة التدريبات | `string[]` | معرفات تدريبات | لا | `[]` | النظام | `completeExercise` | — | تجميعي | لا | لا |
| `unlockedAchievementIds` | الأوسمة المفتوحة | معرفات الأوسمة | `string[]` | من `ACHIEVEMENTS_CATALOG` | لا | `[]` | النظام | `saveProfile` | بلا تكرار | تجميعي | لا | نعم (الأمر `51`) |
| `processedSessionIds` | الجلسات المعالجة | حارس منع التكرار | `string[]?` | معرفات جلسات فريدة | لا | `[]` | النظام | `recordCompletedScenarioImpact` | `findDuplicateIds` | حوكمة | لا | لا |
| `processedMicroGameIds` | الألعاب المعالجة | حارس منع التكرار | `string[]?` | معرفات محاولات فريدة | لا | `[]` | النظام | `recordMicroGameResult` | `findDuplicateIds` | حوكمة | لا | لا |
| `cumulativeSkillScores` | درجات المهارات التراكمية | متوسط متحرك للمهارات الست | `Record<CognitiveSkillId, SkillScoreValue>` | `0..100` أو `null` | **نعم** | جميعها `null` | النظام | `storageService` | `isNullableFiniteScore` | مشتق | لا | نعم (الأمر `07`) |
| `skillEvidenceCounts` | عدد أدلة كل مهارة | عدد القراءات الفعلية | `Record<CognitiveSkillId, number>?` | integer `≥ 0` | لا | جميعها `0` | النظام | `storageService` | integer `>= 0` | مشتق | لا | لا |
| `skillHistory` | سجل تقارير السيناريوهات | لقطات تاريخية لكل سيناريو | `array` | تاريخ/جلسة/سيناريو/درجات | لا | `[]` | النظام | `recordCompletedScenarioImpact` | — | أصلي | لا | نعم |
| `patternCounts` | عدادات الأنماط | عدد الإشارات التراكمية | `Record<ThinkingPatternType, number>` | integer `≥ 0` | لا | جميعها `0` | النظام | `storageService` | integer `>= 0` | مشتق | لا | نعم (الأمر `09`) |
| `behavioralTelemetry` | قياسات الألعاب المصغرة | ملخص خام لأداء الألعاب | `BehavioralTelemetryProfile?` | أزمنة/دقة/نتائج | حقولها تقبل `null` | `undefined` | النظام | `recordMicroGameResult` | — | أصلي+مشتق | لا | نعم (`30–36`) |
| `legacyUnverifiedSnapshot` | لقطة بيانات قديمة معزولة | قيم قديمة غير موثقة | `LegacyUnverifiedSnapshot?` | `proven_fabricated \| mixed_rebuilt \| unverified_isolated` | لا | `undefined` | الترحيل | `legacyMigrationService` | لا تدخل في القياس | لقطة قديمة | لا | تبقى للتدقيق |
| `activityRecords` | سجل الأنشطة الموحد | الأنشطة المكتملة (حد 120) | `ActivityRecord[]?` | Discriminated Union | لا | `[]` | النظام | `storageService` / `useUserWorkspace` | `validateActivityRecord` | أصلي | لا | نعم (Supabase) |
| `evidenceRecords` | سجل الأدلة المعرفية | أدلة مفصلة قابلة للتتبع (حد 300) | `CognitiveEvidence[]?` | عقد `CognitiveEvidence` | لا | `[]` | النظام | `storageService` | `validateCognitiveEvidence` | أصلي | لا | نعم (Supabase) |
| `patternObservations` | ملاحظات الأنماط | إشارات مؤيدة/مضادة (حد 150) | `PatternObservation[]?` | عقد `PatternObservation` | لا | `[]` | النظام | `storageService` | `status` مسموح | أصلي | لا | نعم (الأمر `09`) |
| `xpTransactions` | سجل معاملات XP | تبرير كل زيادة نقاط (حد 150) | `XpTransaction[]?` | عقد `XpTransaction` | لا | `[]` | النظام | `storageService` / `useUserWorkspace` | `idempotencyKey` | أصلي | لا | نعم (الأمر `51`) |
| `selfAssessment` | التقييم الذاتي الاختياري | إجابات المستخدم عن عاداته (منفصل عن الأداء) | `SelfAssessmentRecord?` | `rarely \| sometimes \| often \| always` | لا | `undefined` | المستخدم | `baselineAssessmentService` | لا يُدمج بالأداء | أصلي | لا | نعم (الأمر `54–56`) |
| `baselineAssessment` | المخزن المحمي للتقييم الأولي | الجلسات والأدلة الأساسية المحمية من FIFO (`BOU-023`) | `ProtectedBaselineStore?` | `sessions`, `activeSessionId`, `originalBaselineSessionId`, `protectedEvidence` | `activeSessionId`/`originalBaselineSessionId` تقبل `null` | `undefined` | النظام | `baselineAssessmentService` | `persistProfileStrict` | أصلي | لا | نعم (الأمر `54–56`) |

---

## 2. الكيان: `ActivityRecord` (سجل النشاط الموحد — Discriminated Union)

- **الحقول المشتركة:** `activityId` (أصلي، `act_*`)، `userId` (أصلي، غير PII)، `activityType` (8 أنواع)، `contentId`، `contentVersion`، `status` (`NOT_STARTED | IN_PROGRESS | COMPLETED | ABANDONED | INVALIDATED`)، `sourceType` (`EvidenceSourceType`)، `startedAt?` (`IsoTimestamp`)، `completedAt?` (`IsoTimestamp` إلزامي عند `COMPLETED`)، `idempotencyKey`، `resultRef`.
- **الأنواع الحالية النشطة:** `scenario_completed`, `lesson_completed`, `exercise_completed`, `microgame_completed`.
- **الأنواع التأسيسية الجاهزة للتوسع:** `daily_triad_completed`, `initial_assessment`, `real_world_review`, `spaced_review`.

---

## 3. الكيان: `CognitiveEvidence` (الدليل المعرفي)

| الحقل | الاسم العربي | النوع | القيم المسموحة / الوصف | يقبل `null` | أصلي/مشتق |
|---|---|---|---|---|---|
| `evidenceId` | معرف الدليل | `string` | `evd_*` فريد محليًا | لا | أصلي |
| `userId` | معرف المستخدم | `string` | غير PII | لا | أصلي |
| `skillId` | المهارة المستهدفة | `CognitiveSkillId` | 6 مهارات معتمدة | لا | أصلي |
| `activityId` | مرجع النشاط | `string` | `act_*` مرتبط | لا | أصلي |
| `sessionId` | مرجع الجلسة | `string?` | عند توفر جلسة | لا | أصلي |
| `decisionId` | مرجع القرار | `string?` | عند توفر قرار محدد | لا | أصلي |
| `sourceType` | مصدر الدليل | `EvidenceSourceType` | 10 مصادر مصنفة | لا | أصلي |
| `sourceContentId` | معرف المحتوى | `string` | معرف السيناريو/اللعبة | لا | أصلي |
| `sourceContentVersion` | إصدار المحتوى | `string` | أو `'LEGACY_UNKNOWN'` | لا | أصلي |
| `observedAt` | وقت الرصد | `IsoTimestamp` | ISO-8601 UTC | لا | أصلي |
| `measurementValue` | قيمة القياس | `number` | finite `[0, 100]` أو `[0, 4]` مع `rubric_level_0_4` | لا | أصلي |
| `measurementScale` | مقياس القياس | `'0_100' \| 'rubric_level_0_4'` | ثابت صريح (دون تحويل المستويات لمئوي) | لا | أصلي |
| `assessmentMethod` | طريقة التقييم | `string` | اسم قاعدة الحساب | لا | أصلي |
| `assessmentVersion` | إصدار قواعد التقييم | `string` | مثل `'0.3.1'` | لا | أصلي |
| `evidenceStatus` | حالة الدليل | `string` | `PRELIMINARY \| MEASURED \| LEGACY_UNVERIFIED` | لا | أصلي |
| `mappingStatus` | درجة مباشرة الارتباط | `EvidenceMappingStatus` | `direct_rubric \| broad_rubric_estimate \| legacy_unvalidated_mapping` | لا | أصلي |
| `indicatorId` | معرف المؤشر الفرعي | `CognitiveIndicatorId?` | `LA-01..FL-05` (اختياري، لا يُخمن تاريخيًا) | اختياري | أصلي |
| `requestedAssistance` | طلب مساعدة/تلميح فعلي | `boolean?` | `true/false` عند حدث مساعدة صريح فقط (منفصل عن `requestedAdditionalInfo` — `BOU-022`) | اختياري | أصلي |

---

## 4. الكيان: `ScenarioSession` و`DecisionRecord`

- **`ScenarioSession`:** `id` (`sess_*`), `scenarioId`, `scenarioVersion?` (`'2026.12.1'`), `userId?`, `worldId`, `status` (`in_progress | completed`), `currentNodeId`, `visitedNodeIds`, `acquiredInfoIds`, `decisions`, `startedAt`, `completedAt?`, `endingId?`, `finalDecisionQuality?`, `finalOutcomeQuality?`, `finalSkillScores?`, `engineVersion?` (`'0.4.0'`), `assessmentVersion?` (`'0.3.1'`), `idempotencyKey?`, `attemptNumber`.
- **`DecisionRecord`:** `decisionId?` (`dec_*`), `nodeId`, `stageTitle`, `optionId`, `optionLabel`, `optionPhilosophy`, `availableOptionIds?`, `assessmentVersion?`, `justificationText?` (**نص حر شخصي**)، `requestedAdditionalInfo`, `timestamp`, `decisionQuality`, `outcomeQuality`, `skillScores`, `immediateStrength`, `immediateImprovement`, `justificationBonus?`.

---

## 5. الكيان: `PatternObservation`, `XpTransaction`, و`AiGenerationMetadata`

- **`PatternObservation`:** `observationId` (`patobs_*`), `userId`, `patternId`, `sourceType`, `activityId`, `sessionId?`, `decisionId?`, `observedAt`, `polarity` (`supporting | counter`), `detectionRulesVersion`, `status` (`recorded | legacy_unverified | invalidated`).
- **`XpTransaction`:** `transactionId` (`xptx_*`), `userId`, `sourceType` (`scenario_completion | achievement_reward | microgame_completion | daily_triad_bonus | lesson_completion | exercise_completion | legacy_adjustment`), `amount`, `reason`, `activityId?`, `grantedAt`, `idempotencyKey`.
- **`AiGenerationMetadata`:** `generationId`, `source` (`static_foundational | gemini_ai | procedural_fallback | legacy_unknown`), `provider?`, `modelVersion?`, `promptVersion?`, `validationStatus`, `contentVersion`, `generatedAt?` (لا يخزن مفاتيح API ولا PII خام).


## تحديث الأمر 07 — مصطلحات التقييم الجديدة
- `SCORING_POLICY_VERSION`: إصدار سياسة التقييم (`1.0.0`).
- `PerformanceMode`: `recognition | selection | explanation | generation | application | revision | transfer`.
- `EvidenceSufficiencyStatus`: `NO_EVIDENCE | LIMITED | DEVELOPING | SUFFICIENT_FOR_TRAINING`.
- `EvidenceGroup`: مجموعة تربط مؤشرات متعددة صادرة عن استجابة واحدة (`independentResponseUnitCount: 1`).
- `DecisionOutcomeQuadrant`: الأرباع الأربعة لفصل جودة العملية عن النتيجة.
- `OrphanEvidenceAudit`: تدقيق الأدلة اليتيمة ونقص السجلات (`BOU-023`).
