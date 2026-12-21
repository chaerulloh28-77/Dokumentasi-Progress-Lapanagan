import { useEffect, useMemo, useState } from 'react';
import { FolderSearch, RotateCcw } from 'lucide-react';
import {
  ActiveView,
  PdfExportLogEntry,
  PdfExportOptions,
  ProjectReport,
  ReportCategory,
  ReportFilterState,
  ViewLayout,
} from './types/report';
import {
  calculateSummaryStats,
  filterReports,
  formatCoordinates,
  formatDateRangeLabel,
  hasActiveFilters,
} from './utils/reportLogic';
import {
  deleteBlob,
  getBlob,
  loadExportLogs,
  loadReports,
  saveExportLogs,
  saveReports,
} from './utils/storage';
import {
  generateProjectPdfReport,
  generateSingleReportPdfBlob,
  triggerBlobDownload,
} from './utils/pdfGenerator';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { FilterBar } from './components/FilterBar';
import { OverviewMetrics } from './components/OverviewMetrics';
import { CoordinateMap } from './components/CoordinateMap';
import { ReportCard } from './components/ReportCard';
import { ReportTable } from './components/ReportTable';
import { PdfArchiveView } from './components/PdfArchiveView';
import { ReportDetailModal } from './components/ReportDetailModal';
import { ReportFormModal } from './components/ReportFormModal';
import { ExportPdfModal } from './components/ExportPdfModal';

const DEFAULT_FILTERS: ReportFilterState = {
  category: 'all',
  startDate: '',
  endDate: '',
  searchQuery: '',
};

export default function App() {
  const [reports, setReports] = useState<ProjectReport[]>(() => loadReports());
  const [exportLogs, setExportLogs] = useState<PdfExportLogEntry[]>(() =>
    loadExportLogs(),
  );
  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [layout, setLayout] = useState<ViewLayout>('grid');
  const [filters, setFilters] = useState<ReportFilterState>(DEFAULT_FILTERS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedReport, setSelectedReport] = useState<ProjectReport | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<ProjectReport | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveReports(reports);
  }, [reports]);

  useEffect(() => {
    saveExportLogs(exportLogs);
  }, [exportLogs]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  const filteredReports = useMemo(
    () => filterReports(reports, filters),
    [reports, filters],
  );

  const allStats = useMemo(() => calculateSummaryStats(reports), [reports]);

  // Period/search-window stats ignoring category filter so KPI cards & tabs stay clickable
  const periodStats = useMemo(() => {
    const baseFiltered = filterReports(reports, {
      ...filters,
      category: 'all',
    });
    return calculateSummaryStats(baseFiltered);
  }, [reports, filters]);

  const categoryCounts = useMemo(
    () => ({
      all: periodStats.total,
      [ReportCategory.SURVEY]: periodStats.surveyCount,
      [ReportCategory.INSTALL_POLE]: periodStats.installPoleCount,
      [ReportCategory.PERAPIHAN_KABEL]: periodStats.cableTidyingCount,
    }),
    [periodStats],
  );

  const handleSaveReport = (saved: ProjectReport) => {
    setReports((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      if (exists) {
        return prev.map((r) => (r.id === saved.id ? saved : r));
      }
      return [saved, ...prev];
    });
    setEditingReport(null);
    if (selectedReport?.id === saved.id) {
      setSelectedReport(saved);
    }
    showToast(`Laporan ${saved.code} berhasil disimpan.`);
  };

  const handleDeleteReport = (target: ProjectReport) => {
    if (
      target.pdfAttachment?.storageKey &&
      target.pdfAttachment.storageKey !== 'seed'
    ) {
      void deleteBlob(target.pdfAttachment.storageKey);
    }
    setReports((prev) => prev.filter((r) => r.id !== target.id));
    setSelectedReport(null);
    showToast(`Laporan ${target.code} telah dihapus.`);
  };

  const handleCopyCoords = (report: ProjectReport) => {
    const text = formatCoordinates(report.latitude, report.longitude);
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`Koordinat ${text} disalin.`);
  };

  const handleDownloadSinglePdf = async (report: ProjectReport) => {
    let blob: Blob | null = null;
    if (
      report.pdfAttachment?.storageKey &&
      report.pdfAttachment.storageKey !== 'seed'
    ) {
      blob = await getBlob(report.pdfAttachment.storageKey);
    }
    if (!blob) {
      blob = await generateSingleReportPdfBlob(report);
    }
    const fileName =
      report.pdfAttachment?.fileName || `${report.code}_Dokumentasi.pdf`;
    triggerBlobDownload(blob, fileName);
    showToast(`Mengunduh ${fileName}`);
  };

  const handleExportPdf = async (options: PdfExportOptions) => {
    const { fileName } = await generateProjectPdfReport(
      filteredReports,
      filters,
      options,
    );
    const entry: PdfExportLogEntry = {
      id: `exp-${Date.now()}`,
      fileName,
      reportTitle: options.reportTitle,
      itemCount: filteredReports.length,
      categoryFilter: filters.category,
      dateRangeLabel: formatDateRangeLabel(filters.startDate, filters.endDate),
      exportedAt: new Date().toISOString(),
    };
    setExportLogs((prev) => [entry, ...prev]);
    showToast(`File ${fileName} berhasil diekspor.`);
  };

  const openAddModal = () => {
    setEditingReport(null);
    setFormOpen(true);
  };

  const openEditModal = (report: ProjectReport) => {
    setSelectedReport(null);
    setEditingReport(report);
    setFormOpen(true);
  };

  const emptyState = (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="h-11 w-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
        <FolderSearch className="h-5 w-5" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Tidak ada dokumentasi ditemukan
        </h3>
        <p className="mt-1 text-xs text-slate-500 max-w-sm">
          {hasActiveFilters(filters)
            ? 'Coba ubah rentang tanggal, pilih kategori lain, atau bersihkan filter pencarian.'
            : 'Mulai tambahkan laporan survey, install pole, atau perapihan kabel beserta koordinatnya.'}
        </p>
      </div>
      <div className="flex items-center gap-2 mt-1">
        {hasActiveFilters(filters) ? (
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filter
          </button>
        ) : (
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
          >
            Tambah Laporan Pertama
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        stats={allStats}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeView={activeView}
          filteredCount={filteredReports.length}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenExportModal={() => setExportOpen(true)}
          onOpenAddModal={openAddModal}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            layout={layout}
            onChangeLayout={setLayout}
            showLayoutToggle={activeView === 'overview' || activeView === 'gallery'}
            categoryCounts={categoryCounts}
          />

          {activeView === 'overview' && (
            <>
              <OverviewMetrics
                stats={periodStats}
                activeCategory={filters.category}
                onSelectCategory={(category) =>
                  setFilters((prev) => ({ ...prev, category }))
                }
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Dokumentasi Proyek Lapangan
                    </h2>
                    <p className="text-xs text-slate-500">
                      Menampilkan {filteredReports.length} dokumentasi ·{' '}
                      {formatDateRangeLabel(filters.startDate, filters.endDate)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('gallery')}
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Lihat semua galeri →
                  </button>
                </div>

                {filteredReports.length === 0 ? (
                  emptyState
                ) : layout === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredReports.map((report) => (
                      <ReportCard
                        key={report.id}
                        report={report}
                        onOpenDetail={setSelectedReport}
                        onCopyCoords={handleCopyCoords}
                      />
                    ))}
                  </div>
                ) : (
                  <ReportTable
                    reports={filteredReports}
                    onOpenDetail={setSelectedReport}
                    onEdit={openEditModal}
                    onDelete={handleDeleteReport}
                  />
                )}
              </div>

              {filteredReports.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Sebaran Lokasi & Koordinat
                      </h2>
                      <p className="text-xs text-slate-500">
                        Plot koordinat GPS relatif berdasarkan titik laporan yang sedang difilter.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView('map')}
                      className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                    >
                      Perbesar peta →
                    </button>
                  </div>
                  <CoordinateMap
                    reports={filteredReports}
                    onOpenDetail={setSelectedReport}
                    compact
                  />
                </div>
              )}
            </>
          )}

          {activeView === 'gallery' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Galeri Foto Survey, Install Pole & Perapihan Kabel
                </h2>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {filteredReports.length} item
                </span>
              </div>
              {filteredReports.length === 0 ? (
                emptyState
              ) : layout === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredReports.map((report) => (
                    <ReportCard
                      key={report.id}
                      report={report}
                      onOpenDetail={setSelectedReport}
                      onCopyCoords={handleCopyCoords}
                    />
                  ))}
                </div>
              ) : (
                <ReportTable
                  reports={filteredReports}
                  onOpenDetail={setSelectedReport}
                  onEdit={openEditModal}
                  onDelete={handleDeleteReport}
                />
              )}
            </div>
          )}

          {activeView === 'map' && (
            <div className="space-y-4">
              <CoordinateMap
                reports={filteredReports}
                onOpenDetail={setSelectedReport}
              />
              {filteredReports.length > 0 && (
                <ReportTable
                  reports={filteredReports}
                  onOpenDetail={setSelectedReport}
                  onEdit={openEditModal}
                  onDelete={handleDeleteReport}
                />
              )}
            </div>
          )}

          {activeView === 'pdfs' && (
            <PdfArchiveView
              reports={filteredReports}
              exportLogs={exportLogs}
              onOpenDetail={setSelectedReport}
              onDownloadReportPdf={handleDownloadSinglePdf}
              onOpenExportModal={() => setExportOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onEdit={openEditModal}
        onDelete={handleDeleteReport}
        onCopyCoords={handleCopyCoords}
      />

      <ReportFormModal
        open={formOpen}
        editingReport={editingReport}
        existingReports={reports}
        onClose={() => {
          setFormOpen(false);
          setEditingReport(null);
        }}
        onSave={handleSaveReport}
      />

      <ExportPdfModal
        open={exportOpen}
        reportsToExport={filteredReports}
        filters={filters}
        onClose={() => setExportOpen(false)}
        onExport={handleExportPdf}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg border border-slate-700"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
