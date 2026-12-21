import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="p-4 rounded-xl bg-ok/10 border border-ok/40 text-xs font-bold text-ok flex items-center gap-2">
          <Smartphone className="w-4 h-4 shrink-0" />
          التطبيق مثبّت ويعمل بوضع التطبيق المستقل (Standalone App)
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'card') {
    return (
      <>
        <div className="p-5 rounded-xl bg-canvas border border-line space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <Smartphone className="w-4 h-4 text-accent" />
                تثبيت بوصلة كتطبيق أندرويد
              </div>
              <p className="text-xs text-muted leading-relaxed">
                أضف «بوصلة» إلى شاشتك الرئيسية لتشغيله بملء الشاشة، مع حفظ السيناريوهات والبيانات للعمل دون اتصال.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {isInstallable ? 'تثبيت التطبيق الآن' : 'طريقة التثبيت على الأندرويد والهاتف'}
          </button>
        </div>

        {showGuide && (
          <InstallGuideModal
            isIOS={isIOS}
            isAndroid={isAndroid}
            onClose={() => setShowGuide(false)}
          />
        )}
      </>
    );
  }

  // Only show compact header button when natively installable or on mobile devices
  if (!isInstallable && !isIOS && !isAndroid) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="تثبيت تطبيق بوصلة على الأندرويد"
        className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-surface hover:bg-surface-hover text-accent border border-accent/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">تثبيت التطبيق</span>
      </button>

      {showGuide && (
        <InstallGuideModal
          isIOS={isIOS}
          isAndroid={isAndroid}
          onClose={() => setShowGuide(false)}
        />
      )}
    </>
  );
};

const InstallGuideModal: React.FC<{
  isIOS: boolean;
  isAndroid: boolean;
  onClose: () => void;
}> = ({ isIOS, isAndroid, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-surface border border-line-subtle p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-accent" />
            <h3 className="text-base font-extrabold text-ink">
              {isIOS
                ? 'تثبيت «بوصلة» على iPhone / iPad'
                : 'تثبيت «بوصلة» على هاتف أندرويد'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="space-y-3 text-sm text-ink list-decimal list-inside leading-relaxed">
            <li>
              اضغط على زر <strong>المشاركة (Share)</strong> في شريط Safari.
            </li>
            <li>
              مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
            </li>
            <li>
              اضغط <strong>إضافة (Add)</strong> ليظهر تطبيق «بوصلة» بأيقونته المستقلة.
            </li>
          </ol>
        ) : (
          <div className="space-y-4">
            <ol className="space-y-3 text-sm text-ink list-decimal list-inside leading-relaxed">
              <li>
                افتح هذا الرابط داخل متصفح <strong>Google Chrome</strong> على جهاز أندرويد.
              </li>
              <li>
                اضغط على قائمة <strong>⋮</strong> (الثلاث نقاط) في أعلى الشاشة.
              </li>
              <li>
                اختر <strong>تثبيت التطبيق (Install app)</strong> أو{' '}
                <strong>إضافة إلى الشاشة الرئيسية</strong>.
              </li>
              <li>
                بعد التثبيت سيعمل «بوصلة» كتطبيق أندرويد مستقل بملء الشاشة ويدعم العمل دون إنترنت.
              </li>
            </ol>
            {!isAndroid && (
              <p className="text-xs text-muted bg-canvas border border-line rounded-xl p-3">
                في متصفح Chrome أو Edge على الكمبيوتر يمكنك أيضًا الضغط على أيقونة التثبيت في شريط العنوان لتجربته كنافذة تطبيق مستقلة.
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent text-xs font-extrabold cursor-pointer"
        >
          فهمت، إغلاق
        </button>
      </div>
    </div>
  );
};
