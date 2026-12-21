# سياسة أدلة التقييم الأولي وحمايتها — بوصلة 2.0

## 1. مصدر الأدلة ومقياسها
- تُسجل أدلة التقييم الأولي بعقد `CognitiveEvidence` الحالي مع:
  - `sourceType: 'initial_assessment'`
  - `mappingStatus: 'direct_rubric'`
  - `measurementScale: 'rubric_level_0_4'` (قيمة صحيحة `0..4` تطابق `LEVEL_0..LEVEL_4` **دون** تحويل إلى نسبة مئوية)
  - `assessmentMethod: 'baseline_rubric_v1'`
  - `assessmentVersion: '1.0.0'`
  - `evidenceStatus: 'PRELIMINARY'`
  - `decisionId: response.responseId` (مرجع استجابة مشترك لمنع عدّ عدة مؤشرات من نفس الاستجابة كأدلة مستقلة إحصائيًا)
- **لا تُسجل ستة أدلة لمهمة واحدة**؛ يُسجل فقط المؤشر الذي أتاحته المهمة وجاءت استجابته `ASSESSED`.

## 2. سياسة الاستجابات غير المقاسة والمفتوحة
- مهمة غير معروضة / غير مجابة → `NOT_ASSESSED` (لا دليل، لا صفر).
- مهمة متخطاة → `SKIPPED` (لا دليل، لا صفر).
- استجابة مفتوحة (`bl_ag_01`) → `PENDING_ASSESSMENT` (لا دليل، لا تخمين بعدد الكلمات أو الكلمات المفتاحية أو Gemini).

## 3. سياسة المساعدة وطلب المعلومات والثقة (`BOU-022`)
- `requestedAdditionalInfo` و`requestedClarification` (`clarification_requested`) **لا تُعد مساعدة** ولا تُفعّل `requestedAssistance`.
- يُفعّل `requestedAssistance: true` فقط عند `hint_requested` أو `explanation_received` أو `solution_revealed` أو `repeat_after_solution`.
- اختيار درجة الثقة (`غير متأكد` / `متأكد جزئيًا` / `متأكد بدرجة كبيرة`) يُحفظ كتقييم ذاتي فقط ولا يؤثر على الدرجة.

## 4. العزل عن نتائج الألعاب والبيانات القديمة (`BOU-024`)
- محرك وتقرير التقييم الأولي لا يقرآن `cumulativeSkillScores` أو `skillEvidenceCounts` أو `behavioralTelemetry` (`impulse_radar`) أو `XP` أو `SelfAssessment`.
- تظل المشكلة **`BOU-024`** مفتوحة للمحرك العام (الأمر `07` والأوامر `30–36`).

## 5. الحماية من الحذف الصامت FIFO (`BOU-023`)
- تُخزن جلسات التقييم الأولي المكتملة، واستجاباتها، وأدلتها الأساسية في `profile.baselineAssessment` (`ProtectedBaselineStore`) **خارج** مصفوفات `appendWithCap` (`120/300/150/150`).
- يظل `profile.baselineAssessment` مصدر الحقيقة الوحيد للتقييم الأولي (بلا مصدرين متعارضين)، وتبقى إعادة التقييم محفوظة جنبًا إلى جنب مع `originalBaselineSessionId` دون استبدال.
- تظل **`BOU-023`** مفتوحة لمعالجة الاحتفاظ والأرشفة العامة للأنشطة في الأوامر `54–56`.
