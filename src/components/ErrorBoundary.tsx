import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      let displayMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          displayMessage = `${parsed.error} (Operation: ${parsed.operationType || 'unknown'})`;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-2xl rounded-xl border border-amber-300 bg-white p-8 text-[#0F172A]"
        >
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-amber-100 p-2.5 text-[#B45309]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                Something went wrong while loading this section
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {displayMessage}
              </p>
              <button
                type="button"
                onClick={this.handleReset}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1034A6] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1943C2]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
