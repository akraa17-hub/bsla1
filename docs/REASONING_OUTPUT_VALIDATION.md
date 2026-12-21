# سياسة التحقق من مخرجات المحلل — Order 08

الدالة المسؤولة: `validateReasoningProviderOutput` في `src/engines/semanticReasoningEngine.ts`.

## طبقات التحقق المستقلة عن المزود
1. **سلامة JSON والعقد**: رفض الحقول العلوية غير المعروفة (`UNKNOWN_TOP_LEVEL_FIELD`) ومطابقة `responseId`.
2. **صحة المعرفات والربط**: التحقق من انتماء كل `indicatorId` إلى `COGNITIVE_INDICATOR_REGISTRY`، ومطابقته لـ `skillId` و`rubricId`، ووجوده داخل `allowedIndicatorIds` للمهمة.
3. **التحقق البرمجي من المقتطفات (`verifyEvidenceSpanInText`)**: التحقق من وجود المقتطف فعليًا داخل النص الأصلي؛ يُرفض أي مقتطف مختلق برمز `FABRICATED_QUOTE` وتُستبعد النتيجة من الأدلة المؤهلة.
4. **منع عقوبة الصفر الخاطئة**: يُمنع إصدار `LEVEL_0` على مؤشر إضافي (`incidental_justifiable`) لم تشترطه المهمة (`OVERREACH_MISSING_OPPORTUNITY`).
5. **إزالة التكرار**: كشف واستبعاد الملاحظات وتقييمات المؤشرات المكررة.
6. **ضوابط السلامة والأسلوب**: استبعاد المصطلحات التشخيصية/السريرية (`DIAGNOSTIC_OR_CLINICAL_LANGUAGE`) والمحتوى التنفيذي أو غير الآمن مثل `<script>` أو الإشارات لمفاتيح API (`EXECUTABLE_OR_UNSAFE_CONTENT`).
7. **عدم استخدام ثقة النموذج**: `modelConfidenceUsedForScoring: false` دائمًا.
