import { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_META, ProjectReport } from '../types/report';
import {
  buildGoogleMapsUrl,
  formatCoordinates,
  formatDateIndonesian,
  getReportPhotos,
} from '../utils/reportLogic';
import {
  generateSingleReportPdfBlob,
  triggerBlobDownload,
} from '../utils/pdfGenerator';

interface ReportDetailModalProps {
  report: ProjectReport | null;
  onClose: () => void;
  onEdit: (report: ProjectReport) => void;
  onDelete: (report: ProjectReport) => void;
  onCopyCoords: (report: ProjectReport) => void;
}

export function ReportDetailModal({
  report,
  onClose,
  onEdit,
  onDelete,
  onCopyCoords,
}: ReportDetailModalProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    setConfirmDelete(false);
    setShowPdfPreview(false);
    setPdfUrl(null);
    setActivePhotoIndex(0);
  }, [report?.id]);

  useEffect(() => {
    if (!report || !showPdfPreview) return;
    let active = true;
    let objectUrl: string | null = null;

    const loadPdf = async () => {
      setPdfLoading(true);
      try {
        const blob = await generateSingleReportPdfBlob(report);
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      } finally {
        if (active) setPdfLoading(false);
      }
    };

    void loadPdf();

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [report, showPdfPreview]);

  useEffect(() => {
    if (!report) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  const category = CATEGORY_META[report.category];

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const blob = await generateSingleReportPdfBlob(report);
      const targetName = `${report.code}_Dokumentasi.pdf`;
      triggerBlobDownload(blob, targetName);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleCopy = () => {
    onCopyCoords(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/55 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-800">
                {report.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${category.textColor}`}>
                {category.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatDateIndonesian(report.date)}
              </span>
            </div>
            <h2
              id="detail-modal-title"
              className="mt-1 text-lg font-semibold text-slate-900 leading-snug"
            >
              {report.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail dokumentasi"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!showPdfPreview ? (
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-5">
              {(() => {
                const photos = getReportPhotos(report);
                const safeIndex = Math.min(activePhotoIndex, Math.max(0, photos.length - 1));
                const currentPhoto = photos[safeIndex];
                return (
                  <div className="space-y-3">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      {currentPhoto ? (
                        <img
                          src={currentPhoto}
                          alt={`${report.title} — Foto ${safeIndex + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 p-6 text-center">
                          <Camera className="h-8 w-8" aria-hidden="true" />
                          <span className="text-xs text-slate-500">
                            Belum ada foto diunggah
                          </span>
                        </div>
                      )}

                      {photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIndex(
                                (safeIndex - 1 + photos.length) % photos.length,
                              )
                            }
                            aria-label="Foto sebelumnya"
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-slate-900/65 text-white hover:bg-slate-900 flex items-center justify-center transition-colors"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIndex((safeIndex + 1) % photos.length)
                            }
                            aria-label="Foto berikutnya"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-slate-900/65 text-white hover:bg-slate-900 flex items-center justify-center transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                          <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded bg-slate-900/70 font-mono text-[11px] tabular-nums text-white">
                            {safeIndex + 1} / {photos.length}
                          </span>
                        </>
                      )}
                    </div>

                    {photos.length > 1 && (
                      <div
                        className="flex items-center gap-2 overflow-x-auto pb-1"
                        aria-label="Pilih foto dokumentasi"
                      >
                        {photos.map((thumb, idx) => (
                          <button
                            key={`${idx}-${thumb.slice(-14)}`}
                            type="button"
                            onClick={() => setActivePhotoIndex(idx)}
                            aria-label={`Tampilkan foto ${idx + 1}`}
                            aria-pressed={idx === safeIndex}
                            className={`relative h-14 w-20 shrink-0 rounded-md overflow-hidden border-2 transition-colors ${
                              idx === safeIndex
                                ? 'border-blue-700'
                                : 'border-transparent opacity-75 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={thumb}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-slate-700">
                      {report.notes || 'Tidak ada catatan tambahan untuk dokumentasi ini.'}
                    </p>
                  </div>
                );
              })()}

              <div className="space-y-4">
                <dl className="divide-y divide-slate-100 border border-slate-200 rounded-lg bg-slate-50/70">
                  <div className="px-3.5 py-2.5">
                    <dt className="text-[11px] font-medium text-slate-500">
                      Lokasi & Wilayah
                    </dt>
                    <dd className="mt-0.5 flex items-start gap-1.5 text-sm font-medium text-slate-900">
                      <MapPin className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                      <span>
                        {report.locationName} ({report.area})
                      </span>
                    </dd>
                  </div>

                  <div className="px-3.5 py-2.5">
                    <dt className="text-[11px] font-medium text-slate-500">
                      Koordinat GPS (Latitude, Longitude)
                    </dt>
                    <dd className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs tabular-nums font-medium text-slate-900">
                        {formatCoordinates(report.latitude, report.longitude)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-100"
                        >
                          {copied ? (
                            <Check className="h-3 w-3 text-teal-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copied ? 'Disalin' : 'Salin'}
                        </button>
                        <a
                          href={buildGoogleMapsUrl(report.latitude, report.longitude)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-700 bg-white border border-blue-200 rounded hover:bg-blue-50"
                        >
                          Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </dd>
                  </div>

                  <div className="px-3.5 py-2.5">
                    <dt className="text-[11px] font-medium text-slate-500">
                      Petugas Lapangan
                    </dt>
                    <dd className="mt-0.5 text-sm text-slate-900">
                      {report.inspector}
                    </dd>
                  </div>

                  <div className="px-3.5 py-2.5">
                    <dt className="text-[11px] font-medium text-slate-500">
                      Dokumentasi PDF
                    </dt>
                    <dd className="mt-1 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-slate-800">
                        <FileText className="h-4 w-4 text-blue-700 shrink-0" />
                        <span className="font-mono truncate">
                          {`${report.code}_Dokumentasi.pdf`}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowPdfPreview(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Pratinjau PDF
                        </button>
                        <button
                          type="button"
                          disabled={pdfLoading}
                          onClick={handleDownloadPdf}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60"
                        >
                          {pdfLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                          Unduh PDF
                        </button>
                      </div>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowPdfPreview(false)}
                  className="text-xs font-medium text-blue-700 hover:underline"
                >
                  ← Kembali ke Detail Foto
                </button>
                <button
                  type="button"
                  disabled={pdfLoading}
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh PDF
                </button>
              </div>
              <div className="h-[58vh] w-full rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
                {pdfLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyiapkan pratinjau PDF...
                  </div>
                ) : pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    title={`Pratinjau PDF ${report.code}`}
                    className="h-full w-full"
                  />
                ) : (
                  <p className="text-xs text-slate-500">
                    Pratinjau PDF tidak tersedia di browser ini. Gunakan tombol Unduh PDF.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          <div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Hapus Laporan
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-700 font-medium">
                  Hapus {report.code}?
                </span>
                <button
                  type="button"
                  onClick={() => onDelete(report)}
                  className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-md"
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(report)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
            >
              <Pencil className="h-3.5 w-3.5" />
              Ubah Data
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200/70 rounded-lg"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
