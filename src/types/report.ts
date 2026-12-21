export enum ReportCategory {
  SURVEY = 'survey',
  INSTALL_POLE = 'install_pole',
  PERAPIHAN_KABEL = 'perapihan_kabel',
}

export interface PdfAttachment {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  /** Key in IndexedDB if user-uploaded, or 'seed' when dynamically synthesized */
  storageKey?: string;
  /** Optional summary text rendered when dynamically generating sample PDF */
  seedSummary?: string;
}

export interface ProjectReport {
  id: string;
  code: string;
  title: string;
  category: ReportCategory;
  /** ISO date string YYYY-MM-DD */
  date: string;
  locationName: string;
  area: string;
  latitude: number;
  longitude: number;
  inspector: string;
  notes: string;
  /** Root-relative asset path or compressed data URL */
  photoUrl: string;
  /** Optional IndexedDB key if user uploaded a high-res photo */
  photoStorageKey?: string;
  pdfAttachment?: PdfAttachment | null;
  createdAt: string;
}

export type ActiveView = 'overview' | 'gallery' | 'map' | 'pdfs';

export type ViewLayout = 'grid' | 'table';

export interface ReportFilterState {
  category: 'all' | ReportCategory;
  startDate: string;
  endDate: string;
  searchQuery: string;
}

export interface ReportSummaryStats {
  total: number;
  surveyCount: number;
  installPoleCount: number;
  cableTidyingCount: number;
  withPdfCount: number;
  uniqueAreasCount: number;
}

export interface PdfExportOptions {
  reportTitle: string;
  projectName: string;
  preparedBy: string;
  orientation: 'portrait' | 'landscape';
  includePhotos: boolean;
  includeCoordinatesSummary: boolean;
}

export interface PdfExportLogEntry {
  id: string;
  fileName: string;
  reportTitle: string;
  itemCount: number;
  categoryFilter: 'all' | ReportCategory;
  dateRangeLabel: string;
  exportedAt: string;
}

export const CATEGORY_META: Record<
  ReportCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    textColor: string;
    dotColor: string;
    barColor: string;
    hex: string;
  }
> = {
  [ReportCategory.SURVEY]: {
    label: 'Foto Dokumentasi Survey',
    shortLabel: 'Survey',
    description: 'Pemeriksaan jalur, titik tiang, dan kondisi lapangan awal',
    textColor: 'text-teal-700',
    dotColor: 'bg-teal-600',
    barColor: 'bg-teal-600',
    hex: '#0F766E',
  },
  [ReportCategory.INSTALL_POLE]: {
    label: 'Foto Dokumentasi Install Pole',
    shortLabel: 'Install Pole',
    description: 'Pemasangan tiang baru, pengecoran pondasi, dan braket',
    textColor: 'text-amber-700',
    dotColor: 'bg-amber-600',
    barColor: 'bg-amber-600',
    hex: '#B45309',
  },
  [ReportCategory.PERAPIHAN_KABEL]: {
    label: 'Foto Dokumentasi Perapihan Kabel',
    shortLabel: 'Perapihan Kabel',
    description: 'Penataan kabel udara, slack loop, dan terminasi ODP',
    textColor: 'text-blue-700',
    dotColor: 'bg-blue-700',
    barColor: 'bg-blue-700',
    hex: '#1D4ED8',
  },
};
