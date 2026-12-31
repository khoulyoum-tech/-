import React from 'react';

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
      message: error?.message || 'Unexpected application error',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{
            backgroundColor: 'var(--bg-canvas, #F8F5EE)',
            color: 'var(--text-primary, #14221D)',
          }}
        >
          <div
            className="max-w-md w-full rounded-3xl p-7 text-center space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface, #FFFFFF)',
              border: '1px solid var(--border-subtle, #E2DDD2)',
            }}
          >
            <h2 className="text-lg font-bold">حدث خطأ غير متوقع</h2>
            <p className="text-xs opacity-75 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-semibold"
              style={{
                backgroundColor: 'var(--accent-primary, #14533C)',
                color: 'var(--accent-contrast, #FFFFFF)',
              }}
            >
              إعادة المحاولة / Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
