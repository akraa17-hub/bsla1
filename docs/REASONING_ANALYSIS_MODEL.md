# نموذج عقود التحليل الدلالي — Order 08

الملف المصدر: `src/core/reasoningAnalysisModel.ts` (مُعاد تصديره عبر `src/core/types.ts`).

## الحالات المستقلة (دورة الحياة مقابل التقييم)
- **`ReasoningAnalysisLifecycleStatus`**: `NOT_REQUESTED | PENDING | PROCESSING | VALIDATED | REJECTED | FAILED | RETRYABLE | CANCELLED | SUPERSEDED`.
- **`ReasoningEvaluationStatus`**: `UNASSESSED | PENDING_ANALYSIS | ASSESSED_STRUCTURALLY_VALIDATED | NEEDS_CLARIFICATION | NO_OPPORTUNITY | ANALYSIS_FAILED`.

## العقود الرئيسة
- `ReasoningAnalysisInput` (المدخل الداخلي الكامل) و`MinimizedReasoningApiPayload` (المدخل المقلص المرسل للخادم بلا PII).
- `ReasoningContext` (سياق المهمة، المعلومات المتاحة، القيود، الخيارات، القرار المختار).
- `EvidenceSpan` (`spanId`, `quote`, `startOffset`, `endOffset`, `verifiedInOriginalText`).
- `ReasoningClaim`, `ReasoningAssumption` (`explicit_stated | clearly_entailed | possible_uncertain`), `ReasoningEvidenceReference` (`verifiedExternally: false`), `ReasoningObservation`.
- `ReasoningIndicatorAssessment` (مرتبط بـ `skillId`, `indicatorId`, `rubricId`, `rubricVersion`, `performanceLevel`, `behaviorStatus`, `evidenceSpan`, `isEvidenceEligible`).
- `ReasoningFeedback` (نقاط قوة، جوانب دعم، افتراض للمراجعة، سؤال استيضاحي محدود، إشعار تعليمي).
- `AnalysisProvenance`, `AnalysisQualityMeta`, `AnalysisValidationResult`, `SemanticAnalysisPolicy`.
- `ReasoningAnalysisRecord` و`ProtectedReasoningStore` (تُحفظ خارج حدود الحذف FIFO الخاصة بـ `appendWithCap`).

## المحافظة على النص الأصلي ودعم العربية
- يُحفظ `originalText` كما كتبه المستخدم تمامًا.
- تُنشأ نسخة ثانوية للقراءة فقط عبر `createArabicAnalysisCopy` لتوحيد الأرقام الهندية والتشكيل والمسافات لأغراض مطابقة المقتطفات فقط دون الكتابة فوق الأصل.
