import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  evaluateMicroGameResult,
  FACT_FILTER_ITEMS,
  IMPULSE_RADAR_CHALLENGES,
  MICRO_GAMES_CATALOG,
  STAKEHOLDER_MATRIX_CHALLENGE,
} from '../engines/microGameEngine';
import { COGNITIVE_SKILLS } from '../engines/scoringEngine';
import {
  MicroGameContextMode,
  MicroGameTelemetryResult,
  MicroGameType,
  Scenario,
  UserProfile,
} from '../types/bousalah';

interface CognitiveMicroGamesModalProps {
  mode: MicroGameContextMode;
  initialGameType: MicroGameType;
  profile: UserProfile;
  targetScenario?: Scenario;
  correctiveReason?: string;
  onClose: () => void;
  onRecordGameResult: (
    result: MicroGameTelemetryResult,
    completedFullDailyTriad: boolean
  ) => void;
  onProceedToScenario: (scenarioId: string) => void;
  onGenerateAdaptiveFromTelemetry?: () => void;
}

const DAILY_TRIAD_SEQUENCE: MicroGameType[] = [
  'fact_filter',
  'stakeholder_matrix',
  'impulse_radar',
];

export const CognitiveMicroGamesModal: React.FC<CognitiveMicroGamesModalProps> = ({
  mode,
  initialGameType,
  profile,
  targetScenario,
  correctiveReason,
  onClose,
  onRecordGameResult,
  onProceedToScenario,
  onGenerateAdaptiveFromTelemetry,
}) => {
  const [triadStepIndex, setTriadStepIndex] = useState<number>(0);
  const [triadResults, setTriadResults] = useState<MicroGameTelemetryResult[]>([]);

  const activeGameType: MicroGameType =
    mode === 'daily_triad'
      ? DAILY_TRIAD_SEQUENCE[Math.min(triadStepIndex, DAILY_TRIAD_SEQUENCE.length - 1)]
      : initialGameType;

  const gameMeta = MICRO_GAMES_CATALOG[activeGameType];

  const [phase, setPhase] = useState<'briefing' | 'playing' | 'summary' | 'triad_complete'>(
    'briefing'
  );
  const [lastResult, setLastResult] = useState<MicroGameTelemetryResult | null>(null);

  // ============================================================================
  // GAME 1 STATE: IMPULSE RADAR (رادار كبح الاندفاع وكشف التناقض)
  // ============================================================================
  const radarChallenge = IMPULSE_RADAR_CHALLENGES[0];
  const [radarIndex, setRadarIndex] = useState(0);
  const [radarFeedback, setRadarFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);
  const [radarCorrectCount, setRadarCorrectCount] = useState(0);
  const [radarImpulsiveErrors, setRadarImpulsiveErrors] = useState(0);
  const [radarReactionTimes, setRadarReactionTimes] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // ============================================================================
  // GAME 2 STATE: STAKEHOLDER MATRIX (شبكة ذاكرة الأطراف والمصالح المتقاطعة)
  // ============================================================================
  const [matrixSubPhase, setMatrixSubPhase] = useState<'memorize' | 'recall'>('memorize');
  const [memorizeSecondsLeft, setMemorizeSecondsLeft] = useState(8);
  const [matrixQuestionIdx, setMatrixQuestionIdx] = useState(0);
  const [matrixCorrectCount, setMatrixCorrectCount] = useState(0);
  const [matrixFeedback, setMatrixFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);
  const [matrixReactionTimes, setMatrixReactionTimes] = useState<number[]>([]);

  // ============================================================================
  // GAME 3 STATE: FACT FILTER (فلتر الحقيقة مقابل الافتراض)
  // ============================================================================
  const [filterIdx, setFilterIdx] = useState(0);
  const [filterCorrectCount, setFilterCorrectCount] = useState(0);
  const [filterFeedback, setFilterFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);
  const [filterReactionTimes, setFilterReactionTimes] = useState<number[]>([]);

  const itemStartTimeRef = useRef<number>(performance.now());

  const resetCurrentGameState = () => {
    setRadarIndex(0);
    setRadarFeedback(null);
    setRadarCorrectCount(0);
    setRadarImpulsiveErrors(0);
    setRadarReactionTimes([]);

    setMatrixSubPhase('memorize');
    setMemorizeSecondsLeft(8);
    setMatrixQuestionIdx(0);
    setMatrixCorrectCount(0);
    setMatrixFeedback(null);
    setMatrixReactionTimes([]);

    setFilterIdx(0);
    setFilterCorrectCount(0);
    setFilterFeedback(null);
    setFilterReactionTimes([]);

    itemStartTimeRef.current = performance.now();
  };

  // HTML5 Canvas Animated Radar Sweep for Impulse Radar
  useEffect(() => {
    if (phase !== 'playing' || activeGameType !== 'impulse_radar') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;
    let animId = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(cx, cy) - 8;

      ctx.clearRect(0, 0, w, h);

      const styles = getComputedStyle(document.documentElement);
      const accentHex = styles.getPropertyValue('--accent-gold').trim() || '#C29A50';
      const successHex = styles.getPropertyValue('--status-success').trim() || '#4DAA83';

      // Concentric rings
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      [0.35, 0.68, 1].forEach((rFactor) => {
        ctx.beginPath();
        ctx.arc(cx, cy, radius * rFactor, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Rotating sweep line
      const sweepX = cx + Math.cos(angle) * radius;
      const sweepY = cy + Math.sin(angle) * radius;
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(sweepX, sweepY);
      ctx.stroke();

      // Active signal pulse node
      const pulseX = cx + Math.cos(radarIndex * 1.3 + 0.5) * (radius * 0.55);
      const pulseY = cy + Math.sin(radarIndex * 1.3 + 0.5) * (radius * 0.55);
      ctx.fillStyle = successHex;
      ctx.beginPath();
      ctx.arc(pulseX, pulseY, 5, 0, Math.PI * 2);
      ctx.fill();

      angle += 0.035;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [phase, activeGameType, radarIndex]);

  // Countdown for Stakeholder Matrix Memorize phase
  useEffect(() => {
    if (
      phase !== 'playing' ||
      activeGameType !== 'stakeholder_matrix' ||
      matrixSubPhase !== 'memorize'
    ) {
      return;
    }

    if (memorizeSecondsLeft <= 0) {
      setMatrixSubPhase('recall');
      itemStartTimeRef.current = performance.now();
      return;
    }

    const timer = setTimeout(() => {
      setMemorizeSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, activeGameType, matrixSubPhase, memorizeSecondsLeft]);

  const finalizeGameResult = (
    accuracyRate: number,
    reactionTimes: number[],
    impulsivityIndex: number | null,
    workingMemoryRetention: number | null
  ) => {
    const result = evaluateMicroGameResult({
      gameType: activeGameType,
      mode,
      accuracyRate,
      reactionTimes,
      impulsivityIndex,
      workingMemoryRetention,
    });

    setLastResult(result);

    if (mode === 'daily_triad') {
      const updatedTriad = [...triadResults, result];
      setTriadResults(updatedTriad);
      const isLastTriadGame = triadStepIndex >= DAILY_TRIAD_SEQUENCE.length - 1;
      onRecordGameResult(result, isLastTriadGame);
      setPhase('summary');
    } else {
      onRecordGameResult(result, false);
      setPhase('summary');
    }
  };

  // ============================================================================
  // HANDLERS FOR GAME 1: IMPULSE RADAR
  // ============================================================================
  const handleRadarAction = (pressedContradiction: boolean) => {
    if (radarFeedback) return;
    const currentSignal = radarChallenge.signals[radarIndex];
    const elapsedMs = Math.max(250, Math.round(performance.now() - itemStartTimeRef.current));
    const nextTimes = [...radarReactionTimes, elapsedMs];
    setRadarReactionTimes(nextTimes);

    const isCorrect = pressedContradiction === currentSignal.isActualContradiction;
    const nextCorrect = isCorrect ? radarCorrectCount + 1 : radarCorrectCount;
    // Impulsive error = pressing action on a decoy non-contradiction
    const nextImpulsive =
      !isCorrect && pressedContradiction ? radarImpulsiveErrors + 1 : radarImpulsiveErrors;

    setRadarCorrectCount(nextCorrect);
    setRadarImpulsiveErrors(nextImpulsive);
    setRadarFeedback({
      correct: isCorrect,
      text: currentSignal.explanation,
    });

    setTimeout(() => {
      setRadarFeedback(null);
      if (radarIndex + 1 < radarChallenge.signals.length) {
        setRadarIndex((prev) => prev + 1);
        itemStartTimeRef.current = performance.now();
      } else {
        const total = radarChallenge.signals.length;
        const accuracy = (nextCorrect / total) * 100;
        const impulsivity = (nextImpulsive / total) * 100;
        finalizeGameResult(accuracy, nextTimes, impulsivity, null);
      }
    }, 1500);
  };

  // ============================================================================
  // HANDLERS FOR GAME 2: STAKEHOLDER MATRIX
  // ============================================================================
  const handleMatrixChoice = (isOptimal: boolean, note: string) => {
    if (matrixFeedback) return;
    const elapsedMs = Math.max(300, Math.round(performance.now() - itemStartTimeRef.current));
    const nextTimes = [...matrixReactionTimes, elapsedMs];
    setMatrixReactionTimes(nextTimes);

    const nextCorrect = isOptimal ? matrixCorrectCount + 1 : matrixCorrectCount;
    setMatrixCorrectCount(nextCorrect);
    setMatrixFeedback({
      correct: isOptimal,
      text: note,
    });

    setTimeout(() => {
      setMatrixFeedback(null);
      const totalQ = STAKEHOLDER_MATRIX_CHALLENGE.questions.length;
      if (matrixQuestionIdx + 1 < totalQ) {
        setMatrixQuestionIdx((prev) => prev + 1);
        itemStartTimeRef.current = performance.now();
      } else {
        const retention = (nextCorrect / totalQ) * 100;
        finalizeGameResult(retention, nextTimes, null, retention);
      }
    }, 1600);
  };

  // ============================================================================
  // HANDLERS FOR GAME 3: FACT FILTER
  // ============================================================================
  const handleFilterChoice = (chosenCategory: 'fact' | 'assumption') => {
    if (filterFeedback) return;
    const item = FACT_FILTER_ITEMS[filterIdx];
    const elapsedMs = Math.max(250, Math.round(performance.now() - itemStartTimeRef.current));
    const nextTimes = [...filterReactionTimes, elapsedMs];
    setFilterReactionTimes(nextTimes);

    const isCorrect = item.category === chosenCategory;
    const nextCorrect = isCorrect ? filterCorrectCount + 1 : filterCorrectCount;
    setFilterCorrectCount(nextCorrect);
    setFilterFeedback({
      correct: isCorrect,
      text: item.explanation,
    });

    setTimeout(() => {
      setFilterFeedback(null);
      const totalItems = FACT_FILTER_ITEMS.length;
      if (filterIdx + 1 < totalItems) {
        setFilterIdx((prev) => prev + 1);
        itemStartTimeRef.current = performance.now();
      } else {
        const accuracy = (nextCorrect / totalItems) * 100;
        finalizeGameResult(accuracy, nextTimes, null, null);
      }
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop/88 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface border border-accent/60 rounded-2xl max-w-3xl w-full p-6 lg:p-8 space-y-6 my-8 shadow-2xl"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-accent">
              <span>
                {mode === 'warmup'
                  ? 'الإحماء المعرفي قبل السيناريو (30 ثانية)'
                  : mode === 'corrective'
                  ? 'التمرين الإدراكي العلاجي بعد النتيجة'
                  : `تحدي بوصلة اليومي المتكامل · المحطة ${triadStepIndex + 1} من 4`}
              </span>
              <span>·</span>
              <span className="font-mono-num">{gameMeta.englishSubtitle}</span>
            </div>
            <h2 className="text-xl lg:text-2xl font-extrabold text-ink">
              {gameMeta.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-muted hover:text-ink bg-canvas rounded-lg border border-line cursor-pointer shrink-0"
          >
            إغلاق ✕
          </button>
        </div>

        {/* Daily Triad Progress Stepper */}
        {mode === 'daily_triad' && (
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: '1. فلتر الحقيقة والافتراض' },
              { label: '2. شبكة ذاكرة الأطراف' },
              { label: '3. رادار كبح الاندفاع' },
              { label: '4. سيناريو القرار اليومي' },
            ].map((step, idx) => {
              const isDone =
                idx < triadStepIndex ||
                (idx === triadStepIndex && (phase === 'summary' || phase === 'triad_complete'));
              const isCurrent = idx === triadStepIndex && phase !== 'triad_complete';
              return (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-colors ${
                    isDone
                      ? 'bg-ok/15 border-ok text-ok'
                      : isCurrent
                      ? 'bg-canvas border-accent text-ink'
                      : 'bg-canvas/40 border-line text-muted'
                  }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        )}

        {/* PHASE 1: BRIEFING */}
        {phase === 'briefing' && (
          <div className="space-y-6">
            {mode === 'warmup' && targetScenario && (
              <div className="p-4 rounded-xl bg-canvas border border-line space-y-1">
                <div className="text-xs text-accent font-bold">
                  تهيئة ذهنية قبل خوض سيناريو: «{targetScenario.title}»
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  يتطلب هذا السيناريو يقظة عالية في ({COGNITIVE_SKILLS[gameMeta.targetSkill].name}). يمكنك خوض هذا الإحماء السريع لمدة {gameMeta.durationSeconds} ثانية لتنشيط تركيزك وجمع بيانات سلوكية لتوأمك المعرفي، أو التخطي مباشرة للسيناريو.
                </p>
              </div>
            )}

            {mode === 'corrective' && correctiveReason && (
              <div className="p-4 rounded-xl bg-canvas border border-warn/50 space-y-1">
                <div className="text-xs text-warn font-bold">
                  لماذا رشّح لك المحرك هذا التمرين العلاجي الآن؟
                </div>
                <p className="text-xs text-ink leading-relaxed">{correctiveReason}</p>
              </div>
            )}

            <div className="p-6 rounded-2xl bg-canvas border border-line-subtle space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-muted">
                  المهارة المستهدفة:{' '}
                  <strong className="text-ink">
                    {COGNITIVE_SKILLS[gameMeta.targetSkill].name}
                  </strong>
                </span>
                <span className="font-mono-num text-accent font-bold">
                  المدة: ~{gameMeta.durationSeconds} ثانية · المكافأة: +30 XP
                </span>
              </div>

              <p className="text-sm text-ink leading-relaxed">
                {gameMeta.cognitivePurpose}
              </p>

              <div className="p-4 rounded-xl bg-surface border border-line text-xs text-muted leading-relaxed">
                <strong className="text-accent block mb-1">طريقة اللعب السريع:</strong>
                {gameMeta.instructions}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {mode === 'warmup' && targetScenario ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onProceedToScenario(targetScenario.id);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-canvas hover:bg-elevated text-xs font-semibold text-muted hover:text-ink border border-line cursor-pointer"
                >
                  تخطي الإحماء والدخول المباشر للسيناريو
                </button>
              ) : (
                <div className="text-xs text-muted">
                  تُقاس سرعة الاستجابة بالملي ثانية لتغذية التوأم المعرفي في الخادم.
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  resetCurrentGameState();
                  setPhase('playing');
                }}
                className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold cursor-pointer"
              >
                بدء التمرين الإدراكي الآن
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2A: PLAYING IMPULSE RADAR */}
        {phase === 'playing' && activeGameType === 'impulse_radar' && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-canvas border border-accent/60">
              <div className="text-xs font-bold text-accent mb-1">
                القاعدة المرجعية الثابتة (افحص كل إشارة ضد هذه القاعدة):
              </div>
              <p className="text-sm font-bold text-ink leading-relaxed">
                {radarChallenge.baseRule}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Interactive Canvas Radar */}
              <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-canvas border border-line">
                <canvas
                  ref={canvasRef}
                  width={160}
                  height={160}
                  className="rounded-full"
                />
                <div className="text-xs font-mono-num text-muted mt-2">
                  الإشارة {radarIndex + 1} / {radarChallenge.signals.length}
                </div>
              </div>

              {/* Active Signal Card */}
              <div className="md:col-span-8 p-5 rounded-2xl bg-canvas border border-line-subtle space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-accent">
                    {radarChallenge.signals[radarIndex].sourceLabel}
                  </span>
                  <span className="text-warn font-semibold">
                    {radarChallenge.signals[radarIndex].urgencyBadge}
                  </span>
                </div>

                <p className="text-base font-bold text-ink leading-relaxed">
                  «{radarChallenge.signals[radarIndex].statement}»
                </p>

                {radarFeedback ? (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold ${
                      radarFeedback.correct
                        ? 'bg-ok/15 border-ok text-ok'
                        : 'bg-bad/15 border-bad text-ink'
                    }`}
                  >
                    {radarFeedback.correct ? '✓ قراءة دقيقة: ' : '✕ فخ تسرع: '}
                    {radarFeedback.text}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleRadarAction(true)}
                      className="py-3 px-4 rounded-xl bg-warn hover:bg-accent-active text-on-accent text-xs font-extrabold cursor-pointer"
                    >
                      رصد تناقض حرج مع القاعدة!
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRadarAction(false)}
                      className="py-3 px-4 rounded-xl bg-surface hover:bg-surface-hover text-ink border border-ok text-xs font-bold cursor-pointer"
                    >
                      تريّث وتجاوز (متوافق مع القاعدة)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2B: PLAYING STAKEHOLDER MATRIX */}
        {phase === 'playing' && activeGameType === 'stakeholder_matrix' && (
          <div className="space-y-5">
            {matrixSubPhase === 'memorize' ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between p-4 rounded-xl bg-canvas border border-accent">
                  <div className="text-xs font-bold text-ink">
                    مرحلة الحفظ البصري: احفظ «الخطوط الحمراء» للأطراف الثلاثة قبل اختفائها!
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono-num font-extrabold text-accent">
                      {memorizeSecondsLeft}s
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMatrixSubPhase('recall');
                        itemStartTimeRef.current = performance.now();
                      }}
                      className="px-3 py-1 rounded-lg bg-accent text-on-accent text-xs font-bold cursor-pointer"
                    >
                      حفظتها · ابدأ الأسئلة الآن
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {STAKEHOLDER_MATRIX_CHALLENGE.stakeholders.map((st) => (
                    <div
                      key={st.id}
                      className="p-4 rounded-2xl bg-canvas border border-line-subtle space-y-2.5"
                    >
                      <div className="text-sm font-extrabold text-ink">{st.name}</div>
                      <div className="text-xs text-accent">{st.role}</div>
                      <div className="text-xs text-muted">
                        الهدف المعلن: {st.declaredGoal}
                      </div>
                      <div className="p-2.5 rounded-xl bg-bad/15 border border-bad/50 text-xs font-bold text-ink">
                        {st.redLineConstraint}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    اختبار الذاكرة العاملة وتقاطع المصالح · السؤال {matrixQuestionIdx + 1} من{' '}
                    {STAKEHOLDER_MATRIX_CHALLENGE.questions.length}
                  </span>
                  <span className="text-accent font-bold">
                    تذكر الخطوط الحمراء الثلاثة!
                  </span>
                </div>

                <div className="p-5 rounded-2xl bg-canvas border border-line-subtle space-y-4">
                  <h3 className="text-base font-extrabold text-ink leading-relaxed">
                    {STAKEHOLDER_MATRIX_CHALLENGE.questions[matrixQuestionIdx].dilemmaPrompt}
                  </h3>

                  {matrixFeedback ? (
                    <div
                      className={`p-4 rounded-xl border text-xs font-semibold ${
                        matrixFeedback.correct
                          ? 'bg-ok/15 border-ok text-ok'
                          : 'bg-bad/15 border-bad text-ink'
                      }`}
                    >
                      {matrixFeedback.text}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {STAKEHOLDER_MATRIX_CHALLENGE.questions[matrixQuestionIdx].options.map(
                        (opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              handleMatrixChoice(opt.isOptimal, opt.violatedStakeholderNote)
                            }
                            className="w-full p-4 rounded-xl bg-surface hover:bg-surface-hover border border-line hover:border-accent text-right text-xs font-bold text-ink transition-colors cursor-pointer"
                          >
                            {opt.text}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PHASE 2C: PLAYING FACT FILTER */}
        {phase === 'playing' && activeGameType === 'fact_filter' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                العبارة <strong className="font-mono-num text-ink">{filterIdx + 1}</strong> من{' '}
                <strong className="font-mono-num text-ink">{FACT_FILTER_ITEMS.length}</strong>
              </span>
              <span className="text-accent font-bold">
                المجال: {FACT_FILTER_ITEMS[filterIdx].domainLabel}
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-canvas border border-line-subtle space-y-5">
              <p className="text-base lg:text-lg font-bold text-ink leading-relaxed">
                {FACT_FILTER_ITEMS[filterIdx].statement}
              </p>

              {filterFeedback ? (
                <div
                  className={`p-4 rounded-xl border text-xs font-semibold ${
                    filterFeedback.correct
                      ? 'bg-ok/15 border-ok text-ok'
                      : 'bg-bad/15 border-bad text-ink'
                  }`}
                >
                  {filterFeedback.correct ? '✓ فرز منطقي صحيح: ' : '✕ انتبه: '}
                  {filterFeedback.text}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleFilterChoice('fact')}
                    className="py-3.5 px-5 rounded-xl bg-surface hover:bg-surface-hover border border-ok text-xs font-extrabold text-ok cursor-pointer"
                  >
                    حقيقة مبرهنة قابلة للقياس
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFilterChoice('assumption')}
                    className="py-3.5 px-5 rounded-xl bg-surface hover:bg-surface-hover border border-accent text-xs font-extrabold text-accent cursor-pointer"
                  >
                    افتراض خفي / انحياز استنتاجي
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PHASE 3: SUMMARY OF SINGLE GAME OR STEP IN TRIAD */}
        {phase === 'summary' && lastResult && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-canvas border border-ok space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-ok">
                  ✓ تم تسجيل القياس السلوكي وتحديث التوأم المعرفي (+{lastResult.xpEarned} XP)
                </div>
                <div className="text-xs font-mono-num text-accent font-bold">
                  الدرجة الإدراكية: {lastResult.score}%
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-surface border border-line">
                  <div className="text-[11px] text-muted">دقة التمييز المعرفي</div>
                  <div className="text-xl font-extrabold font-mono-num text-ink mt-0.5">
                    {lastResult.accuracyRate}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-line">
                  <div className="text-[11px] text-muted">متوسط زمن الاستجابة</div>
                  <div className="text-xl font-extrabold font-mono-num text-accent mt-0.5">
                    {lastResult.avgReactionTimeMs !== null
                      ? `${lastResult.avgReactionTimeMs} ms`
                      : 'غير مقاس'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-line">
                  <div className="text-[11px] text-muted">
                    {lastResult.gameType === 'stakeholder_matrix'
                      ? 'الاحتفاظ بذاكرة الأطراف'
                      : 'مؤشر ضبط الاندفاع'}
                  </div>
                  <div className="text-xl font-extrabold font-mono-num text-ok mt-0.5">
                    {lastResult.gameType === 'stakeholder_matrix'
                      ? lastResult.workingMemoryRetention !== null
                        ? `${lastResult.workingMemoryRetention}%`
                        : 'غير مقاس'
                      : lastResult.impulsivityIndex !== null
                      ? `${100 - lastResult.impulsivityIndex}%`
                      : 'غير مقاس'}
                  </div>
                </div>
              </div>

              <p className="text-xs text-ink leading-relaxed pt-2 border-t border-line">
                <strong className="text-accent">ملخص الأداء الفوري: </strong>
                {lastResult.diagnosticSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              {mode === 'warmup' && targetScenario && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onProceedToScenario(targetScenario.id);
                  }}
                  className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold cursor-pointer"
                >
                  الانطلاق الآن إلى سيناريو: «{targetScenario.title}»
                </button>
              )}

              {mode === 'corrective' && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold cursor-pointer"
                >
                  العودة إلى التقرير التحليلي بعد تحديث بصمتك المعرفية
                </button>
              )}

              {mode === 'daily_triad' && (
                <button
                  type="button"
                  onClick={() => {
                    if (triadStepIndex + 1 < DAILY_TRIAD_SEQUENCE.length) {
                      setTriadStepIndex((prev) => prev + 1);
                      resetCurrentGameState();
                      setPhase('briefing');
                    } else {
                      setPhase('triad_complete');
                    }
                  }}
                  className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold cursor-pointer"
                >
                  {triadStepIndex + 1 < DAILY_TRIAD_SEQUENCE.length
                    ? `الانتقال إلى اللعبة التالية (${triadStepIndex + 2}/3)`
                    : 'عرض حصيلة الثلاثية والانتقال لسيناريو القرار اليومي'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* PHASE 4: DAILY TRIAD COMPLETE -> LAUNCH DAILY SCENARIO OR ADAPTIVE AI */}
        {phase === 'triad_complete' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-canvas border-2 border-accent space-y-4">
              <div className="text-xs font-bold text-ok">
                ✓ اكتملت الألعاب الإدراكية الثلاث في تحدي بوصلة اليومي (+120 XP إجمالية)
              </div>
              <h3 className="text-xl font-extrabold text-ink">
                جاهز للمحطة الرابعة والأخيرة: تطبيق يقظتك في سيناريو القرار
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                تمت تغذية مؤشرات التمارين السريعة اليوم (التركيز التحليلي، الذاكرة العاملة للأطراف، وضبط الاندفاع) في ملفك المعرفي المحلي:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {triadResults.map((r, i) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-xl bg-surface border border-line space-y-1"
                  >
                    <div className="text-xs font-bold text-accent">
                      {i + 1}. {MICRO_GAMES_CATALOG[r.gameType].title}
                    </div>
                    <div className="text-lg font-extrabold font-mono-num text-ink">
                      {r.score}% ·{' '}
                      {r.avgReactionTimeMs !== null ? `${r.avgReactionTimeMs}ms` : 'غير مقاس'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {onGenerateAdaptiveFromTelemetry && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGenerateAdaptiveFromTelemetry();
                  }}
                  className="px-5 py-3 rounded-xl bg-canvas hover:bg-surface-hover border border-accent text-xs font-bold text-accent cursor-pointer"
                >
                  توليد سيناريو ذكي مخصص لمؤشراتي اليوم
                </button>
              )}

              {targetScenario && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onProceedToScenario(targetScenario.id);
                  }}
                  className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-sm font-extrabold cursor-pointer"
                >
                  بدء سيناريو التحدي اليومي: «{targetScenario.title}»
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
