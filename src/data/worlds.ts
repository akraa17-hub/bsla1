import { WorldDefinition } from '../types/bousalah';

export const WORLDS_DATA: WorldDefinition[] = [
  {
    id: 'professional',
    number: '01',
    title: 'الحياة المهنية',
    englishTitle: 'Professional Life',
    description:
      'قيادة الفرق، التفاوض تحت الضغط، توزيع الموارد المحدودة، وإدارة الخلافات والأزمات المؤسسية عندما تتعارض الكفاءة مع الاعتبارات الإنسانية.',
    philosophicalQuestion: 'كيف توازن بين تحقيق النتائج وحماية الثقة المؤسسية على المدى البعيد؟',
    topics: [
      'القيادة وإدارة الفرق',
      'إدارة الخلافات والتفاوض',
      'التوظيف وتوزيع الموارد',
      'إدارة المخاطر والأزمات',
      'أخلاقيات العمل والمسؤولية',
    ],
    primarySkills: ['logical_analysis', 'stakeholder_empathy', 'consequence_foresight'],
    requiredLevelToUnlock: 1,
    accentColor: '#C29A50',
  },
  {
    id: 'family',
    number: '02',
    title: 'الأسرة والعلاقات',
    englishTitle: 'Family & Relationships',
    description:
      'التعامل مع سوء الفهم، رسم الحدود الشخصية دون قطيعة، موازنة المسؤوليات العائلية، وفهم الدوافع غير المعلنة لمن نحب.',
    philosophicalQuestion: 'كيف تحمي حدودك وقيمك دون أن تخسر الروابط الإنسانية العميقة؟',
    topics: [
      'الحدود الشخصية والثقة',
      'سوء الفهم وإدارة التوقعات',
      'التربية والمسؤوليات المشتركة',
      'المصالح المتعارضة داخل الأسرة',
      'فهم الدوافع العاطفية الخفية',
    ],
    primarySkills: ['stakeholder_empathy', 'critical_thinking', 'alternative_generation'],
    requiredLevelToUnlock: 1,
    accentColor: '#4DAA83',
  },
  {
    id: 'daily',
    number: '03',
    title: 'الحياة اليومية',
    englishTitle: 'Daily Life',
    description:
      'قرارات المال والوقت والالتزامات اليومية، التعامل مع المفاجآت الاستهلاكية والمهنية، وتجنب فخاخ الاستعجال والتكلفة الغارقة.',
    philosophicalQuestion: 'كيف تحسم اختياراتك اليومية المتزاحمة دون استنزاف طاقتك ومواردك؟',
    topics: [
      'ترتيب الأولويات وإدارة الوقت',
      'القرارات المالية والاستهلاكية',
      'تقييم الفرص والمخاطر اليومية',
      'التوازن بين الالتزامات',
      'التعامل مع المفاجآت والضغوط',
    ],
    primarySkills: ['critical_thinking', 'alternative_generation', 'cognitive_flexibility'],
    requiredLevelToUnlock: 1,
    accentColor: '#D5A34C',
  },
  {
    id: 'strategic',
    number: '04',
    title: 'التفكير الاستراتيجي',
    englishTitle: 'Strategic Thinking',
    description:
      'استشراف نتائج الدرجة الثانية والثالثة، نظرية الألعاب، التفكير الاحتمالي، وإدارة عدم اليقين في البيئات التنافسية المتغيرة.',
    philosophicalQuestion: 'ماذا يحدث بعد الخطوة الأولى عندما يتفاعل المنافسون والمنظومة مع قرارك؟',
    topics: [
      'التفكير من الدرجة الثانية',
      'نظرية الألعاب وتحليل المنافسين',
      'التفكير الاحتمالي والمنظومي',
      'إدارة عدم اليقين',
      'التفكير العكسي والسيناريوهات البديلة',
    ],
    primarySkills: ['consequence_foresight', 'logical_analysis', 'cognitive_flexibility'],
    requiredLevelToUnlock: 1,
    accentColor: '#639FAB',
  },
  {
    id: 'philosophy',
    number: '05',
    title: 'الفلسفة والحياة',
    englishTitle: 'Philosophy & Human Nature',
    description:
      'المعضلات الأخلاقية المعقدة التي تتصادم فيها العدالة مع المنفعة، والحقيقة مع المصلحة، والواجب الفردي مع المسؤولية الجماعية.',
    philosophicalQuestion: 'عندما تتعارض المبادئ النبيلة مع النتائج الواقعية، على أي أساس تختار؟',
    topics: [
      'العدالة مقابل المنفعة العامة',
      'المسؤولية الأخلاقية والحرية',
      'الحقيقة والانطباع العام',
      'السلطة والمبادئ تحت الضغط',
      'التناقضات الإنسانية المعقدة',
    ],
    primarySkills: ['critical_thinking', 'logical_analysis', 'stakeholder_empathy'],
    requiredLevelToUnlock: 1,
    accentColor: '#B388EB',
  },
];
