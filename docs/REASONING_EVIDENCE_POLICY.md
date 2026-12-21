# سياسة الأدلة الدلالية وتكامل الأمر 07 — Order 08

## مبدأ المصدر الواحد ومنع التضخيم
- كل استجابة واحدة قد تنتج عدة ملاحظات أو تقييمات مؤشرات (مثل `AG-01` و`AG-05` في `bl_ag_01`).
- **مهام التقييم الأولي (`initial_assessment`)**: تشترك جميع الأدلة الصادرة في `decisionId = analysisInput.responseId` بحيث يطابق مفتاح `baselineResponseById` في محرك الأمر 07 وتُحسب وحدة مصدر مستقلة واحدة فقط.
- **تبريرات السيناريوهات (`written_justification`)**: تشترك جميع الأدلة الصادرة في `decisionId = sourceGroupKey` (`semantic_resp:<responseId>:v<version>`).
- النتيجة: تبقى كفاية الأدلة `LIMITED` عند صدور مؤشرين من استجابة واحدة ولا تتضخم مصطنعًا.

## حالة الدليل وحدود التفسير
- `measurementScale = 'rubric_level_0_4'`
- `mappingStatus = 'direct_rubric'`
- `assessmentMethod = 'semantic_reasoning_structurally_validated'`
- `evidenceStatus = 'PRELIMINARY'` (التحقق البنيوي لا يعادل المعايرة العلمية أو الإكلينيكية).
- لا تُعدل `cumulativeSkillScores` مباشرة من مخرجات التحليل الدلالي.

## منع التكرار (Idempotency)
- يرتبط مفتاح التكرار `idempotencyKey` بـ: `responseId`، `responseVersion`، `contentVersion`، `analysisPolicyVersion`، `rubricVersion`، وبصمة النص الأصلي (`FNV-1a`).
- إعادة تحليل نفس النص تعيد السجل القائم دون إصدار أدلة إضافية.
- تعديل النص ينشئ إصدارًا جديدًا ويوسم السابق بـ `SUPERSEDED` مع الحفاظ على التاريخ.
