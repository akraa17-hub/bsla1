import React, { useState } from 'react';
import { ACADEMY_LESSONS } from '../data/academyData';
import { AcademyLesson, UserProfile } from '../types/bousalah';

interface AcademyViewProps {
  profile: UserProfile;
  initialLessonId?: string | null;
  onCompleteLesson: (lessonId: string, earnedXp: number) => void;
  onLaunchScenario: (scenarioId: string) => void;
}

export const AcademyView: React.FC<AcademyViewProps> = ({
  profile,
  initialLessonId,
  onCompleteLesson,
  onLaunchScenario,
}) => {
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialLessonId || ACADEMY_LESSONS[0].id
  );
  const [selectedQuizOptionId, setSelectedQuizOptionId] = useState<string | null>(null);
  const [reflectionInput, setReflectionInput] = useState('');

  const activeLesson: AcademyLesson =
    ACADEMY_LESSONS.find((l) => l.id === activeLessonId) || ACADEMY_LESSONS[0];

  const handleSelectLesson = (id: string) => {
    setActiveLessonId(id);
    setSelectedQuizOptionId(null);
    setReflectionInput('');
  };

  const handleAnswerQuiz = (optId: string) => {
    setSelectedQuizOptionId(optId);
    const opt = activeLesson.checkQuestion.options.find((o) => o.id === optId);
    if (opt?.isCorrect) {
      onCompleteLesson(activeLesson.id, 25);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl lg:text-3xl font-extrabold text-ink">
            أكاديمية بوصلة (Boussalah Academy)
          </h1>
          <p className="text-sm text-muted">
            مكتبة مفاهيم قرارية ومعرفية مركزة (30 إلى 60 ثانية لكل مفهوم) مرتبطة مباشرة بالتطبيق العملي داخل السيناريوهات.
          </p>
        </div>
        <div className="text-xs text-muted">
          المفاهيم المتقنة:{' '}
          <span className="font-mono-num font-bold text-accent">
            {profile.completedLessonIds.length} / {ACADEMY_LESSONS.length}
          </span>
        </div>
      </div>

      {/* Main Split Grid: 14 Concepts List (4 cols) + Active Concept Reader & Check (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5 max-h-[750px] overflow-y-auto pl-1">
          {ACADEMY_LESSONS.map((lesson, idx) => {
            const isSelected = lesson.id === activeLesson.id;
            const isCompleted = profile.completedLessonIds.includes(lesson.id);

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`w-full p-4 rounded-xl border text-right transition-all cursor-pointer space-y-1 ${
                  isSelected
                    ? 'bg-surface border-accent'
                    : 'bg-surface/50 border-line hover:border-line-hover'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    <span className="font-mono-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>{' '}
                    · {lesson.category} ·{' '}
                    <span className="font-mono-num">{lesson.readSeconds}</span> ثانية
                  </span>
                  <span
                    className={
                      isCompleted ? 'text-ok font-bold' : 'text-muted'
                    }
                  >
                    {isCompleted ? 'مكتمل ✓' : 'مفهوم'}
                  </span>
                </div>
                <div className="text-sm font-bold text-ink">{lesson.title}</div>
                <div className="text-xs font-mono-num text-accent">
                  {lesson.englishTerm}
                </div>
              </button>
            );
          })}
        </div>

        {/* Concept Content Stage */}
        <div className="lg:col-span-8 bg-surface border border-line-subtle rounded-2xl p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
            <div>
              <div className="text-xs text-accent font-bold">
                {activeLesson.category} · زمن القراءة المقدر:{' '}
                <span className="font-mono-num">{activeLesson.readSeconds}</span> ثانية
              </div>
              <h2 className="text-2xl font-extrabold text-ink mt-1">
                {activeLesson.title}
              </h2>
              <div className="text-xs font-mono-num text-muted mt-0.5">
                {activeLesson.englishTerm}
              </div>
            </div>
          </div>

          {/* 1. Simple Definition & 2. Short Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-canvas border border-line rounded-xl p-5 space-y-2">
              <div className="text-xs font-bold text-accent">01. تعريف مبسط</div>
              <p className="text-sm font-bold text-ink leading-relaxed">
                {activeLesson.simpleDefinition}
              </p>
            </div>

            <div className="bg-canvas border border-line rounded-xl p-5 space-y-2">
              <div className="text-xs font-bold text-ok">02. الشرح المختصر</div>
              <p className="text-sm text-muted leading-relaxed">
                {activeLesson.shortExplanation}
              </p>
            </div>
          </div>

          {/* 3. Real-Life Example & 4. Scenario Application */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-canvas border border-line rounded-xl p-5 space-y-2">
              <div className="text-xs font-bold text-warn">03. مثال من الحياة الواقعية</div>
              <p className="text-sm text-ink leading-relaxed">
                {activeLesson.realLifeExample}
              </p>
            </div>

            <div className="bg-canvas border border-accent/50 rounded-xl p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-accent">
                  04. تطبيق المفهوم داخل سيناريو بوصلة
                </div>
                <div className="text-sm font-bold text-ink">
                  «{activeLesson.scenarioApplication.scenarioTitle}»
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  {activeLesson.scenarioApplication.howItApplies}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onLaunchScenario(activeLesson.scenarioApplication.scenarioId)
                }
                className="w-full py-2 bg-surface hover:bg-surface-hover text-accent border border-accent/40 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                تطبيق هذا المفهوم في السيناريو المرتبط ←
              </button>
            </div>
          </div>

          {/* 5. Mini Exercise */}
          <div className="bg-canvas border border-line rounded-xl p-5 space-y-3">
            <div className="text-xs font-bold text-accent">05. تمرين تطبيقي صغير</div>
            <p className="text-sm text-ink">{activeLesson.miniExercise.situation}</p>
            <p className="text-xs text-muted font-semibold">
              سؤال التأمل: {activeLesson.miniExercise.prompt}
            </p>
            <input
              type="text"
              value={reflectionInput}
              onChange={(e) => setReflectionInput(e.target.value)}
              placeholder="اكتب فكرتك التطبيقية هنا..."
              className="w-full px-3.5 py-2 bg-surface border border-line-strong rounded-lg text-xs text-ink focus:outline-none focus:border-accent"
            />
          </div>

          {/* 6. Comprehension Check Question */}
          <div className="bg-canvas border border-line rounded-xl p-5 space-y-4">
            <div className="text-xs font-bold text-ok">
              06. سؤال التحقق من الفهم (+25 XP)
            </div>
            <h3 className="text-sm font-bold text-ink">
              {activeLesson.checkQuestion.question}
            </h3>

            <div className="space-y-2.5">
              {activeLesson.checkQuestion.options.map((opt) => {
                const isPicked = selectedQuizOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAnswerQuiz(opt.id)}
                    className={`w-full p-3.5 rounded-lg border text-right text-xs transition-all cursor-pointer space-y-1.5 ${
                      isPicked
                        ? opt.isCorrect
                          ? 'bg-surface border-ok'
                          : 'bg-surface border-warn'
                        : 'bg-surface/60 border-line hover:border-line-hover'
                    }`}
                  >
                    <div className="font-bold text-ink">{opt.text}</div>
                    {isPicked && (
                      <div
                        className={
                          opt.isCorrect ? 'text-ok' : 'text-warn'
                        }
                      >
                        {opt.explanation}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
