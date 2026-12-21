import { PdfExportLogEntry, ProjectReport } from '../types/report';

const LEGACY_REPORTS_KEY = 'rekamlapangan_reports_v1';
const LEGACY_EXPORT_LOGS_KEY = 'rekamlapangan_export_logs_v1';
const REPORTS_KEY = 'rekamlapangan_reports_v2';
const EXPORT_LOGS_KEY = 'rekamlapangan_export_logs_v2';

export function loadReports(): ProjectReport[] {
  try {
    window.localStorage.removeItem(LEGACY_REPORTS_KEY);
    window.localStorage.removeItem(LEGACY_EXPORT_LOGS_KEY);
    const raw = window.localStorage.getItem(REPORTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as ProjectReport[];
    }
    return [];
  } catch {
    return [];
  }
}

export function saveReports(reports: ProjectReport[]): void {
  try {
    window.localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // Quota exceeded gracefully handled; callers keep state in memory.
  }
}

export function loadExportLogs(): PdfExportLogEntry[] {
  try {
    const raw = window.localStorage.getItem(EXPORT_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PdfExportLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveExportLogs(logs: PdfExportLogEntry[]): void {
  try {
    window.localStorage.setItem(EXPORT_LOGS_KEY, JSON.stringify(logs.slice(0, 30)));
  } catch {
    // Ignore storage quota issues for export history.
  }
}

/**
 * Resizes an uploaded image file on the client so it stays compact and fast
 * for both localStorage preview and embedded PDF report generation.
 */
export function compressImageToDataUrl(file: File, maxDimension = 1200, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal memuat file gambar.'));
    reader.readAsDataURL(file);
  });
}
