import React from 'react';
import { sanitizeErrorMessage } from '../core/errors';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * React ErrorBoundary for catching unexpected render/lifecycle errors in the UI tree.
 * NOTE: By React's contract, ErrorBoundary does NOT catch errors inside async callbacks,
 * event handlers, or server code — those are handled via typed AppError flows.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    const safeSummary = sanitizeErrorMessage(error?.message || 'render_error');
    console.error('[BOUSALAH UI Boundary]', safeSummary);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6"
        >
          <div className="bg-surface border border-line rounded-2xl max-w-md w-full p-8 text-center space-y-5 shadow-xl">
            <div className="w-12 h-12 mx-auto rounded-full border border-accent/60 bg-accent/10 flex items-center justify-center text-accent font-bold text-lg">
              !
            </div>
            <div className="space-y-2">
              <h1 className="text-lg font-bold text-ink">
                حدث خطأ غير متوقع في عرض هذه الواجهة
              </h1>
              <p className="text-sm text-muted leading-relaxed">
                بياناتك وسجل تقدمك محفوظان بأمان ولم يتم حذف أي شيء. يمكنك إعادة المحاولة لاستئناف جلستك فورًا.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-6 py-2.5 rounded-xl bg-accent text-on-accent font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
