import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-emerald-400/45 bg-[#091815]/90 px-4 py-2.5 text-sm font-medium text-emerald-200 transition-colors duration-150 hover:border-emerald-300/85 hover:bg-emerald-950/75 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
        title="Cài đặt Hầm Cỏ Bốn Lá thành ứng dụng riêng trên máy (chơi offline)"
      >
        <Download className="h-4 w-4 text-emerald-300" />
        <span>Cài App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-emerald-400/45 bg-[#091815]/90 px-4 py-2.5 text-sm font-medium text-emerald-200 transition-colors duration-150 hover:border-emerald-300/85 hover:bg-emerald-950/75 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4 text-emerald-300" />
          <span>Cài App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-xl border border-cyan-400/40 bg-[#0B131E] p-5 text-left text-slate-200 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h3 className="font-display text-base font-bold text-cyan-200">
                  Cài lên iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                1. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari.
                <br />
                2. Cuộn xuống và chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg border border-cyan-400/40 bg-cyan-500/20 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/30 cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
