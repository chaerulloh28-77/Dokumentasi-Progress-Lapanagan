import {
  CATEGORY_META,
  ProjectReport,
  ReportCategory,
  ReportFilterState,
  ReportSummaryStats,
} from '../types/report';

export interface ProjectedPin {
  report: ProjectReport;
  xPercent: number;
  yPercent: number;
}

export interface MapBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export function filterReports(
  reports: ProjectReport[],
  filters: ReportFilterState,
): ProjectReport[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  return reports
    .filter((item) => {
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }
      if (filters.startDate && item.date < filters.startDate) {
        return false;
      }
      if (filters.endDate && item.date > filters.endDate) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          item.code,
          item.title,
          item.locationName,
          item.area,
          item.inspector,
          item.notes,
          CATEGORY_META[item.category].shortLabel,
          formatCoordinates(item.latitude, item.longitude),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function calculateSummaryStats(reports: ProjectReport[]): ReportSummaryStats {
  const areas = new Set<string>();
  let surveyCount = 0;
  let installPoleCount = 0;
  let cableTidyingCount = 0;

  for (const item of reports) {
    if (item.category === ReportCategory.SURVEY) surveyCount += 1;
    if (item.category === ReportCategory.INSTALL_POLE) installPoleCount += 1;
    if (item.category === ReportCategory.PERAPIHAN_KABEL) cableTidyingCount += 1;
    if (item.area.trim()) areas.add(item.area.trim().toLowerCase());
  }

  return {
    total: reports.length,
    surveyCount,
    installPoleCount,
    cableTidyingCount,
    uniqueAreasCount: areas.size,
  };
}

export function formatCoordinates(latitude: number, longitude: number, decimals = 6): string {
  return `${latitude.toFixed(decimals)}, ${longitude.toFixed(decimals)}`;
}

export function buildGoogleMapsUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
}

export function validateCoordinates(
  latRaw: string,
  lngRaw: string,
): { valid: boolean; latitude?: number; longitude?: number; error?: string } {
  const latStr = latRaw.trim();
  const lngStr = lngRaw.trim();

  if (!latStr || !lngStr) {
    return {
      valid: false,
      error: 'Latitude dan Longitude wajib diisi.',
    };
  }

  const lat = Number(latStr);
  const lng = Number(lngStr);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return {
      valid: false,
      error: 'Koordinat harus berupa angka desimal yang valid.',
    };
  }

  if (lat < -90 || lat > 90) {
    return {
      valid: false,
      error: 'Latitude harus berada di antara -90 hingga 90.',
    };
  }

  if (lng < -180 || lng > 180) {
    return {
      valid: false,
      error: 'Longitude harus berada di antara -180 hingga 180.',
    };
  }

  return { valid: true, latitude: lat, longitude: lng };
}

export function formatDateIndonesian(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const monthLabel = months[month - 1] ?? String(month);
  return `${String(day).padStart(2, '0')} ${monthLabel} ${year}`;
}

export function formatDateRangeLabel(startDate: string, endDate: string): string {
  if (startDate && endDate) {
    return `${formatDateIndonesian(startDate)} – ${formatDateIndonesian(endDate)}`;
  }
  if (startDate) {
    return `Sejak ${formatDateIndonesian(startDate)}`;
  }
  if (endDate) {
    return `Hingga ${formatDateIndonesian(endDate)}`;
  }
  return 'Semua Tanggal';
}

export function generateNextReportCode(existingReports: ProjectReport[]): string {
  let maxNumber = 0;
  for (const r of existingReports) {
    const match = r.code.match(/(\d+)$/);
    if (match) {
      const parsed = Number(match[1]);
      if (Number.isFinite(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `DOC-${String(maxNumber + 1).padStart(3, '0')}`;
}

export function projectReportsToMap(
  reports: ProjectReport[],
  paddingPercent = 12,
): { pins: ProjectedPin[]; bounds: MapBounds } {
  if (reports.length === 0) {
    return {
      pins: [],
      bounds: {
        minLat: -6.32,
        maxLat: -6.18,
        minLng: 106.78,
        maxLng: 106.90,
      },
    };
  }

  let minLat = reports[0].latitude;
  let maxLat = reports[0].latitude;
  let minLng = reports[0].longitude;
  let maxLng = reports[0].longitude;

  for (const item of reports) {
    if (item.latitude < minLat) minLat = item.latitude;
    if (item.latitude > maxLat) maxLat = item.latitude;
    if (item.longitude < minLng) minLng = item.longitude;
    if (item.longitude > maxLng) maxLng = item.longitude;
  }

  const latSpan = maxLat - minLat;
  const lngSpan = maxLng - minLng;

  // Give single or closely grouped coordinates a readable viewport span
  const effectiveLatMin = latSpan < 0.002 ? minLat - 0.005 : minLat;
  const effectiveLatMax = latSpan < 0.002 ? maxLat + 0.005 : maxLat;
  const effectiveLngMin = lngSpan < 0.002 ? minLng - 0.005 : minLng;
  const effectiveLngMax = lngSpan < 0.002 ? maxLng + 0.005 : maxLng;

  const usableSpan = 100 - paddingPercent * 2;

  const pins = reports.map((report) => {
    const xNorm =
      (report.longitude - effectiveLngMin) / (effectiveLngMax - effectiveLngMin);
    const yNorm =
      (effectiveLatMax - report.latitude) / (effectiveLatMax - effectiveLatMin);
    return {
      report,
      xPercent: paddingPercent + xNorm * usableSpan,
      yPercent: paddingPercent + yNorm * usableSpan,
    };
  });

  return {
    pins,
    bounds: {
      minLat: effectiveLatMin,
      maxLat: effectiveLatMax,
      minLng: effectiveLngMin,
      maxLng: effectiveLngMax,
    },
  };
}

export function hasActiveFilters(filters: ReportFilterState): boolean {
  return (
    filters.category !== 'all' ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate) ||
    filters.searchQuery.trim().length > 0
  );
}

export function getReportPhotos(report: ProjectReport): string[] {
  if (Array.isArray(report.photos) && report.photos.length > 0) {
    return report.photos.filter((p) => typeof p === 'string' && p.trim().length > 0);
  }
  if (report.photoUrl && report.photoUrl.trim().length > 0) {
    return [report.photoUrl];
  }
  return [];
}

export function getTotalPhotoCount(reports: ProjectReport[]): number {
  return reports.reduce((sum, report) => sum + getReportPhotos(report).length, 0);
}
