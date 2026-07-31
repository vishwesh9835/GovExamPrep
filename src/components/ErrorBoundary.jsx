import { Component } from 'react';

/**
 * ErrorBoundary – catches React render errors so the entire app doesn't
 * crash to a blank white page when a component throws during rendering.
 *
 * Wrap any subtree:
 *   <ErrorBoundary>
 *     <YourComponent />
 *   </ErrorBoundary>
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In production you'd send this to an error tracking service (Sentry, etc.)
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-rose-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-extrabold text-slate-800 mb-2">Something went wrong</h1>
          <p className="text-slate-500 text-sm mb-6">
            An unexpected error occurred. Please refresh the page or go back to the home screen.
          </p>
          {this.state.error && (
            <p className="text-xs text-red-400 bg-red-50 rounded-xl p-3 mb-6 text-left font-mono break-all">
              {this.state.error.message}
            </p>
          )}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Reload Page
            </button>
            <a href="/" className="btn-secondary">
              Go Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
