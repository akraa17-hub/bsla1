import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_SCENARIOS } from '../data/scenarios';
import { ACHIEVEMENTS_CATALOG } from '../engines/achievementEngine';
import { createScenarioSession } from '../engines/decisionEngine';
import { generateFinalAnalysisReport } from '../engines/scoringEngine';
import {
  appendWithCap,
  buildExerciseActivityRecord,
  buildLessonActivityRecord,
  buildXpTransaction,
  MAX_STORED_ACTIVITY_RECORDS,
  MAX_STORED_XP_TRANSACTIONS,
} from '../services/evidenceTrackingService';
import {
  deleteGeneratedScenario,
  loadActiveProfileWithStatus,
  loadGeneratedScenarios,
  loadUserSessions,
  recordCompletedScenarioImpact,
  recordMicroGameResult,
  resetAllUserData,
  saveGeneratedScenario,
  saveProfile,
  saveUserSession,
  setStorageErrorListener,
} from '../services/storageService';
import {
  finalizeBaselineSession,
  pauseAndSaveBaselineSession,
  recordBaselineResponse,
  recordBaselineTaskSkip,
  saveSelfAssessmentSeparately,
  skipBaselineSession,
  startBaselineReassessment,
  startOrResumeBaselineSession,
} from '../services/baselineAssessmentService';
import type {
  BaselineAssessmentReport,
  BaselineAssessmentSession,
  MicroGameTelemetryResult,
  Scenario,
  ScenarioSession,
  SelfAssessmentRecord,
  UserProfile,
} from '../core/types';
import type { SubmitTaskResponseInput } from '../engines/baselineAssessmentEngine';

/**
 * Application-layer state hook coordinating user profile, scenario sessions,
 * generated scenarios, storage error notifications, and engine updates.
 * Keeps App.tsx focused on navigation, layout, and modals.
 */
export function useUserWorkspace() {
  const initialLoadRef = useRef<ReturnType<typeof loadActiveProfileWithStatus> | null>(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = loadActiveProfileWithStatus();
  }
  const [profile, setProfile] = useState<UserProfile>(() => initialLoadRef.current!.profile);
  const [sessions, setSessions] = useState<ScenarioSession[]>(() =>
    initialLoadRef.current!.status === 'error' ? [] : loadUserSessions(profile.id)
  );
  const [generatedScenarios, setGeneratedScenarios] = useState<Scenario[]>(() =>
    initialLoadRef.current!.status === 'error' ? [] : loadGeneratedScenarios(profile.id)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  useEffect(() => {
    setStorageErrorListener((err) => {
      triggerToast(err.userMessage);
    });
    const init = initialLoadRef.current;
    if (init?.status === 'error' && init.error) {
      triggerToast(init.error.userMessage);
    } else if (init?.status === 'migrated') {
      triggerToast('تمت ترقية بياناتك المحلية بأمان مع حماية سجلاتك الفعلية.');
    }
    return () => {
      setStorageErrorListener(null);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [triggerToast]);

  const combinedScenarios = useMemo(
    () => [...generatedScenarios, ...ALL_SCENARIOS],
    [generatedScenarios]
  );

  const findScenario = useCallback(
    (scenarioId: string): Scenario | undefined =>
      combinedScenarios.find((s) => s.id === scenarioId),
    [combinedScenarios]
  );

  const inProgressSession = useMemo(
    () => sessions.find((s) => s.status === 'in_progress'),
    [sessions]
  );

  const createOrFindSession = useCallback(
    (scenario: Scenario, forceNewAttempt = false): ScenarioSession => {
      const existingInProgress = !forceNewAttempt
        ? sessions.find((s) => s.scenarioId === scenario.id && s.status === 'in_progress')
        : undefined;

      if (existingInProgress) {
        return existingInProgress;
      }

      const previousAttempts = sessions.filter((s) => s.scenarioId === scenario.id).length;
      const newSession = createScenarioSession(scenario, previousAttempts + 1, profile.id);
      const updatedSessions = saveUserSession(profile.id, newSession);
      setSessions(updatedSessions);
      return newSession;
    },
    [profile.id, sessions]
  );

  const updateSession = useCallback(
    (updatedSession: ScenarioSession, isNewlyCompleted: boolean) => {
      const nextSessions = saveUserSession(profile.id, updatedSession);
      setSessions(nextSessions);

      if (isNewlyCompleted) {
        // Guard against duplicate completion triggers for the same session ID
        if (profile.processedSessionIds?.includes(updatedSession.id)) {
          return;
        }
        const scenario = findScenario(updatedSession.scenarioId);
        if (scenario) {
          const previousUnlocked = new Set(profile.unlockedAchievementIds);
          const report = generateFinalAnalysisReport(scenario, updatedSession);
          const updatedProfile = recordCompletedScenarioImpact(
            profile,
            scenario,
            updatedSession,
            report
          );
          setProfile(updatedProfile);

          const newlyUnlockedIds = updatedProfile.unlockedAchievementIds.filter(
            (id) => !previousUnlocked.has(id)
          );
          if (newlyUnlockedIds.length > 0) {
            const badge = ACHIEVEMENTS_CATALOG.find((a) => a.id === newlyUnlockedIds[0]);
            if (badge) {
              triggerToast(`إنجاز جديد: ${badge.title} (+${badge.xpReward} XP)`);
              return;
            }
          }
          triggerToast(`اكتمل تحليل القرار وتحديث التوأم المعرفي (+${report.xpEarned} XP)`);
        }
      }
    },
    [findScenario, profile, triggerToast]
  );

  const recordMicroGame = useCallback(
    (result: MicroGameTelemetryResult, completedFullDailyTriad: boolean) => {
      const updatedProfile = recordMicroGameResult(
        profile,
        result,
        completedFullDailyTriad
      );
      setProfile(updatedProfile);
      if (completedFullDailyTriad) {
        triggerToast('اكتملت الألعاب الثلاث في الثلاثية اليومية وتحدّث التوأم المعرفي (+120 XP)');
      } else {
        triggerToast(`تم تحديث القياس السلوكي في التوأم المعرفي (+${result.xpEarned} XP)`);
      }
    },
    [profile, triggerToast]
  );

  const addGeneratedScenario = useCallback(
    (scenario: Scenario) => {
      const nextList = saveGeneratedScenario(profile.id, scenario);
      setGeneratedScenarios(nextList);
      triggerToast(`تم توليد وحفظ السيناريو الذكي: «${scenario.title}»`);
    },
    [profile.id, triggerToast]
  );

  const removeGeneratedScenario = useCallback(
    (scenarioId: string) => {
      const nextList = deleteGeneratedScenario(profile.id, scenarioId);
      setGeneratedScenarios(nextList);
      triggerToast('تم حذف السيناريو المولّد من أرشيفك');
    },
    [profile.id, triggerToast]
  );

  const completeExercise = useCallback(
    (exerciseId: string, earnedXp: number) => {
      if (profile.completedExerciseIds.includes(exerciseId)) {
        triggerToast('تمت مراجعة التمرين المعرفي بنجاح');
        return;
      }
      const previousUnlocked = new Set(profile.unlockedAchievementIds);
      const activity = buildExerciseActivityRecord(profile.id, exerciseId, earnedXp);
      const xpTx = buildXpTransaction({
        userId: profile.id,
        sourceType: 'exercise_completion',
        amount: earnedXp,
        reason: `إكمال تمرين مختبر التفكير: ${exerciseId}`,
        activityId: activity.activityId,
        idempotencyKey: `xp:${activity.idempotencyKey}`,
      });
      const nextProfile = saveProfile(
        {
          ...profile,
          xp: profile.xp + earnedXp,
          completedExerciseIds: [...profile.completedExerciseIds, exerciseId],
          activityRecords: appendWithCap(
            profile.activityRecords,
            [activity],
            MAX_STORED_ACTIVITY_RECORDS
          ),
          xpTransactions: appendWithCap(
            profile.xpTransactions,
            [xpTx],
            MAX_STORED_XP_TRANSACTIONS
          ),
        },
        { markActivity: true }
      );
      setProfile(nextProfile);

      const newlyUnlockedIds = nextProfile.unlockedAchievementIds.filter(
        (id) => !previousUnlocked.has(id)
      );
      if (newlyUnlockedIds.length > 0) {
        const badge = ACHIEVEMENTS_CATALOG.find((a) => a.id === newlyUnlockedIds[0]);
        if (badge) {
          triggerToast(`إنجاز جديد: ${badge.title} (+${badge.xpReward} XP)`);
          return;
        }
      }
      triggerToast(`أحسنت! اكتسبت +${earnedXp} XP في مختبر التفكير`);
    },
    [profile, triggerToast]
  );

  const completeLesson = useCallback(
    (lessonId: string, earnedXp: number) => {
      if (profile.completedLessonIds.includes(lessonId)) {
        triggerToast('تمت مراجعة المفهوم المعرفي بنجاح');
        return;
      }
      const previousUnlocked = new Set(profile.unlockedAchievementIds);
      const activity = buildLessonActivityRecord(profile.id, lessonId, earnedXp);
      const xpTx = buildXpTransaction({
        userId: profile.id,
        sourceType: 'lesson_completion',
        amount: earnedXp,
        reason: `إكمال درس الأكاديمية: ${lessonId}`,
        activityId: activity.activityId,
        idempotencyKey: `xp:${activity.idempotencyKey}`,
      });
      const nextProfile = saveProfile(
        {
          ...profile,
          xp: profile.xp + earnedXp,
          completedLessonIds: [...profile.completedLessonIds, lessonId],
          activityRecords: appendWithCap(
            profile.activityRecords,
            [activity],
            MAX_STORED_ACTIVITY_RECORDS
          ),
          xpTransactions: appendWithCap(
            profile.xpTransactions,
            [xpTx],
            MAX_STORED_XP_TRANSACTIONS
          ),
        },
        { markActivity: true }
      );
      setProfile(nextProfile);

      const newlyUnlockedIds = nextProfile.unlockedAchievementIds.filter(
        (id) => !previousUnlocked.has(id)
      );
      if (newlyUnlockedIds.length > 0) {
        const badge = ACHIEVEMENTS_CATALOG.find((a) => a.id === newlyUnlockedIds[0]);
        if (badge) {
          triggerToast(`إنجاز جديد: ${badge.title} (+${badge.xpReward} XP)`);
          return;
        }
      }
      triggerToast(`اكتملت قراءة المفهوم (+${earnedXp} XP)`);
    },
    [profile, triggerToast]
  );

  const updateProfile = useCallback(
    (updated: UserProfile, toast = 'تم حفظ إعدادات الملف الشخصي بنجاح') => {
      const saved = saveProfile(updated);
      setProfile(saved);
      if (toast) {
        triggerToast(toast);
      }
      return saved;
    },
    [triggerToast]
  );

  const saveSelfAssessment = useCallback(
    (record: SelfAssessmentRecord): boolean => {
      const res = saveSelfAssessmentSeparately(profile, record);
      if (!res.ok) {
        triggerToast(res.error.userMessage);
        return false;
      }
      setProfile(res.profile);
      return true;
    },
    [profile, triggerToast]
  );

  const openOrResumeBaseline = useCallback((): BaselineAssessmentSession | null => {
    const res = startOrResumeBaselineSession(profile);
    if (!res.ok || !res.session) {
      if (!res.ok) triggerToast(res.error.userMessage);
      return null;
    }
    setProfile(res.profile);
    return res.session;
  }, [profile, triggerToast]);

  const startNewBaselineReassessment = useCallback((): BaselineAssessmentSession | null => {
    const res = startBaselineReassessment(profile);
    if (!res.ok || !res.session) {
      if (!res.ok) triggerToast(res.error.userMessage);
      return null;
    }
    setProfile(res.profile);
    return res.session;
  }, [profile, triggerToast]);

  const submitBaselineAnswer = useCallback(
    (
      sessionId: string,
      taskId: string,
      input: SubmitTaskResponseInput
    ): BaselineAssessmentSession | null => {
      const res = recordBaselineResponse(profile, sessionId, taskId, input);
      if (!res.ok || !res.session) {
        if (!res.ok) triggerToast(res.error.userMessage);
        return null;
      }
      setProfile(res.profile);
      return res.session;
    },
    [profile, triggerToast]
  );

  const skipBaselineTaskItem = useCallback(
    (sessionId: string, taskId: string): BaselineAssessmentSession | null => {
      const res = recordBaselineTaskSkip(profile, sessionId, taskId);
      if (!res.ok || !res.session) {
        if (!res.ok) triggerToast(res.error.userMessage);
        return null;
      }
      setProfile(res.profile);
      return res.session;
    },
    [profile, triggerToast]
  );

  const pauseBaseline = useCallback(
    (sessionId: string): BaselineAssessmentSession | null => {
      const res = pauseAndSaveBaselineSession(profile, sessionId);
      if (!res.ok || !res.session) {
        if (!res.ok) triggerToast(res.error.userMessage);
        return null;
      }
      setProfile(res.profile);
      triggerToast('تم حفظ تقدم التقييم الأولي محليًا ويمكنك استئنافه لاحقًا.');
      return res.session;
    },
    [profile, triggerToast]
  );

  const skipBaselineAll = useCallback(
    (sessionId?: string): boolean => {
      const res = skipBaselineSession(profile, sessionId);
      if (!res.ok) {
        triggerToast(res.error.userMessage);
        return false;
      }
      setProfile(res.profile);
      triggerToast('تم تأجيل التقييم الأولي — يمكنك العودة إليه في أي وقت.');
      return true;
    },
    [profile, triggerToast]
  );

  const completeBaseline = useCallback(
    (
      sessionId: string
    ): { session: BaselineAssessmentSession; report: BaselineAssessmentReport } | null => {
      const res = finalizeBaselineSession(profile, sessionId);
      if (!res.ok || !res.session || !res.report) {
        if (!res.ok) triggerToast(res.error.userMessage);
        return null;
      }
      setProfile(res.profile);
      if (!res.wasDuplicate) {
        triggerToast('اكتمل التقييم الأولي وحُفظت نقطة الانطلاق المعرفية بأمان.');
      }
      return { session: res.session, report: res.report };
    },
    [profile, triggerToast]
  );

  const resetWorkspace = useCallback(() => {
    const freshProfile = resetAllUserData(profile.id);
    setProfile(freshProfile);
    setSessions([]);
    setGeneratedScenarios([]);
    triggerToast('تمت إعادة ضبط سجل المحاكاة والعودة إلى نقطة البداية');
    return freshProfile;
  }, [profile.id, triggerToast]);

  return {
    profile,
    sessions,
    generatedScenarios,
    combinedScenarios,
    inProgressSession,
    toastMessage,
    findScenario,
    triggerToast,
    createOrFindSession,
    updateSession,
    recordMicroGame,
    addGeneratedScenario,
    removeGeneratedScenario,
    completeExercise,
    completeLesson,
    updateProfile,
    saveSelfAssessment,
    openOrResumeBaseline,
    startNewBaselineReassessment,
    submitBaselineAnswer,
    skipBaselineTaskItem,
    pauseBaseline,
    skipBaselineAll,
    completeBaseline,
    resetWorkspace,
  };
}
