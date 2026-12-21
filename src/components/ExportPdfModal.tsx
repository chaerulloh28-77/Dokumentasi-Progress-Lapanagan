import { useEffect, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import {
  CATEGORY_META,
  PdfExportOptions,
  ProjectReport,
  ReportFilterState,
} from '../types/report';
import { formatDateRangeLabel } from '../utils/reportLogic';

interface ExportPdfModalProps {
  open: boolean;
  reportsToExport: ProjectReport[];
  filters: ReportFilterState;
  onClose: () => void;
  onExport: (options: PdfExportOptions) => Promise<void>;
}

export function ExportPdfModal({
  open,
  reportsToExport,
  filters,
  onClose,
  onExport,
}: ExportPdfModalProps) {
  const [reportTitle, setReportTitle] = useState('Laporan Dokumentasi Proyek');
  const [projectName, setProjectName] = useState('Pengembangan Jaringan Fiber Optik');
  const [preparedBy, setPreparedBy] = useState('Tim Dokumentasi Lapangan');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [includePhotos, setIncludePhotos] = useState(true);
  const [includeCoordinatesSummary, setIncludeCoordinatesSummary] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const categorySummary =
    filters.category === 'all'
      ? 'Semua Kategori'
      : CATEGORY_META[filters.category].shortLabel;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportsToExport.length === 0) return;
    setExporting(true);
    try {
      await onExport({
        reportTitle: reportTitle.trim() || 'Laporan Dokumentasi Proyek',
        projectName: projectName.trim() || 'Proyek Lapangan',
        preparedBy: preparedBy.trim() || 'Tim Lapangan',
        orientation,
        includePhotos,
        includeCoordinatesSummary,
      });
      onClose();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="export-modal-title" className="text-base font-semibold text-slate-900">
            Export Data ke Format PDF
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog export PDF"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 space-y-1">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Jumlah data diekspor:</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {reportsToExport.length} laporan
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Kategori:</span>
              <span className="font-medium text-slate-900">{categorySummary}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Rentang tanggal:</span>
              <span className="font-mono tabular-nums text-slate-900">
                {formatDateRangeLabel(filters.startDate, filters.endDate)}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="export-title" className="block text-xs font-medium text-slate-700 mb-1">
              Judul Laporan PDF
            </label>
            <input
              id="export-title"
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="export-project" className="block text-xs font-medium text-slate-700 mb-1">
                Nama Proyek
              </label>
              <input
                id="export-project"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="export-pic" className="block text-xs font-medium text-slate-700 mb-1">
                Disusun Oleh (PIC)
              </label>
              <input
                id="export-pic"
                type="text"
                value={preparedBy}
                onChange={(e) => setPreparedBy(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              Orientasi Halaman
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                  orientation === 'portrait'
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                Portrait (A4 Tegak)
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                  orientation === 'landscape'
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                Landscape (A4 Mendatar)
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCoordinatesSummary}
                onChange={(e) => setIncludeCoordinatesSummary(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>Sertakan tabel ringkasan lokasi & koordinat GPS</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includePhotos}
                onChange={(e) => setIncludePhotos(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>Sertakan lampiran halaman foto dokumentasi lapangan</span>
            </label>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={exporting || reportsToExport.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {exporting ? 'Membuat PDF...' : 'Unduh Laporan PDF'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
