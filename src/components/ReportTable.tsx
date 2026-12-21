import { Camera, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_META, ProjectReport } from '../types/report';
import {
  buildGoogleMapsUrl,
  formatCoordinates,
  formatDateIndonesian,
  getReportPhotos,
} from '../utils/reportLogic';

interface ReportTableProps {
  reports: ProjectReport[];
  onOpenDetail: (report: ProjectReport) => void;
  onEdit: (report: ProjectReport) => void;
  onDelete: (report: ProjectReport) => void;
}

export function ReportTable({
  reports,
  onOpenDetail,
  onEdit,
  onDelete,
}: ReportTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <th className="py-3 pl-4 pr-3">Kode</th>
              <th className="py-3 px-3">Foto & Judul</th>
              <th className="py-3 px-3">Kategori</th>
              <th className="py-3 px-3">Tanggal</th>
              <th className="py-3 px-3">Lokasi & Area</th>
              <th className="py-3 px-3">Koordinat GPS</th>
              <th className="py-3 pl-3 pr-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((report) => {
              const category = CATEGORY_META[report.category];
              const photos = getReportPhotos(report);
              const coverPhoto = photos[0] || '';
              return (
                <tr
                  key={report.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-2.5 pl-4 pr-3 font-mono text-xs tabular-nums font-medium text-slate-700 whitespace-nowrap">
                    {report.code}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(report)}
                      className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                    >
                      {coverPhoto ? (
                        <img
                          src={coverPhoto}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-10 w-14 rounded object-cover bg-slate-100 shrink-0"
                        />
                      ) : (
                        <div className="h-10 w-14 rounded bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <Camera className="h-4 w-4" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0 max-w-[210px]">
                        <span className="block font-medium text-slate-900 group-hover:text-blue-700 truncate">
                          {report.title}
                        </span>
                        <span className="block font-mono text-[11px] tabular-nums text-slate-500">
                          {photos.length} foto
                        </span>
                      </div>
                    </button>
                  </td>
                  <td className={`py-2.5 px-3 text-xs font-medium whitespace-nowrap ${category.textColor}`}>
                    {category.shortLabel}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                    {formatDateIndonesian(report.date)}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-700 max-w-[190px]">
                    <div className="truncate font-medium text-slate-800">{report.locationName}</div>
                    <div className="text-slate-500 truncate">{report.area}</div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <a
                      href={buildGoogleMapsUrl(report.latitude, report.longitude)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-slate-700 hover:text-blue-700"
                    >
                      {formatCoordinates(report.latitude, report.longitude)}
                      <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(report)}
                        aria-label={`Ubah laporan ${report.code}`}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(report)}
                        aria-label={`Hapus laporan ${report.code}`}
                        className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
