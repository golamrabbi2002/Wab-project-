import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare state: ErrorBoundaryState;
  declare props: Readonly<ErrorBoundaryProps>;
  declare setState: (
    state: ErrorBoundaryState | ((prevState: Readonly<ErrorBoundaryState>) => ErrorBoundaryState)
  ) => void;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Storefront ErrorBoundary caught error:', error, info.componentStack);
  }

  handleReload = (): void => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false });
    }
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#faf9f6] text-neutral-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl shadow-xl p-8 text-center space-y-5">
            <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-serif text-xl font-bold text-neutral-950">
                সাময়িক টেকনিক্যাল সমস্যা হয়েছে
              </h1>
              <p className="text-xs text-neutral-600 leading-relaxed">
                বিসমিল্লাহ কালেকশনের পেজটি রিলোড করে আবার শুরু করুন। আপনার শপিং কার্ট ও অর্ডার তথ্য নিরাপদ আছে।
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full py-3 px-5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>পৃষ্ঠাটি রিলোড করুন (Reload Store)</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
