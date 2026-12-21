# مخطط التقييم الأولي (Assessment Blueprint) — بوصلة 2.0

- **معرف المخطط:** `bp_baseline_v1` (`src/data/baselineAssessmentBank.ts`)
- **الإصدار:** `BASELINE_ASSESSMENT_VERSION = '1.0.0'` · `COGNITIVE_FRAMEWORK_VERSION = '1.0.0'` · `BASELINE_RUBRIC_VERSION = '1.0.0'`

## 1. معايير المخطط المركزي
| الخاصية | القيمة المعتمدة |
|---|---|
| عدد المهام في البنك | **12 مهمة** (مهمتان لكل مهارة من المهارات الست) |
| عدد المهام الافتراضي للجلسة | **12 مهمة** (مع دعم جلسات أقصر متوازنة عبر `maxTasks`؛ حد أدنى مهمة لكل مهارة) |
| سياسة الاختيار | حتمي قابل لإعادة الإنتاج باستخدام `seed` (`hashSeed` + `mulberry32`)؛ ثابت عبر الاستئناف |
| مستويات الصعوبة التشغيلية | `FOUNDATIONAL` · `INTERMEDIATE` · `ADVANCED` (دون ربط بـ`XP` أو السرعة) |
| أنواع الاستجابة المدعومة | `single_choice` · `multi_choice` · `ranking` · `two_step_revision` · `written_open` |
| سياسة الإجابة المفتوحة | `PENDING_ASSESSMENT` (لا درجات تخمينية بعدد الكلمات أو الكلمات المفتاحية أو AI) |

## 2. مصفوفة تغطية المؤشرات الثلاثين (Order 05-A → Order 06)
| المهارة | المؤشر | مهمة التقييم الأولي | نوع القياس في `06` | ملاحظات |
|---|---|---|---|---|
| `logical_analysis` | `LA-01` | `bl_la_01` | مغلق (`LEVEL_0..LEVEL_4`) | هيكلة أسباب تراجع المبيعات دون خبرة تجارية |
| `logical_analysis` | `LA-02` | `bl_la_01` | مغلق (`LEVEL_0..LEVEL_4`) | التمييز بين التزامن والسببية |
| `logical_analysis` | `LA-03` | `bl_la_02` | مغلق (`LEVEL_0..LEVEL_4`) | اتساق القواعد والحوافز |
| `logical_analysis` | `LA-04` | `bl_la_02` | مغلق (`LEVEL_0..LEVEL_4`) | ضبط حدود الاستنتاج |
| `logical_analysis` | `LA-05` | `bl_la_01` | مغلق (`LEVEL_0..LEVEL_4`) | فرز المعلومات ذات الصلة |
| `critical_thinking` | `CT-01` | `bl_ct_01` | مغلق (`LEVEL_0..LEVEL_4`) | مقارنة أدلة متعارضة |
| `critical_thinking` | `CT-02` | `bl_ct_01` | مغلق (`LEVEL_0..LEVEL_4`) | **سد فجوة `05-A`**: تقييم موثوقية ومصلحة المصدر |
| `critical_thinking` | `CT-03` | `bl_ct_02` | مغلق (`LEVEL_0..LEVEL_4`) | اكتشاف الافتراض الضمني |
| `critical_thinking` | `CT-04` | `bl_ct_02` | مغلق (`LEVEL_0..LEVEL_4`) | اكتشاف الثنائية الزائفة |
| `critical_thinking` | `CT-05` | `bl_ct_01` | مغلق (`LEVEL_0..LEVEL_4`) | **سد فجوة `05-A`**: البحث عن الحالات المضادة |
| `alternative_generation` | `AG-01` | `bl_ag_01` | **مفتوح (`PENDING_ASSESSMENT`)** | **سد فجوة `05-A`**: لا يُعد اختيار جاهز توليدًا حرًا |
| `alternative_generation` | `AG-02` | `bl_ag_02` | مغلق (`LEVEL_0..LEVEL_4`) | إعادة صياغة النطاق والقيود |
| `alternative_generation` | `AG-03` | `bl_ag_02` | مغلق (`LEVEL_0..LEVEL_4`) | التعامل مع قيود الوقت والميزانية |
| `alternative_generation` | `AG-04` | `bl_ag_02` | مغلق (`LEVEL_0..LEVEL_4`) | **سد فجوة `05-A`**: مقارنة معيارية للبدائل |
| `alternative_generation` | `AG-05` | `bl_ag_01` | **مفتوح (`PENDING_ASSESSMENT`)** | **سد فجوة `05-A`**: تركيب حل ثالث ذاتيًا |
| `consequence_foresight` | `CF-01` | `bl_cf_01` | مغلق (`LEVEL_0..LEVEL_4`) | الأثر المباشر للتوفير السريع |
| `consequence_foresight` | `CF-02` | `bl_cf_01` | مغلق (`LEVEL_0..LEVEL_4`) | النتائج غير المباشرة/الارتدادية |
| `consequence_foresight` | `CF-03` | `bl_cf_02` | مغلق (`LEVEL_0..LEVEL_4`) | المخاطر غير المتماثلة |
| `consequence_foresight` | `CF-04` | `bl_cf_02` | مغلق (`LEVEL_0..LEVEL_4`) | إدراك عدم اليقين |
| `consequence_foresight` | `CF-05` | `bl_cf_01` | مغلق (`LEVEL_0..LEVEL_4`) | الموازنة الزمنية |
| `stakeholder_empathy` | `SE-01` | `bl_se_01` | مغلق (`LEVEL_0..LEVEL_4`) | يشمل الطرف الغائب (العملاء الحاليين) |
| `stakeholder_empathy` | `SE-02` | `bl_se_01` | مغلق (`LEVEL_0..LEVEL_4`) | فهم وجهات النظر دون اتهام النوايا |
| `stakeholder_empathy` | `SE-03` | `bl_se_01` | مغلق (`LEVEL_0..LEVEL_4`) | المصلحة خلف الموقف المعلن (ليس إرضاء الجميع) |
| `stakeholder_empathy` | `SE-04` | `bl_se_02` | مغلق (`LEVEL_0..LEVEL_4`) | الأثر على الثقة والعدالة الظاهرية |
| `stakeholder_empathy` | `SE-05` | `bl_se_02` | مغلق (`LEVEL_0..LEVEL_4`) | التوفيق الشفاف بين المصالح |
| `cognitive_flexibility` | `FL-01` | `bl_fl_01` | مغلق ثنائي الخطوة (`LEVEL_0..LEVEL_4`) | تحديث المعتقد عند معلومة تهدم الأساس |
| `cognitive_flexibility` | `FL-02` | `bl_fl_01` | مغلق ثنائي الخطوة (`LEVEL_0..LEVEL_4`) | تغيير الاستراتيجية استجابة للدليل |
| `cognitive_flexibility` | `FL-03` | `bl_fl_02` | مغلق (`LEVEL_0..LEVEL_4`) | التعامل المتزن مع الغموض |
| `cognitive_flexibility` | `FL-04` | **غير مغطى (مؤجل صراحةً)** | `NOT_ASSESSED` | يتطلب فرع خطأ فعلي في المحاكاة المتفرعة |
| `cognitive_flexibility` | `FL-05` | `bl_fl_02` | مغلق (`LEVEL_0..LEVEL_4`) | **سد فجوة `05-A`**: إعادة التخطيط التكيفي |

## 3. الفرق بين مراتب القياس الأربع
1. **فرصة الملاحظة:** وجود مهمة تتيح فعليًا إظهار المؤشر.
2. **دليل أولي:** استجابة واحدة مكتملة ومُقيَّمة من مهمة التقييم الأولي (`PRELIMINARY`).
3. **قياس تدريبي متكرر:** تكرار الأدلة عبر أنشطة ومواقف مستقلة (الأمر `07`).
4. **ثبوت الإتقان:** خارج نطاق التقييم الأولي بالكامل.
