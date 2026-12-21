import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CATEGORY_META,
  PdfExportOptions,
  ProjectReport,
  ReportFilterState,
} from '../types/report';
import {
  buildGoogleMapsUrl,
  calculateSummaryStats,
  formatCoordinates,
  formatDateIndonesian,
  formatDateRangeLabel,
  getReportPhotos,
} from './reportLogic';

async function imageUrlToJpegDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:image/jpeg') || url.startsWith('data:image/jpg')) {
    return url;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function addPageFooters(doc: jsPDF, title: string): void {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(14, pageHeight - 13, pageWidth - 14, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`${title}  ·  RekamLapangan`, 14, pageHeight - 8);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 8, {
      align: 'right',
    });
  }
}

export async function generateProjectPdfReport(
  reports: ProjectReport[],
  filters: ReportFilterState,
  options: PdfExportOptions,
): Promise<{ fileName: string }> {
  const doc = new jsPDF({
    orientation: options.orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const stats = calculateSummaryStats(reports);
  const categoryLabel =
    filters.category === 'all'
      ? 'Semua Kategori (Survey, Install Pole, Perapihan Kabel)'
      : CATEGORY_META[filters.category].label;
  const dateRangeLabel = formatDateRangeLabel(filters.startDate, filters.endDate);
  const exportedAtLabel = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  // Top Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(options.reportTitle || 'Laporan Dokumentasi Proyek', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${options.projectName || 'Proyek Infrastruktur Jaringan'}  ·  Disusun oleh: ${options.preparedBy || 'Tim Lapangan'}`,
    14,
    22.5,
  );
  doc.text(`Periode: ${dateRangeLabel}  ·  Dicetak: ${exportedAtLabel}`, 14, 28);

  // Filter & Summary Info Block
  let cursorY = 43;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Ringkasan Filter & Rekapitulasi Data', 14, cursorY);

  cursorY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Kategori: ${categoryLabel}`, 14, cursorY);

  cursorY += 5;
  const cardGap = 4;
  const cardWidth = (pageWidth - 28 - cardGap * 3) / 4;
  const summaryBoxes = [
    { label: 'Total Laporan', value: String(stats.total) },
    { label: 'Survey', value: String(stats.surveyCount) },
    { label: 'Install Pole', value: String(stats.installPoleCount) },
    { label: 'Perapihan Kabel', value: String(stats.cableTidyingCount) },
  ];

  summaryBoxes.forEach((box, idx) => {
    const x = 14 + idx * (cardWidth + cardGap);
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, cursorY, cardWidth, 16, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(box.label, x + 3.5, cursorY + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(box.value, x + 3.5, cursorY + 12.5);
  });

  cursorY += 23;

  // Coordinates & Data Table
  if (options.includeCoordinatesSummary) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Tabel Data Dokumentasi & Koordinat Lokasi', 14, cursorY);
    cursorY += 3;

    autoTable(doc, {
      startY: cursorY,
      head: [['Kode', 'Tanggal', 'Kategori', 'Judul & Lokasi', 'Koordinat (Lat, Lng)', 'Petugas']],
      body: reports.map((item) => [
        item.code,
        formatDateIndonesian(item.date),
        CATEGORY_META[item.category].shortLabel,
        `${item.title}\n${item.locationName} (${item.area})`,
        formatCoordinates(item.latitude, item.longitude),
        item.inspector,
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2.8,
        textColor: [30, 41, 59],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [29, 78, 216],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 17, fontStyle: 'bold' },
        1: { cellWidth: 21 },
        2: { cellWidth: 24 },
        4: { font: 'courier', fontSize: 7.3 },
      },
      margin: { left: 14, right: 14, bottom: 18 },
    });
  }

  // Photo Documentation Pages (includes all photos per report)
  if (options.includePhotos && reports.length > 0) {
    const photoItems: Array<{
      report: ProjectReport;
      src: string;
      photoIdx: number;
      photoTotal: number;
    }> = [];

    for (const item of reports) {
      const photos = getReportPhotos(item);
      if (photos.length === 0) {
        photoItems.push({ report: item, src: '', photoIdx: 1, photoTotal: 0 });
      } else {
        photos.forEach((src, idx) => {
          photoItems.push({
            report: item,
            src,
            photoIdx: idx + 1,
            photoTotal: photos.length,
          });
        });
      }
    }

    const encodedImages = await Promise.all(
      photoItems.map((entry) => imageUrlToJpegDataUrl(entry.src)),
    );

    const cols = options.orientation === 'landscape' ? 2 : 1;
    const cardHeight = options.orientation === 'landscape' ? 76 : 112;
    const colGap = 6;
    const cardW = cols === 2 ? (pageWidth - 28 - colGap) / 2 : pageWidth - 28;
    const perPage = 2;

    for (let i = 0; i < photoItems.length; i += 1) {
      const slotOnPage = i % perPage;
      if (slotOnPage === 0) {
        doc.addPage();
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text('Lampiran Foto Dokumentasi Lapangan', 14, 15);
        doc.setDrawColor(226, 232, 240);
        doc.line(14, 18, pageWidth - 14, 18);
      }

      const { report: item, photoIdx, photoTotal } = photoItems[i];
      const imgData = encodedImages[i];
      const x = cols === 2 ? 14 + slotOnPage * (cardW + colGap) : 14;
      const y = cols === 2 ? 24 : 24 + slotOnPage * (cardHeight + 10);

      if (y + cardHeight > pageHeight - 16) {
        continue;
      }

      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, y, cardW, cardHeight, 2, 2, 'FD');

      const imgPadding = 4;
      const imgW = cols === 2 ? cardW - imgPadding * 2 : 98;
      const imgH = cols === 2 ? 42 : cardHeight - imgPadding * 2;
      const imgX = x + imgPadding;
      const imgY = y + imgPadding;

      if (imgData) {
        doc.addImage(imgData, 'JPEG', imgX, imgY, imgW, imgH, undefined, 'FAST');
      } else {
        doc.setFillColor(241, 245, 249);
        doc.rect(imgX, imgY, imgW, imgH, 'F');
        doc.setTextColor(100, 116, 139);
        doc.setFontSize(8);
        doc.text('Foto tidak tersedia', imgX + imgW / 2, imgY + imgH / 2, {
          align: 'center',
        });
      }

      const textX = cols === 2 ? x + imgPadding : imgX + imgW + 6;
      const textY = cols === 2 ? imgY + imgH + 6 : y + 10;
      const textMaxW = cols === 2 ? cardW - imgPadding * 2 : cardW - imgW - 14;

      const photoLabel = photoTotal > 1 ? ` (Foto ${photoIdx}/${photoTotal})` : '';
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      const titleLines = doc.splitTextToSize(
        `${item.code} — ${item.title}${photoLabel}`,
        textMaxW,
      );
      doc.text(titleLines.slice(0, 2), textX, textY);

      let metaY = textY + Math.min(2, titleLines.length) * 4.5 + 1.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(29, 78, 216);
      doc.text(
        `${CATEGORY_META[item.category].shortLabel}  ·  ${formatDateIndonesian(item.date)}  ·  ${item.inspector}`,
        textX,
        metaY,
      );

      metaY += 5;
      doc.setTextColor(51, 65, 85);
      const locLines = doc.splitTextToSize(`${item.locationName}, ${item.area}`, textMaxW);
      doc.text(locLines.slice(0, 2), textX, metaY);

      metaY += Math.min(2, locLines.length) * 4 + 1;
      doc.setFont('courier', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(15, 23, 42);
      doc.text(`GPS: ${formatCoordinates(item.latitude, item.longitude)}`, textX, metaY);

      if (cols === 1) {
        metaY += 6;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        const noteLines = doc.splitTextToSize(item.notes || '-', textMaxW);
        doc.text(noteLines.slice(0, 6), textX, metaY);

        metaY += 28;
        doc.setTextColor(29, 78, 216);
        doc.setFontSize(7.5);
        doc.textWithLink('Buka di Google Maps', textX, Math.min(metaY, y + cardHeight - 7), {
          url: buildGoogleMapsUrl(item.latitude, item.longitude),
        });
      }
    }
  }

  addPageFooters(doc, options.reportTitle || 'Laporan Dokumentasi Proyek');

  const stamp = new Date().toISOString().slice(0, 10);
  const safeCategory = filters.category === 'all' ? 'semua' : filters.category;
  const fileName = `RekamLapangan_${safeCategory}_${stamp}.pdf`;
  doc.save(fileName);
  return { fileName };
}

export async function generateSingleReportPdfBlob(report: ProjectReport): Promise<Blob> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`Dokumen Laporan ${report.code}`, 14, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${CATEGORY_META[report.category].label}  ·  ${formatDateIndonesian(report.date)}`,
    14,
    21,
  );

  let y = 40;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(doc.splitTextToSize(report.title, pageWidth - 28), 14, y);
  y += 12;

  const photos = getReportPhotos(report);
  const encodedPhotos = await Promise.all(photos.map((src) => imageUrlToJpegDataUrl(src)));
  const coverImg = encodedPhotos[0] ?? null;

  if (coverImg) {
    doc.addImage(coverImg, 'JPEG', 14, y, pageWidth - 28, 105, undefined, 'FAST');
    y += 113;
  }

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    head: [['Atribut', 'Informasi Lapangan']],
    body: [
      ['Kode Dokumentasi', report.code],
      ['Kategori Pekerjaan', CATEGORY_META[report.category].label],
      ['Tanggal Dokumentasi', formatDateIndonesian(report.date)],
      ['Nama Lokasi', report.locationName],
      ['Wilayah / Area', report.area],
      ['Koordinat GPS', formatCoordinates(report.latitude, report.longitude)],
      ['Petugas Lapangan', report.inspector],
      ['Jumlah Foto', `${photos.length} foto dokumentasi`],
      ['Link Peta', buildGoogleMapsUrl(report.latitude, report.longitude)],
      ['Catatan Teknis', report.notes || '-'],
    ],
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
    },
    columnStyles: {
      0: { cellWidth: 50, fontStyle: 'bold', fillColor: [248, 250, 252] },
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
      textColor: [30, 41, 59],
    },
    margin: { left: 14, right: 14 },
  });

  // Extra photo pages for reports with 2, 3, or more photos
  const extraPhotos = encodedPhotos.slice(1).filter((img): img is string => Boolean(img));
  if (extraPhotos.length > 0) {
    for (let i = 0; i < extraPhotos.length; i += 2) {
      doc.addPage();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(`Lampiran Foto Tambahan — ${report.code}`, 14, 15);
      doc.setDrawColor(226, 232, 240);
      doc.line(14, 18, pageWidth - 14, 18);

      const first = extraPhotos[i];
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(`Foto ${i + 2} dari ${photos.length}`, 14, 25);
      doc.addImage(first, 'JPEG', 14, 28, pageWidth - 28, 108, undefined, 'FAST');

      const second = extraPhotos[i + 1];
      if (second) {
        doc.text(`Foto ${i + 3} dari ${photos.length}`, 14, 148);
        doc.addImage(second, 'JPEG', 14, 151, pageWidth - 28, 108, undefined, 'FAST');
      }
    }
  }

  addPageFooters(doc, `Lampiran PDF ${report.code}`);
  return doc.output('blob');
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
