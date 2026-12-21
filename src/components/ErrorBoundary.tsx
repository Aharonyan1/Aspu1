import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Անհայտ սխալ',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      window.localStorage.removeItem('optics8_questions_v1');
      window.localStorage.removeItem('optics8_history_v1');
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-rose-700">
                Ծրագրային սխալ
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                Չհաջողվեց բեռնել էջը
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Տեղի է ունեցել անսպասելի սխալ։ Փորձի՛ր թարմացնել էջը կամ
                վերականգնել բրաուզերի պահված տվյալները։
              </p>
            </div>

            {this.state.errorMessage && (
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700 break-words">
                {this.state.errorMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Թարմացնել էջը
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer"
              >
                Վերականգնել տվյալները
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
