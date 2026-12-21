import { Calendar, LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import {
  CATEGORY_META,
  ReportCategory,
  ReportFilterState,
  ViewLayout,
} from '../types/report';
import { hasActiveFilters } from '../utils/reportLogic';

interface FilterBarProps {
  filters: ReportFilterState;
  onChange: (next: ReportFilterState) => void;
  onReset: () => void;
  layout?: ViewLayout;
  onChangeLayout?: (layout: ViewLayout) => void;
  showLayoutToggle?: boolean;
  categoryCounts: Record<'all' | ReportCategory, number>;
}

const CATEGORY_OPTIONS: Array<{ id: 'all' | ReportCategory; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: ReportCategory.SURVEY, label: CATEGORY_META[ReportCategory.SURVEY].shortLabel },
  {
    id: ReportCategory.INSTALL_POLE,
    label: CATEGORY_META[ReportCategory.INSTALL_POLE].shortLabel,
  },
  {
    id: ReportCategory.PERAPIHAN_KABEL,
    label: CATEGORY_META[ReportCategory.PERAPIHAN_KABEL].shortLabel,
  },
];

export function FilterBar({
  filters,
  onChange,
  onReset,
  layout = 'grid',
  onChangeLayout,
  showLayoutToggle = false,
  categoryCounts,
}: FilterBarProps) {
  const active = hasActiveFilters(filters);

  return (
    <section
      aria-label="Filter laporan dokumentasi"
      className="bg-white border border-slate-200 rounded-xl p-4 space-y-4"
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Category Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Filter berdasarkan kategori dokumentasi"
          className="flex flex-nowrap overflow-x-auto items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
        >
          {CATEGORY_OPTIONS.map((option) => {
            const isActive = filters.category === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChange({ ...filters, category: option.id })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{option.label}</span>
                <span className="font-mono text-[11px] tabular-nums text-slate-400">
                  {categoryCounts[option.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Layout Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64 xl:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="report-search" className="sr-only">
              Cari judul, lokasi, koordinat, atau petugas
            </label>
            <input
              id="report-search"
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onChange({ ...filters, searchQuery: e.target.value })}
              placeholder="Cari lokasi, kode, petugas..."
              className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          {showLayoutToggle && onChangeLayout && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => onChangeLayout('grid')}
                aria-label="Tampilan galeri kartu"
                aria-pressed={layout === 'grid'}
                className={`p-1.5 rounded-md transition-colors ${
                  layout === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeLayout('table')}
                aria-label="Tampilan tabel data"
                aria-pressed={layout === 'table'}
                className={`p-1.5 rounded-md transition-colors ${
                  layout === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Date Range Row */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
          <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          Filter Tanggal:
        </span>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
            <label htmlFor="filter-start-date" className="text-[11px] sm:text-xs text-slate-600">
              Dari
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
              className="w-full sm:w-auto h-8 px-2 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
            <label htmlFor="filter-end-date" className="text-[11px] sm:text-xs text-slate-600">
              Sampai
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
              className="w-full sm:w-auto h-8 px-2 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>
        </div>

        {active && (
          <button
            type="button"
            onClick={onReset}
            className="sm:ml-auto self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filter
          </button>
        )}
      </div>
    </section>
  );
}
