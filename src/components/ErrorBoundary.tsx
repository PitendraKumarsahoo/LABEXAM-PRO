import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('LABEXAM PRO ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h1 className="text-xl font-bold text-[#0B1F3A] mb-2">Something interrupted your session</h1>
            <p className="text-slate-600 text-base leading-relaxed mb-4">
              Your active exam progress is preserved locally whenever possible. Reload to return safely to LABEXAM PRO.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-600 mb-6 break-words">
              {this.state.errorMessage.slice(0, 260)}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto px-6 py-3 bg-[#0B1F3A] text-white font-semibold rounded-xl hover:bg-[#132C50] transition-colors"
            >
              Reload LABEXAM PRO
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
