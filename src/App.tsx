import { useState } from 'react';
import { AcademyView } from './components/AcademyView';
import { AdaptiveGeneratorModal } from './components/AdaptiveGeneratorModal';
import { AndroidBottomNav } from './components/AndroidBottomNav';
import {
  BaselineAssessmentModal,
  type BaselineModalStage,
} from './components/BaselineAssessmentModal';
import { CognitiveMicroGamesModal } from './components/CognitiveMicroGamesModal';
import { DashboardView } from './components/DashboardView';
import { GameplayView } from './components/GameplayView';
import { JourneyAndLibraryView } from './components/JourneyAndLibraryView';
import { LandingAndOnboarding } from './components/LandingAndOnboarding';
import { MainTab, Navbar } from './components/Navbar';
import { ObservatoryAndProfileView } from './components/ObservatoryAndProfileView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ThinkingLabView } from './components/ThinkingLabView';
import { ACADEMY_LESSONS } from './data/academyData';
import { recommendWarmupGameForScenario } from './engines/microGameEngine';
import { useTheme } from './hooks/useTheme';
import { useUserWorkspace } from './hooks/useUserWorkspace';
import {
  MicroGameContextMode,
  MicroGameType,
  Scenario,
} from './core/types';

export default function App() {
  const { theme, setTheme } = useTheme();
  const {
    profile,
    sessions,
    generatedScenarios,
    combinedScenarios,
    inProgressSession,
    toastMessage,
    findScenario,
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
  } = useUserWorkspace();
  const [activeTab, setActiveTab] = useState<MainTab>(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('tab');
      const allowed: MainTab[] = [
        'dashboard',
        'journey',
        'lab',
        'academy',
        'observatory',
        'achievements',
        'profile',
      ];
      if (param && allowed.includes(param as MainTab)) {
        return param as MainTab;
      }
    } catch {
      // ignore invalid URL
    }
    return 'dashboard';
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [selectedAcademyLessonId, setSelectedAcademyLessonId] = useState<string | null>(null);
  const [showOnboardingModal, setShowOnboardingModal] = useState<boolean>(false);
  const [baselineModalState, setBaselineModalState] = useState<{
    isOpen: boolean;
    stage: BaselineModalStage;
  }>({
    isOpen: false,
    stage: 'welcome',
  });
  const [generatorModalState, setGeneratorModalState] = useState<{
    isOpen: boolean;
    initialTab: 'adaptive' | 'real_life' | 'vault';
  }>({
    isOpen: false,
    initialTab: 'adaptive',
  });
  const [microGameModalState, setMicroGameModalState] = useState<{
    isOpen: boolean;
    mode: MicroGameContextMode;
    gameType: MicroGameType;
    targetScenario?: Scenario;
    correctiveReason?: string;
  }>({
    isOpen: false,
    mode: 'warmup',
    gameType: 'impulse_radar',
  });
  const activeSession = activeSessionId
    ? sessions.find((s) => s.id === activeSessionId) || null
    : null;
  const activeScenario = activeSession
    ? findScenario(activeSession.scenarioId) || null
    : null;

  /**
   * Immediately creates or resumes a ScenarioSession without showing the warmup prompt.
   */
  const launchScenarioSessionDirectly = (
    scenarioId: string,
    forceNewAttempt = false,
    explicitScenario?: Scenario
  ) => {
    const scenario = explicitScenario || findScenario(scenarioId) || combinedScenarios[0];
    const targetSession = createOrFindSession(scenario, forceNewAttempt);
    setActiveSessionId(targetSession.id);
  };

  /**
   * Starts or resumes a scenario; for fresh scenario starts, offers the 30-second
   * Pre-Scenario Cognitive Warmup (which the user can play or skip in 1 click).
   */
  const handleStartOrResumeScenario = (
    scenarioId: string,
    forceNewAttempt = false,
    explicitScenario?: Scenario
  ) => {
    const scenario = explicitScenario || findScenario(scenarioId) || combinedScenarios[0];
    const existingInProgress = !forceNewAttempt
      ? sessions.find((s) => s.scenarioId === scenario.id && s.status === 'in_progress')
      : undefined;

    if (existingInProgress) {
      setActiveSessionId(existingInProgress.id);
      return;
    }

    const recommendedGame = recommendWarmupGameForScenario(scenario);
    setMicroGameModalState({
      isOpen: true,
      mode: 'warmup',
      gameType: recommendedGame,
      targetScenario: scenario,
    });
  };

  const handleStartDailyTriad = (dailyScenario: Scenario) => {
    setMicroGameModalState({
      isOpen: true,
      mode: 'daily_triad',
      gameType: 'fact_filter',
      targetScenario: dailyScenario,
    });
  };

  const handleRecordMicroGameResult = recordMicroGame;

  const handleQuickResume = () => {
    if (inProgressSession) {
      setActiveSessionId(inProgressSession.id);
      return;
    }
    const nextUnplayed =
      combinedScenarios.find((s) => !profile.completedScenarioIds.includes(s.id)) ||
      combinedScenarios[0];
    handleStartOrResumeScenario(nextUnplayed.id);
  };

  const handleUpdateSession = updateSession;

  const handleScenarioCreated = (scenario: Scenario, launchImmediately: boolean) => {
    addGeneratedScenario(scenario);
    if (launchImmediately) {
      setGeneratorModalState((prev) => ({ ...prev, isOpen: false }));
      launchScenarioSessionDirectly(scenario.id, true, scenario);
    }
  };

  const handleDeleteGeneratedScenario = removeGeneratedScenario;

  const handleCompleteExercise = completeExercise;

  const handleCompleteLesson = completeLesson;

  const handleOpenAcademyLesson = (lessonId: string) => {
    const matched =
      ACADEMY_LESSONS.find((l) => l.id === lessonId) || ACADEMY_LESSONS[0];
    setSelectedAcademyLessonId(matched.id);
    setActiveSessionId(null);
    setActiveTab('academy');
  };

  const handleSelectTab = (tab: MainTab) => {
    if (tab === 'landing') {
      setShowOnboardingModal(true);
      return;
    }
    setActiveSessionId(null);
    setActiveTab(tab);
  };

  const handleResetData = () => {
    resetWorkspace();
    setActiveSessionId(null);
    setActiveTab('dashboard');
  };

  // If Onboarding / Landing View is explicitly open
  if (showOnboardingModal) {
    return (
      <LandingAndOnboarding
        profile={profile}
        onCompleteOnboarding={(updated) => {
          updateProfile(updated, 'تم تحديث بوصلتك المعرفية وتخصيص مسارك');
          setShowOnboardingModal(false);
          setActiveTab('dashboard');
        }}
        onStartImmediateScenario={() => {
          setShowOnboardingModal(false);
          handleStartOrResumeScenario(combinedScenarios[0].id);
        }}
        onStartBaselineAssessment={() => {
          setShowOnboardingModal(false);
          setBaselineModalState({ isOpen: true, stage: 'welcome' });
        }}
        onCloseModal={() => setShowOnboardingModal(false)}
      />
    );
  }

  // If currently inside an active simulation session
  if (activeSession && activeScenario) {
    return (
      <div className="min-h-screen bg-canvas text-ink">
        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 px-4 py-3 rounded-xl bg-surface border border-accent/60 text-xs font-bold text-ink shadow-xl">
            {toastMessage}
          </div>
        )}
        <GameplayView
          scenario={activeScenario}
          session={activeSession}
          profile={profile}
          onUpdateSession={handleUpdateSession}
          onUpdateProfile={(updated) => updateProfile(updated, '')}
          onReplayScenario={() => handleStartOrResumeScenario(activeScenario.id, true)}
          onExitToJourney={() => {
            setActiveSessionId(null);
            setActiveTab('journey');
          }}
          onOpenAcademyLesson={handleOpenAcademyLesson}
          onLaunchCorrectiveGame={(gameType, reason) => {
            setMicroGameModalState({
              isOpen: true,
              mode: 'corrective',
              gameType,
              targetScenario: activeScenario,
              correctiveReason: reason,
            });
          }}
        />
        {microGameModalState.isOpen && (
          <CognitiveMicroGamesModal
            mode={microGameModalState.mode}
            initialGameType={microGameModalState.gameType}
            profile={profile}
            targetScenario={microGameModalState.targetScenario}
            correctiveReason={microGameModalState.correctiveReason}
            onClose={() =>
              setMicroGameModalState((prev) => ({ ...prev, isOpen: false }))
            }
            onRecordGameResult={handleRecordMicroGameResult}
            onProceedToScenario={(scenarioId) =>
              launchScenarioSessionDirectly(scenarioId, true)
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col pb-24 md:pb-0">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onQuickResume={handleQuickResume}
        hasInProgressSession={Boolean(inProgressSession)}
        theme={theme}
        onChangeTheme={setTheme}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <DashboardView
            profile={profile}
            scenarios={combinedScenarios}
            sessions={sessions}
            generatedCount={generatedScenarios.length}
            onStartScenario={(id) => handleStartOrResumeScenario(id)}
            onStartDailyTriad={handleStartDailyTriad}
            onNavigateTab={handleSelectTab}
            onOpenGenerator={(tab) =>
              setGeneratorModalState({ isOpen: true, initialTab: tab })
            }
            onOpenBaseline={(stage = 'welcome') =>
              setBaselineModalState({ isOpen: true, stage })
            }
          />
        )}

        {activeTab === 'journey' && (
          <JourneyAndLibraryView
            profile={profile}
            scenarios={combinedScenarios}
            sessions={sessions}
            onStartScenario={(id, forceNew) => handleStartOrResumeScenario(id, forceNew)}
            onOpenGenerator={(tab) =>
              setGeneratorModalState({ isOpen: true, initialTab: tab })
            }
          />
        )}

        {activeTab === 'lab' && (
          <ThinkingLabView
            profile={profile}
            onCompleteExercise={handleCompleteExercise}
            onLaunchMicroGame={(gameType) =>
              setMicroGameModalState({
                isOpen: true,
                mode: 'corrective',
                gameType,
                correctiveReason:
                  'تمرين إدراكي مباشر من مختبر التفكير لرفع رصيد نقاط الخبرة (XP) ومعايرة التوأم المعرفي.',
              })
            }
          />
        )}

        {activeTab === 'academy' && (
          <AcademyView
            profile={profile}
            initialLessonId={selectedAcademyLessonId}
            onCompleteLesson={handleCompleteLesson}
            onLaunchScenario={(id) => handleStartOrResumeScenario(id)}
          />
        )}

        {(activeTab === 'observatory' ||
          activeTab === 'achievements' ||
          activeTab === 'profile') && (
          <ObservatoryAndProfileView
            key={activeTab}
            initialSection={activeTab}
            profile={profile}
            scenarios={combinedScenarios}
            sessions={sessions}
            onStartScenario={(id) => handleStartOrResumeScenario(id)}
            onUpdateProfile={(updated) => {
              updateProfile(updated, 'تم حفظ إعدادات الملف الشخصي بنجاح');
            }}
            onResetData={handleResetData}
            theme={theme}
            onChangeTheme={setTheme}
          />
        )}
      </main>

      {/* Hybrid Adaptive Self-Learning & Real-Life Dilemma Generator Modal */}
      {generatorModalState.isOpen && (
        <AdaptiveGeneratorModal
          profile={profile}
          allScenarios={combinedScenarios}
          generatedScenarios={generatedScenarios}
          initialTab={generatorModalState.initialTab}
          onClose={() =>
            setGeneratorModalState((prev) => ({ ...prev, isOpen: false }))
          }
          onScenarioCreated={handleScenarioCreated}
          onStartScenario={(id) => launchScenarioSessionDirectly(id, true)}
          onDeleteGeneratedScenario={handleDeleteGeneratedScenario}
        />
      )}

      {/* Cognitive Micro-Games Modal (Warmup, Corrective, Daily Triad) */}
      {microGameModalState.isOpen && (
        <CognitiveMicroGamesModal
          mode={microGameModalState.mode}
          initialGameType={microGameModalState.gameType}
          profile={profile}
          targetScenario={microGameModalState.targetScenario}
          correctiveReason={microGameModalState.correctiveReason}
          onClose={() =>
            setMicroGameModalState((prev) => ({ ...prev, isOpen: false }))
          }
          onRecordGameResult={handleRecordMicroGameResult}
          onProceedToScenario={(scenarioId) =>
            launchScenarioSessionDirectly(scenarioId, true)
          }
          onGenerateAdaptiveFromTelemetry={() =>
            setGeneratorModalState({ isOpen: true, initialTab: 'adaptive' })
          }
        />
      )}

      {/* Cognitive Baseline Assessment Modal (Order 06) */}
      {baselineModalState.isOpen && (
        <BaselineAssessmentModal
          profile={profile}
          initialStage={baselineModalState.stage}
          onClose={() =>
            setBaselineModalState((prev) => ({ ...prev, isOpen: false }))
          }
          onSavePreferences={(updated) => updateProfile(updated, '')}
          onUpdateProfile={(updated) => updateProfile(updated, '')}
          onSaveSelfAssessment={saveSelfAssessment}
          onStartOrResumeSession={openOrResumeBaseline}
          onStartReassessment={startNewBaselineReassessment}
          onSubmitAnswer={submitBaselineAnswer}
          onSkipTask={skipBaselineTaskItem}
          onPauseSession={pauseBaseline}
          onSkipAll={skipBaselineAll}
          onCompleteSession={completeBaseline}
          onOpenRecommendation={(targetType, targetId) => {
            if (targetType === 'lesson') {
              handleOpenAcademyLesson(targetId);
            } else if (targetType === 'exercise') {
              setActiveSessionId(null);
              setActiveTab('lab');
            } else {
              handleStartOrResumeScenario(targetId);
            }
          }}
        />
      )}

      {/* Subtle Footer with Quick Access to Onboarding / Vision & Profile */}
      <footer className="border-t border-line bg-canvas py-6 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-3">
            <span className="font-bold text-ink">بوصلة | BOUSALAH</span>
            <span>·</span>
            <span>فكّر أبعد، اختر بوعي، وافهم أعمق.</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() =>
                setGeneratorModalState({ isOpen: true, initialTab: 'adaptive' })
              }
              className="text-accent hover:underline font-bold cursor-pointer"
            >
              المولّد الذكي ومحاكاة الواقع
            </button>
            <button
              type="button"
              onClick={() => setShowOnboardingModal(true)}
              className="hover:text-accent transition-colors cursor-pointer"
            >
              عن المنصة وتخصيص المسار
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('achievements')}
              className="hover:text-accent transition-colors cursor-pointer"
            >
              المستويات والأوسمة
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('profile')}
              className="hover:text-accent transition-colors cursor-pointer"
            >
              الملف الشخصي وفحص المحرك
            </button>
          </div>
        </div>
      </footer>

      <AndroidBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      <OfflineIndicator />

      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-5 left-4 z-50 px-4 py-3 rounded-xl bg-surface border border-accent/60 text-xs font-bold text-ink shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
