import { useState } from 'react';
import { Copy, Check, MapPin, Camera, Images } from 'lucide-react';
import { CATEGORY_META, ProjectReport } from '../types/report';
import {
  formatCoordinates,
  formatDateIndonesian,
  getReportPhotos,
} from '../utils/reportLogic';

interface ReportCardProps {
  report: ProjectReport;
  onOpenDetail: (report: ProjectReport) => void;
  onCopyCoords: (report: ProjectReport) => void;
}

export function ReportCard({ report, onOpenDetail, onCopyCoords }: ReportCardProps) {
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const category = CATEGORY_META[report.category];
  const photos = getReportPhotos(report);
  const coverPhoto = photos[0] || '';

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCopyCoords(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors">
      <button
        type="button"
        onClick={() => onOpenDetail(report)}
        aria-label={`Lihat detail dokumentasi ${report.title}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
      >
        {!imageError && coverPhoto ? (
          <img
            src={coverPhoto}
            alt={report.title}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 p-4 text-center">
            <Camera className="h-8 w-8" />
            <span className="text-xs font-medium text-slate-600">{report.title}</span>
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2 font-mono text-[11px] font-medium tabular-nums text-white/95">
          <span>
            {report.code} · {formatDateIndonesian(report.date)}
          </span>
          {photos.length > 1 && (
            <span className="inline-flex items-center gap-1">
              <Images className="h-3 w-3" aria-hidden="true" />
              {photos.length} foto
            </span>
          )}
        </div>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className={`font-medium ${category.textColor}`}>{category.shortLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{report.area}</span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(report)}
          className="mt-1.5 text-left text-base font-semibold leading-snug text-slate-900 hover:text-blue-700 transition-colors line-clamp-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          {report.title}
        </button>

        <div className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="line-clamp-1">{report.locationName}</span>
        </div>

        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={handleCopy}
            title="Salin koordinat GPS"
            aria-label={`Salin koordinat ${report.code}`}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-slate-600 hover:text-blue-700 transition-colors truncate"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-teal-600 shrink-0" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            )}
            <span className="truncate">
              {copied ? 'Tersalin' : formatCoordinates(report.latitude, report.longitude)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDetail(report)}
            className="text-[11px] font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0"
          >
            Detail →
          </button>
        </div>
      </div>
    </article>
  );
}
