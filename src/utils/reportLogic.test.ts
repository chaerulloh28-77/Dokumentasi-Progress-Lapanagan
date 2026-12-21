import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsUrl,
  calculateSummaryStats,
  filterReports,
  formatCoordinates,
  formatDateIndonesian,
  formatDateRangeLabel,
  generateNextReportCode,
  getReportPhotos,
  getTotalPhotoCount,
  hasActiveFilters,
  projectReportsToMap,
  validateCoordinates,
} from './reportLogic';
import { ProjectReport, ReportCategory } from '../types/report';

const sampleReports: ProjectReport[] = [
  {
    id: '1',
    code: 'DOC-001',
    title: 'Survey Jalur Sudirman',
    category: ReportCategory.SURVEY,
    date: '2026-12-01',
    locationName: 'Jl. Jenderal Sudirman Kav 12',
    area: 'Jakarta Selatan',
    latitude: -6.2241,
    longitude: 106.8095,
    inspector: 'Rizal Pratama',
    notes: 'Jalur aman untuk pemasangan tiang 9 meter',
    photoUrl: '/a.jpg',
    createdAt: '2026-12-01T08:00:00Z',
  },
  {
    id: '2',
    code: 'DOC-002',
    title: 'Install Pole TB Simatupang',
    category: ReportCategory.INSTALL_POLE,
    date: '2026-12-08',
    locationName: 'Jl. TB Simatupang No 45',
    area: 'Jakarta Selatan',
    latitude: -6.2923,
    longitude: 106.8168,
    inspector: 'Dedi Kurniawan',
    notes: 'Pondasi beton sudah kering 100%',
    photoUrl: '/b.jpg',
    createdAt: '2026-12-08T10:30:00Z',
  },
  {
    id: '3',
    code: 'DOC-003',
    title: 'Perapihan Kabel Margonda',
    category: ReportCategory.PERAPIHAN_KABEL,
    date: '2026-12-15',
    locationName: 'Jl. Margonda Raya No 88',
    area: 'Depok',
    latitude: -6.3645,
    longitude: 106.8321,
    inspector: 'Andi Saputra',
    notes: 'Slack loop dan ODP sudah ditata rapi',
    photoUrl: '/c.jpg',
    createdAt: '2026-12-15T14:00:00Z',
  },
];

test('filterReports filters by category, date range, and search query', () => {
  const byCategory = filterReports(sampleReports, {
    category: ReportCategory.INSTALL_POLE,
    startDate: '',
    endDate: '',
    searchQuery: '',
  });
  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].code, 'DOC-002');

  const byDate = filterReports(sampleReports, {
    category: 'all',
    startDate: '2026-12-05',
    endDate: '2026-12-12',
    searchQuery: '',
  });
  assert.equal(byDate.length, 1);
  assert.equal(byDate[0].id, '2');

  const bySearch = filterReports(sampleReports, {
    category: 'all',
    startDate: '',
    endDate: '',
    searchQuery: 'margonda',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].area, 'Depok');

  const allSortedDesc = filterReports(sampleReports, {
    category: 'all',
    startDate: '',
    endDate: '',
    searchQuery: '',
  });
  assert.deepEqual(
    allSortedDesc.map((r) => r.code),
    ['DOC-003', 'DOC-002', 'DOC-001'],
  );
});

test('calculateSummaryStats aggregates category and area totals correctly', () => {
  const stats = calculateSummaryStats(sampleReports);
  assert.equal(stats.total, 3);
  assert.equal(stats.surveyCount, 1);
  assert.equal(stats.installPoleCount, 1);
  assert.equal(stats.cableTidyingCount, 1);
  assert.equal(stats.uniqueAreasCount, 2);
});

test('validateCoordinates enforces valid numeric lat/lng boundaries', () => {
  assert.equal(validateCoordinates('-6.2088', '106.8456').valid, true);
  assert.equal(validateCoordinates('', '106.8456').valid, false);
  assert.equal(validateCoordinates('abc', '106.8456').valid, false);
  assert.equal(validateCoordinates('-95', '106.8456').valid, false);
  assert.equal(validateCoordinates('-6.2', '185').valid, false);
});

test('formatting helpers return accurate Indonesian dates, coords, and maps URLs', () => {
  assert.equal(formatCoordinates(-6.2241, 106.8095), '-6.224100, 106.809500');
  assert.equal(
    buildGoogleMapsUrl(-6.2241, 106.8095),
    'https://www.google.com/maps?q=-6.224100,106.809500',
  );
  assert.equal(formatDateIndonesian('2026-12-08'), '08 Des 2026');
  assert.equal(
    formatDateRangeLabel('2026-12-01', '2026-12-15'),
    '01 Des 2026 – 15 Des 2026',
  );
  assert.equal(generateNextReportCode(sampleReports), 'DOC-004');
  assert.equal(
    hasActiveFilters({ category: 'all', startDate: '', endDate: '', searchQuery: '  ' }),
    false,
  );
  assert.equal(
    hasActiveFilters({
      category: ReportCategory.SURVEY,
      startDate: '',
      endDate: '',
      searchQuery: '',
    }),
    true,
  );
});

test('projectReportsToMap projects pins within padded percentage bounds', () => {
  const { pins } = projectReportsToMap(sampleReports, 10);
  assert.equal(pins.length, 3);
  for (const pin of pins) {
    assert.ok(pin.xPercent >= 10 && pin.xPercent <= 90);
    assert.ok(pin.yPercent >= 10 && pin.yPercent <= 90);
  }
  const single = projectReportsToMap([sampleReports[0]], 12);
  assert.equal(single.pins.length, 1);
  assert.ok(Number.isFinite(single.pins[0].xPercent));
  assert.ok(Number.isFinite(single.pins[0].yPercent));
});

test('getReportPhotos and getTotalPhotoCount handle multi-photo, legacy single-photo, and empty reports', () => {
  const multiReport: ProjectReport = {
    ...sampleReports[0],
    photos: ['/p1.jpg', '/p2.jpg', '/p3.jpg', '/p4.jpg'],
  };
  const emptyReport: ProjectReport = {
    ...sampleReports[1],
    photoUrl: '',
    photos: [],
  };

  assert.deepEqual(getReportPhotos(multiReport), ['/p1.jpg', '/p2.jpg', '/p3.jpg', '/p4.jpg']);
  assert.deepEqual(getReportPhotos(sampleReports[2]), ['/c.jpg']);
  assert.deepEqual(getReportPhotos(emptyReport), []);
  assert.equal(getTotalPhotoCount([multiReport, sampleReports[2], emptyReport]), 5);
});
