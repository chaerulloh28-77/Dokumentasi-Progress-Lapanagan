import React from 'react';
import {
  FileText,
  Images,
  LayoutDashboard,
  MapPin,
  X,
} from 'lucide-react';
import { ActiveView, ReportSummaryStats } from '../types/report';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  stats: ReportSummaryStats;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: ActiveView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'gallery', label: 'Galeri Dokumentasi', icon: Images },
  { id: 'map', label: 'Peta Koordinat', icon: MapPin },
  { id: 'pdfs', label: 'Arsip PDF', icon: FileText },
];

export function Sidebar({
  activeView,
  onSelectView,
  stats,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          RekamLapangan
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu navigasi"
          className="lg:hidden rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-blue-700' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
              {item.id === 'gallery' && (
                <span className="ml-auto font-mono text-xs tabular-nums text-slate-500">
                  {stats.total}
                </span>
              )}
              {item.id === 'pdfs' && (
                <span className="ml-auto font-mono text-xs tabular-nums text-slate-500">
                  {stats.withPdfCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-slate-200 space-y-2">
        <p className="text-xs font-medium text-slate-700">Rekap Kategori Aktif</p>
        <div className="space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" aria-hidden="true" />
              Survey
            </span>
            <span className="font-mono tabular-nums text-slate-900">
              {stats.surveyCount}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-600" aria-hidden="true" />
              Install Pole
            </span>
            <span className="font-mono tabular-nums text-slate-900">
              {stats.installPoleCount}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-700" aria-hidden="true" />
              Perapihan Kabel
            </span>
            <span className="font-mono tabular-nums text-slate-900">
              {stats.cableTidyingCount}
            </span>
          </div>
        </div>
        <p className="pt-2 text-[11px] leading-relaxed text-slate-500">
          Data tersimpan lokal di browser ini dan dapat diekspor kapan saja ke PDF.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
