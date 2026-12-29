import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Something interrupted this view. Please reload to continue.';
      if (this.state.message.includes('Quota exceeded')) {
        friendlyMessage =
          'Daily database quota limit has been reached. Quota resets automatically at midnight Pacific.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'You do not have permission for this record. Please sign in with an authorized account.';
      }
      return (
        <div className="min-h-screen bg-[#070707] text-[#F6F4EE] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-[#101010] border border-[#C8A24D]/30 p-8 text-center">
            <p className="text-xs tracking-[0.22em] text-[#C8A24D] uppercase mb-3">
              Teslim Cosanostra Consult
            </p>
            <h1 className="font-display text-3xl text-[#F6F4EE] mb-4">View Interrupted</h1>
            <p className="text-sm text-[#BEB8AA] leading-relaxed mb-6">{friendlyMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="gold-button px-6 py-2.5 text-sm font-semibold rounded-sm cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
