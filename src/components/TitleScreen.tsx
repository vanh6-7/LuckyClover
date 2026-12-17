import React, { useEffect } from 'react';
import { TOTAL_BOSSES } from '../data/deadlines';
import { formatMoney } from '../engine/slotEngine';
import { BestRunRecord } from '../types/game';
import { CoinPhiIcon, SymbolSvg } from './SymbolIcons';
import { BookOpen } from 'lucide-react';
import backdropUrl from '../assets/images/title_vault_backdrop_1797299004104.jpg';

interface TitleScreenProps {
  onStart: () => void;
  onOpenEncyclopedia: () => void;
  bestRun: BestRunRecord;
  disableKeyboard?: boolean;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onOpenEncyclopedia,
  bestRun,
  disableKeyboard = false,
}) => {
  useEffect(() => {
    if (disableKeyboard) return;
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStart, disableKeyboard]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#070B11] text-slate-100 select-none">
      {/* Illustrated Key Art Backdrop with Cyber-CRT Hue Treatment */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_48%,#11293B_0%,#09121C_56%,#05080E_100%)]">
        <img
          src={backdropUrl}
          alt="Hầm Cỏ Bốn Lá — Cỗ máy quay 3×5 trong hầm ngầm cyberpunk"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-75 saturate-110"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      {/* Measured cyber-noir atmospheric scrim & subtle cyan scanlines */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(96deg, rgba(6,10,17,0.96) 0%, rgba(7,12,21,0.9) 42%, rgba(8,15,26,0.42) 72%, rgba(6,10,17,0.62) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 78% 24%, rgba(34,211,238,0.14), transparent 46%), radial-gradient(circle at 72% 80%, rgba(244,63,158,0.12), transparent 42%)',
        }}
      />

      {/* Main Content Anchored in the Left Calm Zone */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between px-8 py-9 sm:px-14 lg:px-20">
        {/* Top quiet record metadata */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-cyan-300 font-semibold">Roguelike Máy Quay 3D 3×5</span>
            <span aria-hidden="true">·</span>
            <span>Chiến Thuật Tộc Hệ</span>
            <span aria-hidden="true">·</span>
            <span>Bùa & Lõi Công Nghệ</span>
          </div>
          {bestRun.highestDeadline > 0 && (
            <div className="hidden sm:flex items-center gap-3 font-mono-num text-amber-300">
              <span>Kỷ lục Kỳ hạn {bestRun.highestDeadline}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Hạ {bestRun.highestBossDefeated}/{TOTAL_BOSSES} Boss</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="inline-flex items-center gap-1">
                <span>Đỉnh {formatMoney(bestRun.highestSingleSpin)}</span>
                <CoinPhiIcon className="h-3.5 w-3.5" />
              </span>
            </div>
          )}
        </div>

        {/* Center-Left Hero Title Lockup + Primary CTA */}
        <div className="max-w-xl">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-cyan-400/80" />
            <SymbolSvg symbolId="clover" className="h-7 w-7" />
            <SymbolSvg symbolId="seven" className="h-7 w-7" />
            <SymbolSvg symbolId="diamond" className="h-7 w-7" />
            <div className="h-px w-20 bg-gradient-to-r from-cyan-400/80 to-transparent" />
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FEF9C3] via-[#FBBF24] to-[#22D3EE] drop-shadow-[0_4px_24px_rgba(34,211,238,0.22)]">
            Hầm Cỏ Bốn Lá
          </h1>
          <p className="mt-2 font-display text-base sm:text-lg font-medium tracking-wide text-cyan-200/90">
            Khế Ước Hầm Sâu · Cỗ Máy Quay Định Mệnh
          </p>

          <p className="mt-5 text-[15px] leading-relaxed text-slate-300 max-w-lg mb-3.5">
            Bị giam cầm dưới căn hầm ngầm neon với <strong className="text-rose-300">100 Máu</strong> sinh lực, thứ duy nhất đứng giữa bạn và khoản nợ chết người là cỗ máy quay 3D 3×5. Gạt cần cơ khí, xoay chuyển vận may bằng Bùa kỳ dị, kích hoạt sức mạnh các Tộc Hệ và đánh bại {TOTAL_BOSSES} kẻ gác ngục.
          </p>
          <p className="text-xs leading-relaxed text-slate-400 max-w-lg mb-8">
            Thiếu nợ cuối kỳ trừ thẳng % Máu tương ứng · Trúng 6-6-6 mất 13 Máu · Rê chuột để xem chiếu Hologram mọi chỉ số · Mở khóa Kho Ngoại Binh, Hòm Phúc Lộc, Ban Phước.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="group relative inline-flex items-center justify-center gap-3 rounded-xl border-2 border-cyan-300/80 bg-gradient-to-b from-[#22D3EE] to-[#0891B2] px-8 py-3.5 text-[15px] font-display font-bold text-[#04121B] shadow-[0_0_28px_rgba(34,211,238,0.38)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Bắt Đầu Ván Mới</span>
              <span className="font-mono-num text-xs opacity-80">Enter</span>
            </button>

            <button
              type="button"
              onClick={onOpenEncyclopedia}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-[#0B121D]/85 px-5 py-3.5 text-sm font-medium text-cyan-100 transition-colors duration-150 hover:border-cyan-300 hover:bg-[#111D2E] cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-4 w-4 text-amber-300" />
              <span>Bách Khoa Toàn Thư</span>
            </button>
          </div>
        </div>

        {/* Bottom single flat control hint line */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cyan-400/15 pt-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Space / Gạt cần: Quay</span>
            <span aria-hidden="true">·</span>
            <span>R: Nút Đỏ</span>
            <span aria-hidden="true">·</span>
            <span>F: Mua XP</span>
            <span aria-hidden="true">·</span>
            <span>D: Đổi shop</span>
            <span aria-hidden="true">·</span>
            <span>P: Mẫu hình</span>
            <span aria-hidden="true">·</span>
            <span>E: Bách khoa</span>
          </div>
          <span className="text-slate-500">Kỷ lục cá nhân tự động lưu trên trình duyệt</span>
        </div>
      </div>
    </div>
  );
};
