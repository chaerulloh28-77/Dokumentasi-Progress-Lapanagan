import { CATEGORY_META, ReportCategory, ReportSummaryStats } from '../types/report';

interface OverviewMetricsProps {
  stats: ReportSummaryStats;
  totalPhotos?: number;
  activeCategory: 'all' | ReportCategory;
  onSelectCategory: (category: 'all' | ReportCategory) => void;
}

export function OverviewMetrics({
  stats,
  totalPhotos = 0,
  activeCategory,
  onSelectCategory,
}: OverviewMetricsProps) {
  const safeTotal = stats.total || 1;

  const cards: Array<{
    key: 'all' | ReportCategory;
    label: string;
    value: number;
    detail: string;
    accentDot?: string;
    percent: number;
    barColor: string;
  }> = [
    {
      key: 'all',
      label: 'Total Dokumentasi',
      value: stats.total,
      detail: `${totalPhotos} foto · ${stats.uniqueAreasCount} wilayah`,
      percent: 100,
      barColor: 'bg-slate-900',
    },
    {
      key: ReportCategory.SURVEY,
      label: 'Foto Survey',
      value: stats.surveyCount,
      detail: `${Math.round((stats.surveyCount / safeTotal) * 100)}% dari periode`,
      accentDot: CATEGORY_META[ReportCategory.SURVEY].dotColor,
      percent: (stats.surveyCount / safeTotal) * 100,
      barColor: CATEGORY_META[ReportCategory.SURVEY].barColor,
    },
    {
      key: ReportCategory.INSTALL_POLE,
      label: 'Foto Install Pole',
      value: stats.installPoleCount,
      detail: `${Math.round((stats.installPoleCount / safeTotal) * 100)}% dari periode`,
      accentDot: CATEGORY_META[ReportCategory.INSTALL_POLE].dotColor,
      percent: (stats.installPoleCount / safeTotal) * 100,
      barColor: CATEGORY_META[ReportCategory.INSTALL_POLE].barColor,
    },
    {
      key: ReportCategory.PERAPIHAN_KABEL,
      label: 'Perapihan Kabel',
      value: stats.cableTidyingCount,
      detail: `${Math.round((stats.cableTidyingCount / safeTotal) * 100)}% dari periode`,
      accentDot: CATEGORY_META[ReportCategory.PERAPIHAN_KABEL].dotColor,
      percent: (stats.cableTidyingCount / safeTotal) * 100,
      barColor: CATEGORY_META[ReportCategory.PERAPIHAN_KABEL].barColor,
    },
  ];

  return (
    <section
      aria-label="Ringkasan statistik dokumentasi"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
    >
      {cards.map((card) => {
        const isActive = activeCategory === card.key;
        return (
          <button
            key={card.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectCategory(card.key)}
            className={`text-left rounded-xl p-4 sm:p-5 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isActive
                ? 'bg-blue-50/35 border-blue-600'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 flex items-center gap-2 truncate">
                {card.accentDot && (
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${card.accentDot}`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{card.label}</span>
              </span>
            </div>
            <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
              {card.value}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
              {card.detail}
            </p>
            <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${card.barColor}`}
                style={{ width: `${stats.total === 0 ? 0 : card.percent}%` }}
              />
            </div>
          </button>
        );
      })}
    </section>
  );
}
