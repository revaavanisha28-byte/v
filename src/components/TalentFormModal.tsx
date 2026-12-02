import { Flag, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  ModalSection,
  PUBLICATION_STATUSES,
  PublicationLink,
  PublicationStatus,
  TALENT_ROLES,
  TALENT_STATUSES,
  TalentItem,
  TalentRole,
  TalentStatus,
} from '../types/talent';

interface TalentFormModalProps {
  isOpen: boolean;
  editingTalent: TalentItem | null;
  initialSection: ModalSection;
  onClose: () => void;
  onSave: (talent: TalentItem) => void;
  onDelete: (id: string) => void;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function TalentFormModal({
  isOpen,
  editingTalent,
  initialSection,
  onClose,
  onSave,
  onDelete,
}: TalentFormModalProps) {
  const [activeSection, setActiveSection] = useState<ModalSection>(initialSection);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [role, setRole] = useState<TalentRole>('Pembicara');
  const [affiliation, setAffiliation] = useState('');
  const [status, setStatus] = useState<TalentStatus>('Menunggu Konfirmasi');
  const [needsFollowUp, setNeedsFollowUp] = useState(false);
  const [followUpNote, setFollowUpNote] = useState('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDate, setSessionDate] = useState('2026-12-12');
  const [sessionTime, setSessionTime] = useState('');
  const [location, setLocation] = useState('');
  const [loName, setLoName] = useState('');
  const [briefText, setBriefText] = useState('');
  const [technicalNeeds, setTechnicalNeeds] = useState('');
  const [publicationStatus, setPublicationStatus] =
    useState<PublicationStatus>('Belum Tayang');
  const [publicationNote, setPublicationNote] = useState('');
  const [publicationLinks, setPublicationLinks] = useState<PublicationLink[]>([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setActiveSection(initialSection);
    setConfirmDelete(false);
    setErrorMsg('');

    if (editingTalent) {
      setName(editingTalent.name);
      setRole(editingTalent.role);
      setAffiliation(editingTalent.affiliation);
      setStatus(editingTalent.status);
      setNeedsFollowUp(editingTalent.needsFollowUp);
      setFollowUpNote(editingTalent.followUpNote);
      setSessionTitle(editingTalent.sessionTitle);
      setSessionDate(editingTalent.sessionDate);
      setSessionTime(editingTalent.sessionTime);
      setLocation(editingTalent.location);
      setLoName(editingTalent.loName);
      setBriefText(editingTalent.briefPoints.join('\n'));
      setTechnicalNeeds(editingTalent.technicalNeeds);
      setPublicationStatus(editingTalent.publicationStatus);
      setPublicationNote(editingTalent.publicationNote);
      setPublicationLinks(editingTalent.publicationLinks);
    } else {
      setName('');
      setRole('Pembicara');
      setAffiliation('');
      setStatus('Menunggu Konfirmasi');
      setNeedsFollowUp(false);
      setFollowUpNote('');
      setSessionTitle('');
      setSessionDate('2026-12-12');
      setSessionTime('10.00 – 11.00 WIB');
      setLocation('');
      setLoName('');
      setBriefText('');
      setTechnicalNeeds('');
      setPublicationStatus('Belum Tayang');
      setPublicationNote('');
      setPublicationLinks([]);
    }
    setNewLinkLabel('');
    setNewLinkUrl('');
  }, [isOpen, editingTalent, initialSection]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddLink = () => {
    const cleanUrl = normalizeUrl(newLinkUrl);
    if (!cleanUrl) return;
    const label = newLinkLabel.trim() || 'Tautan Liputan';
    setPublicationLinks((prev) => [
      ...prev,
      { id: `pub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label, url: cleanUrl },
    ]);
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleRemoveLink = (id: string) => {
    setPublicationLinks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Nama talent atau narasumber wajib diisi.');
      setActiveSection('umum');
      return;
    }
    if (!sessionTitle.trim()) {
      setErrorMsg('Judul sesi atau agenda tampil wajib diisi.');
      setActiveSection('umum');
      return;
    }

    // Include pending link if user typed URL without pressing Tambah
    const pendingLinks = [...publicationLinks];
    if (newLinkUrl.trim()) {
      pendingLinks.push({
        id: `pub-${Date.now()}`,
        label: newLinkLabel.trim() || 'Tautan Liputan',
        url: normalizeUrl(newLinkUrl),
      });
    }

    const parsedBriefPoints = briefText
      .split('\n')
      .map((line) => line.replace(/^[-*\d.)\s]+/, '').trim())
      .filter(Boolean);

    const payload: TalentItem = {
      id: editingTalent ? editingTalent.id : `tl-${Date.now()}`,
      name: name.trim(),
      role,
      affiliation: affiliation.trim(),
      status,
      needsFollowUp,
      followUpNote: needsFollowUp ? followUpNote.trim() : '',
      sessionTitle: sessionTitle.trim(),
      sessionDate,
      sessionTime: sessionTime.trim(),
      location: location.trim(),
      loName: loName.trim(),
      briefPoints: parsedBriefPoints,
      technicalNeeds: technicalNeeds.trim(),
      publicationStatus,
      publicationNote: publicationNote.trim(),
      publicationLinks: pendingLinks,
      updatedAt: new Date().toISOString(),
    };

    onSave(payload);
  };

  const sectionTabs: { id: ModalSection; label: string }[] = [
    { id: 'umum', label: 'Info & Status' },
    { id: 'brief', label: 'Brief & Teknis' },
    { id: 'publikasi', label: 'Publikasi & Log' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-talent-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full md:max-w-2xl bg-white rounded-t-3xl md:rounded-2xl shadow-xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Mobile Drag Handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <span className="w-10 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="modal-talent-title"
              className="text-base sm:text-lg font-bold font-display text-slate-900"
            >
              {editingTalent ? `Ubah Data: ${editingTalent.name}` : 'Tambah Talent Baru'}
            </h2>
            <p className="text-xs text-slate-500">
              Lengkapi status kesiapan, ringkasan brief, dan log publikasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {sectionTabs.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {errorMsg}
            </div>
          )}

          {activeSection === 'umum' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Talent / Narasumber *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Nadia Kusuma"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Peran dalam Acara
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as TalentRole)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-blue-600"
                  >
                    {TALENT_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Instansi / Afiliasi
                  </label>
                  <input
                    type="text"
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    placeholder="Contoh: Himpunan Mahasiswa Komunikasi"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Status Kesiapan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TalentStatus)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-blue-600"
                  >
                    {TALENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Judul Sesi / Agenda Tampil *
                </label>
                <input
                  type="text"
                  required
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="Contoh: Keynote: Komunikasi Publik di Era Media Ringkas"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Tampil
                  </label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Waktu / Jam Sesi
                  </label>
                  <input
                    type="text"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    placeholder="09.00 – 10.00 WIB"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Lokasi / Panggung
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Auditorium Utama"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama LO / Penanggung Jawab
                </label>
                <input
                  type="text"
                  value={loName}
                  onChange={(e) => setLoName(e.target.value)}
                  placeholder="Contoh: Rani (LO Acara)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* Follow-Up Priority Toggle */}
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needsFollowUp}
                    onChange={(e) => setNeedsFollowUp(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                    <Flag className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    Tandai sebagai Prioritas Follow-Up
                  </span>
                </label>

                {needsFollowUp && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Catatan Tindak Lanjut (opsional)
                    </label>
                    <input
                      type="text"
                      value={followUpNote}
                      onChange={(e) => setFollowUpNote(e.target.value)}
                      placeholder="Contoh: Konfirmasi ulang jam hadir & pengiriman slide"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50/40 text-sm text-slate-900 focus:outline-none focus:border-amber-600"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'brief' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Poin Brief Utama (satu poin per baris)
                </label>
                <textarea
                  rows={5}
                  value={briefText}
                  onChange={(e) => setBriefText(e.target.value)}
                  placeholder={`Contoh:\nBahas studi kasus kampanye organisasi kampus.\nDurasi paparan 35 menit + tanya jawab 20 menit.\nSiapkan 1 kalimat penutup untuk dokumentasi.`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Setiap baris otomatis ditampilkan sebagai daftar bernomor di tab Brief & Jadwal.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kebutuhan Teknis & Perlengkapan
                </label>
                <textarea
                  rows={3}
                  value={technicalNeeds}
                  onChange={(e) => setTechnicalNeeds(e.target.value)}
                  placeholder="Contoh: 2 Mic wireless, kabel HDMI, pointer slide, air mineral."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {activeSection === 'publikasi' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Status Publikasi / Liputan
                </label>
                <select
                  value={publicationStatus}
                  onChange={(e) =>
                    setPublicationStatus(e.target.value as PublicationStatus)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-blue-600"
                >
                  {PUBLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Catatan Koordinasi Lanjutan
                </label>
                <textarea
                  rows={3}
                  value={publicationNote}
                  onChange={(e) => setPublicationNote(e.target.value)}
                  placeholder="Contoh: Sudah kirim foto dokumentasi, menunggu persetujuan caption sebelum tayang di Instagram."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <p className="text-xs font-semibold text-slate-700">
                  Tautan Hasil Publikasi / Liputan
                </p>

                {publicationLinks.length > 0 && (
                  <ul className="space-y-2">
                    {publicationLinks.map((link) => (
                      <li
                        key={link.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {link.label}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{link.url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(link.id)}
                          aria-label={`Hapus tautan ${link.label}`}
                          className="min-w-[36px] min-h-[36px] rounded-lg text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  <input
                    type="text"
                    value={newLinkLabel}
                    onChange={(e) => setNewLinkLabel(e.target.value)}
                    placeholder="Label (mis. IG Reels)"
                    className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                  <input
                    type="url"
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddLink}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Delete option when editing */}
          {editingTalent && (
            <div className="pt-4 border-t border-slate-100">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Talent Ini</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3">
                  <span className="text-xs font-medium text-rose-900">
                    Yakin ingin menghapus {editingTalent.name}?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(editingTalent.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                    >
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sticky Footer Actions inside Form */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5 sticky bottom-0 bg-white pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
            >
              {editingTalent ? 'Simpan Perubahan' : 'Simpan Talent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
