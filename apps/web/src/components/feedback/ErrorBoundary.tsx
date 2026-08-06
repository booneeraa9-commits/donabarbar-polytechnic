/**
 * Global error boundary — catches render-time errors and shows them
 * instead of an unexplained white page. Also reports to console.
 */

import { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Copy, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: string | null;
  copied: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null, errorInfo: null, copied: false };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary] Caught error:', error, info);
    this.setState({ errorInfo: info.componentStack ?? null });
  }

  reset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, copied: false });
  };

  copyError = () => {
    const text = `Error: ${this.state.error?.message}\n\n${this.state.error?.stack ?? ''}\n\nComponent stack:\n${this.state.errorInfo ?? ''}`;
    navigator.clipboard.writeText(text);
    this.setState({ copied: true });
    setTimeout(() => this.setState({ copied: false }), 2000);
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback && this.state.error) {
      return this.props.fallback(this.state.error, this.reset);
    }

    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="card max-w-2xl w-full p-8">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-danger-100 dark:bg-danger-500/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-danger-600 dark:text-danger-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Something went wrong
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                The page crashed while rendering. The error details are below — please share them
                with the developer if this keeps happening.
              </p>

              <div className="mt-4 p-3 rounded-md bg-danger-50 dark:bg-danger-500/10 border border-danger-200 dark:border-danger-500/30">
                <p className="text-sm font-mono text-danger-900 dark:text-danger-300 break-words">
                  {this.state.error?.message ?? 'Unknown error'}
                </p>
              </div>

              {this.state.errorInfo && (
                <details className="mt-3">
                  <summary className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer hover:underline">
                    Show component stack
                  </summary>
                  <pre className="mt-2 p-3 rounded-md bg-gray-100 dark:bg-gray-800 text-xs font-mono text-gray-800 dark:text-gray-200 overflow-x-auto max-h-64">
                    {this.state.errorInfo}
                  </pre>
                </details>
              )}

              <div className="mt-6 flex items-center gap-2 flex-wrap">
                <button onClick={this.reset} className="btn-primary">
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </button>
                <Link to="/app/dashboard" className="btn-secondary">
                  <Home className="h-4 w-4" />
                  Go to dashboard
                </Link>
                <button onClick={this.copyError} className="btn-secondary">
                  {this.state.copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {this.state.copied ? 'Copied!' : 'Copy error'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
