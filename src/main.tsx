import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Lỗi không xác định khi khởi tạo trò chơi.',
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh w-full items-center justify-center bg-[#0B1210] p-6 text-[#ECE8DE]">
          <div className="w-full max-w-md rounded-xl border border-[#D9A441]/40 bg-[#121D19] p-6 text-center shadow-2xl">
            <h1 className="font-display text-xl font-bold text-[#E8BC5A] mb-2">
              Hầm Cỏ Bốn Lá
            </h1>
            <p className="text-sm text-[#C7D3CC] mb-3">
              Trò chơi gặp sự cố hiển thị đột ngột. Vui lòng tải lại trang để tiếp tục.
            </p>
            <p className="mb-5 rounded-lg bg-[#0B1210] px-3 py-2 font-mono-num text-xs text-[#FCA5A5] break-words">
              {this.state.message}
            </p>
            <button
              onClick={this.handleReload}
              className="rounded-lg bg-[#D9A441] px-5 py-2.5 text-sm font-bold text-[#12100A] hover:bg-[#E7B757] cursor-pointer"
            >
              Tải lại game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.setAttribute('data-mounted', '1');
  createRoot(rootElement).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
