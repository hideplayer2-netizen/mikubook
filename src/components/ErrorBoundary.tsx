import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-surface border border-line rounded-2xl p-8 text-center">
            <h1 className="text-xl font-semibold text-ink tracking-tight">
              화면을 불러오지 못했어요
            </h1>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed">
              일시적인 오류가 발생했습니다. 잠시 후 페이지를 다시 불러와 주세요.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-miku-600 rounded-xl hover:bg-miku-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors cursor-pointer"
            >
              새로고침
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
