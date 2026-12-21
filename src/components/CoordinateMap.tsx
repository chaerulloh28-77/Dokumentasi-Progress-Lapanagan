import { useState, useMemo } from 'react';
import { Camera, ExternalLink, MapPin } from 'lucide-react';
import { CATEGORY_META, ProjectReport, ReportCategory } from '../types/report';
import {
  buildGoogleMapsUrl,
  formatCoordinates,
  formatDateIndonesian,
  getReportPhotos,
  projectReportsToMap,
} from '../utils/reportLogic';

interface CoordinateMapProps {
  reports: ProjectReport[];
  onOpenDetail: (report: ProjectReport) => void;
  compact?: boolean;
}

export function CoordinateMap({
  reports,
  onOpenDetail,
  compact = false,
}: CoordinateMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { pins, bounds } = useMemo(
    () => projectReportsToMap(reports, compact ? 14 : 11),
    [reports, compact],
  );

  const selectedPin = useMemo(() => {
    if (!pins.length) return null;
    if (selectedId) {
      const found = pins.find((p) => p.report.id === selectedId);
      if (found) return found;
    }
    return pins[0];
  }, [pins, selectedId]);

  const sortedRoute = useMemo(
    () =>
      [...pins].sort((a, b) =>
        a.report.date.localeCompare(b.report.date),
      ),
    [pins],
  );

  const pathD = useMemo(() => {
    if (sortedRoute.length < 2) return '';
    return sortedRoute
      .map(
        (p, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${p.xPercent.toFixed(2)} ${p.yPercent.toFixed(2)}`,
      )
      .join(' ');
  }, [sortedRoute]);

  const gridSteps = [0.2, 0.4, 0.6, 0.8];

  return (
    <section
      aria-label="Sebaran koordinat lokasi proyek"
      className={`bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 ${
        compact ? 'lg:grid-cols-[1fr_280px]' : 'lg:grid-cols-[1fr_340px]'
      }`}
    >
      {/* Interactive SVG Coordinate Plane */}
      <div className="relative bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 min-h-[290px] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
            <MapPin className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <span>Peta Sebaran Titik Koordinat</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-500">
            {Object.values(ReportCategory).map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${CATEGORY_META[cat].dotColor}`}
                  aria-hidden="true"
                />
                {CATEGORY_META[cat].shortLabel}
              </span>
            ))}
          </div>
        </div>

        <div
          className={`relative flex-1 w-full ${
            compact ? 'h-[300px]' : 'h-[480px]'
          }`}
        >
          {/* Lat/Lng Coordinate Grid */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full pointer-events-none"
            aria-hidden="true"
          >
            {gridSteps.map((step) => {
              const coord = step * 100;
              return (
                <g key={step}>
                  <line
                    x1={coord}
                    y1={0}
                    x2={coord}
                    y2={100}
                    stroke="#E2E8F0"
                    strokeWidth={0.25}
                    strokeDasharray="1 1"
                  />
                  <line
                    x1={0}
                    y1={coord}
                    x2={100}
                    y2={coord}
                    stroke="#E2E8F0"
                    strokeWidth={0.25}
                    strokeDasharray="1 1"
                  />
                </g>
              );
            })}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={0.45}
                strokeDasharray="1.4 1.2"
              />
            )}
          </svg>

          {/* Axis Bounds Labels */}
          <span className="pointer-events-none absolute top-2 left-2 font-mono text-[10px] tabular-nums text-slate-400">
            {bounds.maxLat.toFixed(4)}
          </span>
          <span className="pointer-events-none absolute bottom-2 left-2 font-mono text-[10px] tabular-nums text-slate-400">
            {bounds.minLat.toFixed(4)}
          </span>
          <span className="pointer-events-none absolute bottom-2 right-2 font-mono text-[10px] tabular-nums text-slate-400">
            {bounds.maxLng.toFixed(4)}
          </span>

          {/* Interactive Pins */}
          {pins.length === 0 ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">
              Tidak ada titik koordinat untuk ditampilkan pada filter ini.
            </div>
          ) : (
            pins.map((pin) => {
              const isSelected = selectedPin?.report.id === pin.report.id;
              const cat = CATEGORY_META[pin.report.category];
              return (
                <button
                  key={pin.report.id}
                  type="button"
                  onClick={() => setSelectedId(pin.report.id)}
                  style={{
                    left: `${pin.xPercent}%`,
                    top: `${pin.yPercent}%`,
                  }}
                  aria-label={`Pilih titik ${pin.report.code} ${pin.report.locationName}`}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full focus-visible:outline-none transition-transform ${
                    isSelected ? 'z-20 scale-115' : 'z-10 hover:scale-110'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 rounded-full border-2 border-white shadow-md items-center justify-center ${cat.dotColor} ${
                      isSelected ? 'ring-4 ring-blue-600/20' : ''
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                  <span
                    className={`pointer-events-none absolute top-full mt-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded font-mono text-[10px] font-medium tabular-nums whitespace-nowrap shadow-xs ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-white/95 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {pin.report.code}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Selected Site Panel */}
      <div className="flex flex-col justify-between p-4 bg-white">
        {selectedPin ? (
          <div className="space-y-3">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
              {getReportPhotos(selectedPin.report)[0] ? (
                <img
                  src={getReportPhotos(selectedPin.report)[0]}
                  alt={selectedPin.report.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Camera className="h-7 w-7" aria-hidden="true" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-medium text-slate-700">
                  {selectedPin.report.code}
                </span>
                <span aria-hidden="true">·</span>
                <span className={CATEGORY_META[selectedPin.report.category].textColor}>
                  {CATEGORY_META[selectedPin.report.category].shortLabel}
                </span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                {selectedPin.report.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {selectedPin.report.locationName} · {selectedPin.report.area}
              </p>
              <p className="mt-1.5 font-mono text-xs tabular-nums text-slate-800">
                {formatCoordinates(
                  selectedPin.report.latitude,
                  selectedPin.report.longitude,
                )}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {formatDateIndonesian(selectedPin.report.date)} · Petugas:{' '}
                {selectedPin.report.inspector}
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail(selectedPin.report)}
                className="w-full py-2 px-3 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Buka Detail & PDF
              </button>
              <a
                href={buildGoogleMapsUrl(
                  selectedPin.report.latitude,
                  selectedPin.report.longitude,
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Buka Google Maps
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-500 text-center py-8">
            Pilih titik di peta untuk melihat detail koordinat dan foto dokumentasi.
          </div>
        )}
      </div>
    </section>
  );
}
