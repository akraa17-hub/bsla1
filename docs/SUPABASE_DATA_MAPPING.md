# خريطة توافق نموذج البيانات الموحد مع Supabase — بوصلة (BOUSALAH 2.0)

- **الحالة:** توثيق تخطيطي فقط (Supabase **غير مفعّل** في الأمر 04 — مؤجل للأمرين `54–55`)
- **التاريخ:** 2026-12-21
- **المرجع المقارَن:** `supabase/schema.sql` مقابل نموذج البيانات الموحد (`src/types/bousalah.ts`, `src/core/evidenceModel.ts`)

---

## 1. مقارنة الكيانات المحلية والجداول السحابية

| الكيان المحلي | الجدول الموجود في `supabase/schema.sql` | الجدول السحابي المقترح / التعديل | المفتاح الأساسي (PK) | العلاقات الخارجية (FK) | ملاحظات التوافق والحقول الحساسة |
|---|---|---|---|---|---|
| `UserProfile` (هوية وتفضيلات) | `public.profiles` | تعديل القيم الافتراضية الخاطئة | `id UUID` | `auth.users(id)` | **عيب في SQL الحالي:** `streak_days DEFAULT 1`, `last_active_date DEFAULT CURRENT_DATE`, `role_title DEFAULT 'ممارس...'` — يجب تصفيرها (`0`, `NULL`, `''`). بيانات PII: `name`, `email`, `role_title`. |
| `WorldDefinition` | `public.worlds` | تفعيل RLS للقراءة العامة | `id TEXT` | — | محتوى عام (ينقصه RLS في SQL الحالي). |
| `Scenario` | `public.scenarios` | إضافة `content_version`, `generation_source`, `generation_meta` | `id TEXT` | `world_id -> worlds(id)` | يحتاج دعم السيناريوهات المولّدة (`owner_user_id NULLABLE`). |
| `ScenarioNode` / `Option` / `Ending` | `scenario_nodes`, `scenario_options`, `scenario_endings` | تفعيل RLS للقراءة العامة | مركب / `id TEXT` | `scenario_id -> scenarios(id)` | مطابقة للبنية الحالية. |
| `ScenarioSession` | `public.scenario_sessions` | إضافة `scenario_version`, `engine_version`, `assessment_version`, `idempotency_key UNIQUE` | `id TEXT` | `user_id`, `scenario_id`, `world_id` | يمنع تكرار إكمال الجلسة عبر قيد `UNIQUE` سحابي. |
| `DecisionRecord` | `decision_history` + `decision_justifications` + `decision_scores` | إضافة `available_option_ids`, `assessment_version`, `decision_id TEXT` | `decision_id TEXT` / `UUID` | `session_id`, `user_id` | `justification_text` نص حر خاص بالمستخدم (لا يظهر في السجلات العامة). |
| `cumulativeSkillScores` | `public.skill_scores` | **عيب حرج:** `DEFAULT 65` للمهارات الست | `user_id UUID` | `profiles(id)` | يجب تغييرها إلى `NULL` (`UNMEASURED`) وإضافة `skill_evidence_counts` + `cognitive_assessment_status`. |
| `skillHistory` | `public.skill_history` | إضافة `assessment_version` | `UUID` | `user_id`, `session_id`, `scenario_id` | قيمة لقطة تاريخية. |
| `ActivityRecord` **(جديد)** | **غير موجود** | `public.activity_records` | `activity_id TEXT` | `user_id -> profiles(id)` | `UNIQUE (user_id, idempotency_key)` لمنع السباق بين علامات التبويب والأجهزة. |
| `CognitiveEvidence` **(جديد)** | **غير موجود** | `public.cognitive_evidence` | `evidence_id TEXT` | `user_id`, `activity_id`, `session_id?` | يخزن `source_type`, `mapping_status`, `assessment_version`, `measurement_value [0..100]`. |
| `MicroGameTelemetryResult` **(جديد)** | **غير موجود** | `public.microgame_attempts` | `id TEXT` | `user_id`, `activity_id?` | يخزن النتائج الخام منفصلة عن `cognitive_evidence`. |
| `PatternObservation` **(جديد)** | **غير موجود** | `public.pattern_observations` | `observation_id TEXT` | `user_id`, `activity_id`, `session_id?` | يدعم `polarity (supporting/counter)`. |
| `XpTransaction` **(جديد)** | **غير موجود** | `public.xp_transactions` | `transaction_id TEXT` | `user_id`, `activity_id?` | `UNIQUE (user_id, idempotency_key)` (دفتر النقاط في الأمر `51`). |
| `LegacyUnverifiedSnapshot` | **غير موجود** | `public.legacy_profile_snapshots` | `user_id UUID` | `profiles(id)` | لعزل البيانات المحلية القديمة عند الترحيل السحابي. |
| `AchievementDefinition` / `user_achievements` | موجودان | موجودان (متوافقان) | `id TEXT` / `(user_id, achievement_id)` | `profiles(id)`, `achievements(id)` | يحتاج RLS للقراءة العامة على `achievements`. |
| `AcademyLesson` / `ThinkingExercise` | موجودان | تفعيل RLS للقراءة العامة | `id TEXT` | — | محتوى عام. |
| `user_progress` | موجود | مشتق/تجميعي مع فصل `completed_lessons` عن الإتقان | `user_id UUID` | `profiles(id)` | `pattern_counts` يصبح قيمة مشتقة من `pattern_observations`. |

---

## 2. متطلبات الترحيل والأمان المستقبلية (الأمران `54–55` و`57`)

1. **إزالة القيم الافتراضية المزروعة** من `supabase/schema.sql` (`DEFAULT 65`, `streak_days DEFAULT 1`, `CURRENT_DATE`, `role_title DEFAULT ...`).
2. **تفعيل Row Level Security (RLS)** على جداول المحتوى العامة (`worlds`, `scenarios`, `scenario_nodes`, `scenario_options`, `scenario_endings`, `achievements`, `academy_lessons`, `thinking_exercises`) بسياسات قراءة عامة صريحة (`SELECT USING (true)`).
3. **سياسات المستخدم:** جميع جداول المستخدم الجديدة (`activity_records`, `cognitive_evidence`, `microgame_attempts`, `pattern_observations`, `xp_transactions`, `legacy_profile_snapshots`) تُقفل بـ`auth.uid() = user_id`.
4. **ربط الهوية المحلية (`identityLink`):** عند تسجيل المستخدم لأول مرة في الأمر `55`، يُنشأ ربط آمن بين `local userId` و`auth.users.id` مع ترحيل البيانات المحلية دون حذفها أو ترقية `legacy_unverified` إلى أدلة معتمدة.
5. **قيود منع التكرار الذرية:** استخدام `UNIQUE (user_id, idempotency_key)` على `activity_records` و`xp_transactions` و`scenario_sessions` لحل محدودية `localStorage` بين الأجهزة وعلامات التبويب.
