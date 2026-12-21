import { Download, Menu, Plus } from 'lucide-react';
import { ActiveView } from '../types/report';

interface TopBarProps {
  activeView: ActiveView;
  filteredCount: number;
  onOpenMobileMenu: () => void;
  onOpenExportModal: () => void;
  onOpenAddModal: () => void;
}

const VIEW_TITLES: Record<ActiveView, string> = {
  overview: 'Ringkasan',
  gallery: 'Galeri Dokumentasi',
  map: 'Peta Koordinat',
  pdfs: 'Arsip PDF',
};

export function TopBar({
  activeView,
  filteredCount,
  onOpenMobileMenu,
  onOpenExportModal,
  onOpenAddModal,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
          <span className="hidden sm:inline text-slate-500">Laporan Proyek</span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
          <h1 className="font-semibold text-slate-900 truncate">
            {VIEW_TITLES[activeView]}
          </h1>
          <span className="hidden md:inline text-slate-300" aria-hidden="true">·</span>
          <span className="hidden md:inline font-mono text-xs tabular-nums text-slate-500 shrink-0">
            {filteredCount} data tampil
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenExportModal}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Download className="h-4 w-4 text-slate-500 shrink-0" />
          <span>Export PDF</span>
        </button>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Tambah Laporan</span>
          <span className="sm:hidden">Tambah</span>
        </button>
      </div>
    </header>
  );
}
