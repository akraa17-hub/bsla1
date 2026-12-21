# ADR-004: نموذج البيانات الموحد وهندسة الأدلة

- **الحالة:** معتمد ومنفذ ضمن الأمر 04
- **التاريخ:** 2026-12-21
- **الأوامر المرتبطة:** الأمر 04 (`Unified Data Model & Evidence Architecture`)
- **المشكلات المرتبطة:** `BOU-007` (إصلاح خطأ كتابي مؤكد في `daily_05`)، `BOU-010` (عقد تأسيسي `XpTransaction`)، `BOU-014` (خريطة توافق Supabase)، وخلل `streakDays` المكتشف عند مراجعة الأمر `03-A`.

## السياق
بعد إرساء نزاهة البيانات والترحيل الآمن (`03` / `03-A`)، احتاجت المنصة إلى نموذج بيانات موحد يفصل بين مجالات القياس السبعة، ويؤسس تتبعًا صريحًا لكل نشاط ودليل وملاحظة نمط ومعاملة نقاط، مع تصحيح خلل `streakDays` وعدم رفع إصدار المخطط دون حاجة.

## القرار المعماري
1. **إبقاء `CURRENT_DATA_SCHEMA_VERSION = 2` مع فصل الإصدارات الخمسة:**
   - جميع الإضافات في `UserProfile` (`identityLink`, `activityRecords`, `evidenceRecords`, `patternObservations`, `xpTransactions`) اختيارية ومتوافقة رجعيًا 100% مع ملفات الإصدار `2` الحالية، لذلك لم يُرفع رقم إصدار المخطط.
   - فُصلت ثوابت الإصدارات: `CONTENT_BASELINE_VERSION = '2026.12.1'`, `ENGINE_VERSION = '0.4.0'`, `ASSESSMENT_RULES_VERSION = '0.3.1'`, `APPLICATION_VERSION = '2.0.0-alpha'`, و`LEGACY_UNKNOWN_VERSION`.
2. **وحدات نواة نقية بدون مكتبات خارجية جديدة:**
   - `src/core/dateTime.ts`: سياسة التواريخ/الأوقات + حساب الاستمرارية اليومية النقي (`computeNextStreakDays`).
   - `src/core/idGenerator.ts`: مولّد معرفات غير شخصية (`crypto.randomUUID()` أولًا) لـ`14` كيانًا.
   - `src/core/evidenceModel.ts`: عقود `ActivityRecord` (Discriminated Union + انتقالات حالات)، `CognitiveEvidence`, `PatternObservation`, `XpTransaction`, `AiGenerationMetadata`, `AuthLinkReference`.
   - `src/core/validation.ts`: تحقق أثناء التشغيل (`Runtime Validation`) للنطاقات `[0, 100]`، التواريخ، المعرفات المكررة، ومنع ترقية `legacy_unverified` إلى `MEASURED`.
3. **إصلاح خلل `streakDays`:**
   - كانت `saveProfile` تحدّث `lastActiveDate` دون تحديث `streakDays`، مما أبقى المستخدم الجديد عند `0`. أُضيف استدعاء `computeNextStreakDays` عند `markActivity: true` فقط (فتح التطبيق وحده لا يحتسب يومًا تدريبيًا).
4. **شفافية الروابط القديمة دون تغيير حسابات المحركات المؤجلة:**
   - `impulse_radar` → `critical_thinking` موسومة بـ`sourceType: 'microgame_indirect'` و`mappingStatus: 'legacy_unvalidated_mapping'` مع بقاء النتيجة الخام مستقلة.
   - مهارات `prof_01` خارج `targetSkills` موسومة بـ`broad_rubric_estimate`، والمهارات ضمن `targetSkills` موسومة بـ`direct_rubric`.
   - توثيق فرق `107 → 147 XP`: `107` للسيناريو (`scenario_completion`) + `40` لمكافأة وسام `milestone_first_compass` (`achievement_reward`).
5. **تصحيح خطأ `daily_05` المرجعي المؤكد فقط:**
   - صُحّح `'acad_Logical_fallacies' as string` إلى `'acad_logical_fallacies'` وإزالة `as string`، مع بقاء المرجعين المفقودين فعليًا (`fam_04`, `phil_03`) موثّقَين حتى إنشاء محتواهما.

## النتائج والآثار
- جميع الكيانات الجديدة متوافقة مع التخزين المحلي الحالي ومسقوفة لمنع النمو غير المحدود.
- لا تغيير في الهوية البصرية أو السيناريوهات الـ25 أو منطق التقييم المستقبلي.
- وُثِّق نموذج البيانات الكامل في `DATA_MODEL.md`, `DATA_DICTIONARY.md`, `EVIDENCE_ARCHITECTURE.md`, و`SUPABASE_DATA_MAPPING.md`.
