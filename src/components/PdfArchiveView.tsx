import { useState } from 'react';
import { Download, Eye, FileText, Loader2 } from 'lucide-react';
import {
  CATEGORY_META,
  PdfExportLogEntry,
  ProjectReport,
} from '../types/report';
import {
  formatDateIndonesian,
  formatFileSize,
} from '../utils/reportLogic';

interface PdfArchiveViewProps {
  reports: ProjectReport[];
  exportLogs: PdfExportLogEntry[];
  onOpenDetail: (report: ProjectReport) => void;
  onDownloadReportPdf: (report: ProjectReport) => Promise<void>;
  onOpenExportModal: () => void;
}

export function PdfArchiveView({
  reports,
  exportLogs,
  onOpenDetail,
  onDownloadReportPdf,
  onOpenExportModal,
}: PdfArchiveViewProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const reportsWithPdf = reports.filter((r) => Boolean(r.pdfAttachment));

  const handleDownload = async (report: ProjectReport) => {
    setDownloadingId(report.id);
    try {
      await onDownloadReportPdf(report);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Dokumen Lampiran PDF Lapangan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Daftar berita acara, checklist QC, dan lampiran PDF yang terhubung ke laporan dokumentasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Buat Laporan Gabungan PDF
          </button>
        </div>

        {reportsWithPdf.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada lampiran PDF pada hasil filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 pl-5 pr-3">Nama File PDF</th>
                  <th className="py-3 px-3">Laporan Terkait</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3">Tanggal</th>
                  <th className="py-3 px-3">Ukuran</th>
                  <th className="py-3 pl-3 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportsWithPdf.map((report) => {
                  const pdf = report.pdfAttachment!;
                  const isBusy = downloadingId === report.id;
                  return (
                    <tr key={report.id} className="hover:bg-slate-50/80">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <FileText
                            className="h-4 w-4 text-blue-700 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-xs font-medium text-slate-800 truncate max-w-[240px]">
                            {pdf.fileName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-xs font-medium text-slate-900">
                          {report.code} · {report.locationName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {report.area}
                        </div>
                      </td>
                      <td className={`py-3 px-3 text-xs font-medium whitespace-nowrap ${CATEGORY_META[report.category].textColor}`}>
                        {CATEGORY_META[report.category].shortLabel}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {formatDateIndonesian(report.date)}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                        {formatFileSize(pdf.fileSizeBytes)}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(report)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Pratinjau
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDownload(report)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 disabled:opacity-60"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Download className="h-3.5 w-3.5" />
                            )}
                            Unduh
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Export History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">
            Riwayat Ekspor Laporan PDF
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Catatan file PDF gabungan yang telah diunduh dari browser ini.
          </p>
        </div>

        {exportLogs.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-slate-500">
            Belum ada riwayat ekspor PDF. Klik tombol Export PDF di atas untuk membuat laporan pertama Anda.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {exportLogs.map((log) => (
              <li
                key={log.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-mono font-medium text-slate-800">
                    {log.fileName}
                  </p>
                  <p className="text-slate-500">
                    {log.reportTitle} · {log.itemCount} laporan · Periode: {log.dateRangeLabel}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-slate-500">
                  {new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(log.exportedAt))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
