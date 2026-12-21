# بنك مهام التقييم الأولي (`BaselineAssessmentBank`) — بوصلة 2.0

- **الملف المصدري:** `src/data/baselineAssessmentBank.ts`
- **الاستقلال المعماري:** منفصل منطقيًا تمامًا عن السيناريوهات الـ25 ودروس الأكاديمية الـ14 وتمارين المختبر الـ10 والألعاب المصغرة الـ3.
- **عدد المهام الحالي:** **12 مهمة** (2 لكل مهارة، قابلة للتوسع وإدارة الإصدار عبر `taskVersion`).

## 1. جرد المهام الـ12
| المعرف | المهارة | المؤشرات | النوع | الصعوبة | وضع الاستجابة | السياق |
|---|---|---|---|---|---|---|
| `bl_la_01` | `logical_analysis` | `LA-01, LA-02, LA-05` | `information_analysis` | `FOUNDATIONAL` | `single_choice` | مهني |
| `bl_la_02` | `logical_analysis` | `LA-03, LA-04` | `best_choice` | `INTERMEDIATE` | `single_choice` | يومي |
| `bl_ct_01` | `critical_thinking` | `CT-01, CT-02, CT-05` | `evidence_comparison` | `INTERMEDIATE` | `single_choice` | يومي |
| `bl_ct_02` | `critical_thinking` | `CT-03, CT-04` | `assumption_detection` | `FOUNDATIONAL` | `single_choice` | مهني |
| `bl_ag_01` | `alternative_generation` | `AG-01, AG-05` | `open_ended_response` | `INTERMEDIATE` | `written_open` | أسري |
| `bl_ag_02` | `alternative_generation` | `AG-02, AG-03, AG-04` | `alternative_comparison` | `INTERMEDIATE` | `single_choice` | مهني |
| `bl_cf_01` | `consequence_foresight` | `CF-01, CF-02, CF-05` | `consequence_prediction` | `INTERMEDIATE` | `single_choice` | استراتيجي |
| `bl_cf_02` | `consequence_foresight` | `CF-03, CF-04` | `missing_information` | `ADVANCED` | `single_choice` | استراتيجي |
| `bl_se_01` | `stakeholder_empathy` | `SE-01, SE-02, SE-03` | `priority_ranking` | `INTERMEDIATE` | `single_choice` | مهني |
| `bl_se_02` | `stakeholder_empathy` | `SE-04, SE-05` | `best_choice` | `ADVANCED` | `single_choice` | أسري |
| `bl_fl_01` | `cognitive_flexibility` | `FL-01, FL-02` | `decision_revision` | `INTERMEDIATE` | `two_step_revision` | مهني |
| `bl_fl_02` | `cognitive_flexibility` | `FL-03, FL-05` | `best_choice` | `INTERMEDIATE` | `single_choice` | يومي |

## 2. ضوابط الجودة والتحقق الآلي (`validateBaselineAssessmentBank`)
تفحص الدالة آليًا:
- تفرد معرفات المهام والخيارات وعدم تكرار نصوص الخيارات.
- سلامة ارتباط `skillId` و`targetIndicatorIds` و`rubricRefs` بالسجلات المركزية من الأمر `05-A`.
- خلو النصوص من جميع المصطلحات السريرية ومصطلحات الذكاء المحظورة.
- إلزامية `openEndedPolicy = 'PENDING_ASSESSMENT'` للمهام المفتوحة.
- التحقق من أن كل مهارة تملك مهامًا وفق حد المخطط الأدنى (`2`).

> **ملاحظة صلاحية:** نجاح التحقق البرمجي يثبت السلامة البنيوية فقط، ولا يمثل اعتمادًا نفسيًا أو علميًا للمهام.
