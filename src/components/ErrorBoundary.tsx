import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080D18] text-[#F5F7FA] flex items-center justify-center p-6">
          <div className="kavach-card max-w-md w-full p-6 border-[#FF5C67]/40 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FF5C67]/15 text-[#FF5C67] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold">KAVACH Interface Recovery</h2>
            <p className="text-sm text-[#929FB2]">{this.state.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E9B949] text-[#080D18] font-semibold text-sm hover:brightness-110 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Reload View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
