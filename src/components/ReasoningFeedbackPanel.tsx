import React, { useState } from 'react';
import { RUBRIC_LEVEL_ARABIC_LABELS } from '../core/baselineAssessmentModel';
import type {
  ReasoningAnalysisInput,
  ReasoningAnalysisRecord,
} from '../core/reasoningAnalysisModel';
import { COGNITIVE_INDICATOR_REGISTRY } from '../core/cognitiveIndicators';
import {
  findLatestReasoningRecordForResponse,
  requestSemanticReasoningAnalysis,
  savePendingReasoningResponseLocal,
} from '../services/reasoningAnalysisService';
import { getPlatformCapabilities } from '../platform/platformAdapter';
import type { UserProfile } from '../core/types';

interface ReasoningFeedbackPanelProps {
  profile: UserProfile;
  analysisInput: ReasoningAnalysisInput;
  title?: string;
  compact?: boolean;
  onProfileUpdated?: (updated: UserProfile) => void;
}

export const ReasoningFeedbackPanel: React.FC<ReasoningFeedbackPanelProps> = ({
  profile,
  analysisInput,
  title = 'التحليل الدلالي للتبرير (اختياري)',
  compact = false,
  onProfileUpdated,
}) => {
  const existingRecord: ReasoningAnalysisRecord | null = findLatestReasoningRecordForResponse(
    profile,
    analysisInput.responseId
  );

  const [isLoading, setIsLoading] = useState(false);
  const [consentChecked, setConsentChecked] = useState(
    existingRecord?.externalAiConsentGranted ?? false
  );
  const [localError, setLocalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const hasText = analysisInput.originalText.trim().length > 0;
  if (!hasText) {
    return null;
  }

  const isRemoteApiConfigured = getPlatformCapabilities().isRemoteApiConfigured;

  const handleSaveLocalOnly = () => {
    setLocalError(null);
    const saved = savePendingReasoningResponseLocal({
      profile,
      input: analysisInput,
      externalAiConsentGranted: false,
    });
    if (!saved.ok) {
      setLocalError(saved.error.message);
      return;
    }
    setStatusMessage('حُفظت استجابتك الأصلية محليًا دون إرسالها إلى خدمة ذكاء اصطناعي خارجية.');
    onProfileUpdated?.(saved.profile);
  };

  const handleAnalyze = async () => {
    if (!consentChecked) {
      setLocalError('يرجى تأكيد الموافقة على إرسال نص الاستجابة فقط (دون بيانات شخصية) لخدمة التحليل الخارجي.');
      return;
    }
    setLocalError(null);
    setStatusMessage(null);
    setIsLoading(true);
    try {
      const outcome = await requestSemanticReasoningAnalysis({
        profile,
        input: analysisInput,
        externalAiConsentGranted: true,
      });
      onProfileUpdated?.(outcome.profile);
      if (outcome.fallbackFeedback) {
        setLocalError(outcome.fallbackFeedback.summaryArabic);
      } else if (outcome.wasDuplicate) {
        setStatusMessage('تم عرض التحليل المتحقق منه مسبقًا دون تكرار الأدلة.');
      } else {
        setStatusMessage('اكتمل التحليل البنيوي وحُفظت الملاحظات المرتبطة بنصك.');
      }
    } catch (err: unknown) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'تعذر إتمام التحليل الآن. حُفظ نصك الأصلي ويمكنك متابعة التدريب.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const result = existingRecord?.result;
  const lifecycle = existingRecord?.lifecycleStatus ?? 'NOT_REQUESTED';

  return (
    <div
      className={`bg-canvas border border-line rounded-xl ${compact ? 'p-3.5 space-y-2.5' : 'p-4 space-y-3'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-accent">{title}</div>
        <span className="text-[11px] text-muted">
          {lifecycle === 'VALIDATED'
            ? 'تحليل متحقق بنيويًا'
            : lifecycle === 'PENDING'
            ? 'بانتظار التحليل'
            : lifecycle === 'RETRYABLE' || lifecycle === 'FAILED'
            ? 'تعذر التحليل — النص محفوظ'
            : 'محفوظ محليًا'}
        </span>
      </div>

      {/* Original verbatim quote display */}
      <div className="p-2.5 rounded-lg bg-surface border border-line-subtle text-xs text-ink leading-relaxed">
        <div className="text-[11px] text-muted mb-1">نصك الأصلي المحفوظ كما كتبته:</div>
        <div className="whitespace-pre-wrap break-words">{analysisInput.originalText}</div>
      </div>

      {/* Action Controls when not yet validated */}
      {!result && (
        <div className="space-y-2.5">
          {!isRemoteApiConfigured && (
            <div className="p-2.5 rounded-lg bg-surface border border-warn/40 text-[11px] text-warn leading-relaxed">
              خدمات الذكاء الاصطناعي غير متصلة بهذه النسخة المحلية حاليًا. يمكنك حفظ استجابتك محليًا ومتابعة جميع التدريبات والاختبارات دون إنترنت.
            </div>
          )}

          {isRemoteApiConfigured && (
            <label className="flex items-start gap-2 text-[11px] text-muted leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <span>
                أوافق على إرسال نص هذا التبرير وسياق المهمة فقط (دون اسمي أو بريدي أو سجلي) إلى خدمة ذكاء اصطناعي خارجية لتحليله تعليميًا.
              </span>
            </label>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {isRemoteApiConfigured && (
              <button
                type="button"
                disabled={isLoading}
                onClick={handleAnalyze}
                className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent text-xs font-bold transition-colors cursor-pointer"
              >
                {isLoading
                  ? 'جارٍ التحليل الدلالي...'
                  : lifecycle === 'RETRYABLE' || lifecycle === 'FAILED'
                  ? 'إعادة محاولة التحليل'
                  : 'تحليل التبرير الآن'}
              </button>
            )}
            <button
              type="button"
              disabled={isLoading}
              onClick={handleSaveLocalOnly}
              className="px-3.5 py-2 rounded-lg bg-surface border border-line-strong text-xs font-semibold text-ink hover:border-accent transition-colors cursor-pointer"
            >
              حفظ محليًا دون إرسال خارجي
            </button>
          </div>
        </div>
      )}

      {/* Honest status & error messages */}
      {(localError || existingRecord?.lastErrorMessage) && !result && (
        <div className="p-2.5 rounded-lg bg-surface border border-warn/50 text-xs text-warn leading-relaxed">
          {localError || existingRecord?.lastErrorMessage}
        </div>
      )}
      {statusMessage && (
        <div className="text-[11px] text-ok">{statusMessage}</div>
      )}

      {/* Validated Result */}
      {result && (
        <div className="space-y-3 pt-1">
          <p className="text-xs text-ink leading-relaxed">{result.feedback.summaryArabic}</p>

          {result.feedback.strengths.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-ok">ما ظهر بوضوح في استدلالك:</div>
              <ul className="space-y-1 text-xs text-ink list-disc list-inside leading-relaxed">
                {result.feedback.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {result.feedback.needsSupport.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-warn">جوانب تحتاج إلى دعم أو توضيح:</div>
              <ul className="space-y-1 text-xs text-ink list-disc list-inside leading-relaxed">
                {result.feedback.needsSupport.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {result.feedback.assumptionToReview && (
            <div className="p-2.5 rounded-lg bg-surface border border-line text-xs text-muted leading-relaxed">
              <span className="font-bold text-ink">افتراض يستحق المراجعة: </span>
              {result.feedback.assumptionToReview}
            </div>
          )}

          {result.feedback.clarifyingQuestion && (
            <div className="p-2.5 rounded-lg bg-surface border border-accent/40 text-xs text-ink leading-relaxed">
              <span className="font-bold text-accent">سؤال استيضاحي لتعميق التفكير: </span>
              {result.feedback.clarifyingQuestion}
            </div>
          )}

          {/* Eligible Indicator Assessments with Verified Quotes */}
          {result.indicatorAssessments.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-muted">المؤشرات المرصودة والمقتطفات الموثقة:</div>
              <div className="space-y-1.5">
                {result.indicatorAssessments.map((ia) => {
                  const def = COGNITIVE_INDICATOR_REGISTRY[ia.indicatorId];
                  const levelLabel =
                    ia.performanceLevel === 'NOT_ASSESSED'
                      ? 'غير مقاس'
                      : RUBRIC_LEVEL_ARABIC_LABELS[ia.performanceLevel];
                  return (
                    <div
                      key={ia.indicatorId}
                      className="p-2.5 rounded-lg bg-surface border border-line-subtle space-y-1 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-ink">
                          {def?.arabicName ?? ia.indicatorId} ({ia.indicatorId})
                        </span>
                        <span className={ia.isEvidenceEligible ? 'text-accent font-bold' : 'text-muted'}>
                          {levelLabel}
                        </span>
                      </div>
                      {ia.evidenceSpan && (
                        <div className="text-[11px] text-muted border-r-2 border-accent/50 pr-2">
                          «{ia.evidenceSpan.quote}»
                        </div>
                      )}
                      <div className="text-[11px] text-muted leading-relaxed">{ia.explanation}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {result.qualityMeta.promptInjectionDetected && (
            <div className="text-[11px] text-warn">
              تم التعامل مع العبارات الموجهة للمحلل كبيانات نصية فقط دون تغيير سياسة التقييم.
            </div>
          )}

          <div className="text-[11px] text-muted pt-1 border-t border-line-subtle leading-relaxed">
            {result.feedback.educationalOnlyNotice} · جميع الأدلة الناتجة من هذه الاستجابة تُجمع في مصدر واحد لمنع تضخيم الكفاية.
          </div>
        </div>
      )}
    </div>
  );
};
