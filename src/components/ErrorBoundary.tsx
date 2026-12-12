import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; path?: string };
        if (parsed.error) {
          friendly = `Database access notice (${parsed.path || 'record'}): ${parsed.error}`;
        }
      } catch {
        // Plain message
      }

      return (
        <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-rose-700">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold">Something Interrupted This View</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed break-words">{friendly}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#142F5C] transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
