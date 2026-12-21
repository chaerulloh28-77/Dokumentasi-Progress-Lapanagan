import { useEffect, useState } from 'react';
import {
  ImagePlus,
  Loader2,
  Navigation,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  ProjectReport,
  ReportCategory,
} from '../types/report';
import {
  generateNextReportCode,
  getReportPhotos,
  validateCoordinates,
} from '../utils/reportLogic';
import { compressImageToDataUrl } from '../utils/storage';

interface ReportFormModalProps {
  open: boolean;
  editingReport: ProjectReport | null;
  existingReports: ProjectReport[];
  onClose: () => void;
  onSave: (report: ProjectReport) => void;
}

export function ReportFormModal({
  open,
  editingReport,
  existingReports,
  onClose,
  onSave,
}: ReportFormModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReportCategory>(ReportCategory.SURVEY);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [locationName, setLocationName] = useState('');
  const [area, setArea] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [inspector, setInspector] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);

    if (editingReport) {
      setTitle(editingReport.title);
      setCategory(editingReport.category);
      setDate(editingReport.date);
      setLocationName(editingReport.locationName);
      setArea(editingReport.area);
      setLatitude(String(editingReport.latitude));
      setLongitude(String(editingReport.longitude));
      setInspector(editingReport.inspector);
      setNotes(editingReport.notes);
      setPhotos(getReportPhotos(editingReport));
    } else {
      setTitle('');
      setCategory(ReportCategory.SURVEY);
      setDate(new Date().toISOString().slice(0, 10));
      setLocationName('');
      setArea('');
      setLatitude('');
      setLongitude('');
      setInspector('');
      setNotes('');
      setPhotos([]);
    }
  }, [open, editingReport]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const invalidFile = files.find((f) => !f.type.startsWith('image/'));
    if (invalidFile) {
      setErrorMsg('Semua file foto harus berformat gambar (JPG, PNG, atau WebP).');
      e.target.value = '';
      return;
    }

    setPhotoUploading(true);
    try {
      const compressed = await Promise.all(
        files.map((file) => compressImageToDataUrl(file, 1024, 0.72)),
      );
      setPhotos((prev) => [...prev, ...compressed]);
      setErrorMsg(null);
    } catch {
      setErrorMsg('Gagal memproses sebagian file foto yang dipilih.');
    } finally {
      setPhotoUploading(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetCoverPhoto = (index: number) => {
    setPhotos((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const next = [...prev];
      const [selected] = next.splice(index, 1);
      return [selected, ...next];
    });
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Browser tidak mendukung pengambilan lokasi GPS otomatis.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setGpsLoading(false);
        setErrorMsg(null);
      },
      () => {
        setGpsLoading(false);
        setErrorMsg('Izin lokasi ditolak atau GPS tidak tersedia. Isi koordinat secara manual.');
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Judul dokumentasi wajib diisi.');
      return;
    }
    if (!date) {
      setErrorMsg('Tanggal dokumentasi wajib dipilih.');
      return;
    }
    if (!locationName.trim() || !area.trim()) {
      setErrorMsg('Nama lokasi dan wilayah/area wajib diisi.');
      return;
    }
    if (!inspector.trim()) {
      setErrorMsg('Nama petugas lapangan wajib diisi.');
      return;
    }

    const coordCheck = validateCoordinates(latitude, longitude);
    if (!coordCheck.valid || coordCheck.latitude === undefined || coordCheck.longitude === undefined) {
      setErrorMsg(coordCheck.error || 'Koordinat lokasi tidak valid.');
      return;
    }

    setSubmitting(true);
    try {
      const savedReport: ProjectReport = {
        id: editingReport?.id ?? `rep-${Date.now()}`,
        code: editingReport?.code ?? generateNextReportCode(existingReports),
        title: title.trim(),
        category,
        date,
        locationName: locationName.trim(),
        area: area.trim(),
        latitude: coordCheck.latitude,
        longitude: coordCheck.longitude,
        inspector: inspector.trim(),
        notes: notes.trim(),
        photoUrl: photos[0] ?? '',
        photos,
        createdAt: editingReport?.createdAt ?? new Date().toISOString(),
      };

      onSave(savedReport);
      onClose();
    } catch {
      setErrorMsg('Terjadi kendala saat menyimpan data laporan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/55 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="form-modal-title" className="text-base font-semibold text-slate-900">
            {editingReport
              ? `Ubah Laporan ${editingReport.code}`
              : 'Tambah Dokumentasi Proyek'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir laporan"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="form-title" className="block text-xs font-medium text-slate-700 mb-1">
                Judul Dokumentasi
              </label>
              <input
                id="form-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Pemasangan Tiang P-12 Jl. Kemang Raya"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="form-category" className="block text-xs font-medium text-slate-700 mb-1">
                Kategori Dokumentasi
              </label>
              <select
                id="form-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {Object.values(ReportCategory).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="form-date" className="block text-xs font-medium text-slate-700 mb-1">
                Tanggal Dokumentasi
              </label>
              <input
                id="form-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="form-location" className="block text-xs font-medium text-slate-700 mb-1">
                Nama Lokasi / Jalan
              </label>
              <input
                id="form-location"
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Jl. Kemang Raya No. 20"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label htmlFor="form-area" className="block text-xs font-medium text-slate-700 mb-1">
                Wilayah / Kota
              </label>
              <input
                id="form-area"
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Jakarta Selatan"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <div>
                <label htmlFor="form-lat" className="block text-xs font-medium text-slate-700 mb-1">
                  Latitude
                </label>
                <input
                  id="form-lat"
                  type="text"
                  inputMode="decimal"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="-6.260712"
                  className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                />
              </div>

              <div>
                <label htmlFor="form-lng" className="block text-xs font-medium text-slate-700 mb-1">
                  Longitude
                </label>
                <input
                  id="form-lng"
                  type="text"
                  inputMode="decimal"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="106.813540"
                  className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                />
              </div>

              <button
                type="button"
                onClick={handleUseCurrentGps}
                disabled={gpsLoading}
                className="h-9 inline-flex items-center justify-center gap-1.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200/80 whitespace-nowrap disabled:opacity-60"
              >
                {gpsLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Navigation className="h-3.5 w-3.5" />
                )}
                Ambil GPS
              </button>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="form-inspector" className="block text-xs font-medium text-slate-700 mb-1">
                Nama Petugas Lapangan
              </label>
              <input
                id="form-inspector"
                type="text"
                value={inspector}
                onChange={(e) => setInspector(e.target.value)}
                placeholder="Nama teknisi / surveyor"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            {/* Multi-Photo Upload (3+ photos) */}
            <div className="sm:col-span-2 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="form-photo" className="text-xs font-medium text-slate-700">
                  Foto Dokumentasi (dapat unggah 3 foto atau lebih)
                </label>
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {photos.length} foto terpilih
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {photos.map((src, idx) => (
                  <div
                    key={`${idx}-${src.slice(-16)}`}
                    className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={src}
                      alt={`Foto dokumentasi ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-950/75 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleSetCoverPhoto(idx)}
                          title="Jadikan foto utama"
                          aria-label={`Jadikan foto ${idx + 1} sebagai utama`}
                          className="h-6 w-6 rounded-md bg-white/90 text-slate-700 hover:bg-white hover:text-amber-600 flex items-center justify-center shadow-xs"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        title="Hapus foto"
                        aria-label={`Hapus foto ${idx + 1}`}
                        className="h-6 w-6 rounded-md bg-white/90 text-slate-700 hover:bg-red-600 hover:text-white flex items-center justify-center shadow-xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="absolute bottom-1.5 left-2 font-mono text-[10px] font-medium text-white">
                      {idx === 0 ? 'Utama' : `Foto ${idx + 1}`}
                    </span>
                  </div>
                ))}

                <label
                  htmlFor="form-photo"
                  className="aspect-[4/3] flex flex-col items-center justify-center gap-1.5 p-2 text-center border border-dashed border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100 hover:border-blue-400 cursor-pointer transition-colors"
                >
                  {photoUploading ? (
                    <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-slate-400" />
                  )}
                  <span className="text-[11px] font-medium text-slate-700 leading-tight">
                    {photos.length === 0 ? 'Pilih Foto (3+)' : 'Tambah Foto'}
                  </span>
                  <span className="text-[10px] text-slate-500 leading-tight">
                    JPG / PNG / WebP
                  </span>
                </label>
              </div>

              <input
                id="form-photo"
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="form-notes" className="block text-xs font-medium text-slate-700 mb-1">
                Catatan Teknis Lapangan
              </label>
              <textarea
                id="form-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tuliskan kondisi lapangan, spesifikasi tiang, atau hasil perapihan kabel..."
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingReport ? 'Simpan Perubahan' : 'Simpan Laporan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
