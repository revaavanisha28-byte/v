import { ClipboardList, Newspaper, Plus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BriefScheduleScreen } from './components/BriefScheduleScreen';
import { PublicationLogScreen } from './components/PublicationLogScreen';
import { TalentFormModal } from './components/TalentFormModal';
import { TalentListScreen } from './components/TalentListScreen';
import { SAMPLE_TALENTS } from './data/sampleTalents';
import {
  AppScreen,
  ModalSection,
  PublicationStatus,
  TalentItem,
  TalentStatus,
} from './types/talent';

const STORAGE_KEY = 'brieftrack_talents_v1';

function loadInitialTalents(): TalentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_TALENTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return SAMPLE_TALENTS;
  } catch {
    return SAMPLE_TALENTS;
  }
}

export default function App() {
  const [talents, setTalents] = useState<TalentItem[]>(loadInitialTalents);
  const [activeScreen, setActiveScreen] = useState<AppScreen>('talent');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTalent, setEditingTalent] = useState<TalentItem | null>(null);
  const [modalSection, setModalSection] = useState<ModalSection>('umum');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(talents));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [talents]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleOpenAdd = () => {
    setEditingTalent(null);
    setModalSection('umum');
    setModalOpen(true);
  };

  const handleOpenEdit = (talent: TalentItem, section: ModalSection = 'umum') => {
    setEditingTalent(talent);
    setModalSection(section);
    setModalOpen(true);
  };

  const handleSaveTalent = (saved: TalentItem) => {
    setTalents((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      return [saved, ...prev];
    });
    setModalOpen(false);
    showToast(
      editingTalent
        ? `Perubahan untuk ${saved.name} disimpan.`
        : `${saved.name} ditambahkan ke daftar.`
    );
  };

  const handleDeleteTalent = (id: string) => {
    const target = talents.find((t) => t.id === id);
    setTalents((prev) => prev.filter((item) => item.id !== id));
    setModalOpen(false);
    if (target) {
      showToast(`${target.name} dihapus dari daftar.`);
    }
  };

  const handleChangeStatus = (id: string, status: TalentStatus) => {
    setTalents((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item
      )
    );
    showToast(`Status diperbarui menjadi ${status}.`);
  };

  const handleToggleFollowUp = (id: string) => {
    setTalents((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              needsFollowUp: !item.needsFollowUp,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const handleChangePublicationStatus = (
    id: string,
    publicationStatus: PublicationStatus
  ) => {
    setTalents((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              publicationStatus,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
    showToast(`Status publikasi diubah ke ${publicationStatus}.`);
  };

  const handleResetSampleData = () => {
    setTalents(SAMPLE_TALENTS);
    showToast('Data contoh berhasil dimuat ulang.');
  };

  const followUpCount = talents.filter((t) => t.needsFollowUp).length;

  const navItems: {
    id: AppScreen;
    label: string;
    mobileLabel: string;
    Icon: typeof Users;
  }[] = [
    { id: 'talent', label: 'Talent', mobileLabel: 'Talent', Icon: Users },
    {
      id: 'brief',
      label: 'Brief & Jadwal',
      mobileLabel: 'Brief & Jadwal',
      Icon: ClipboardList,
    },
    {
      id: 'publikasi',
      label: 'Publikasi',
      mobileLabel: 'Publikasi',
      Icon: Newspaper,
    },
  ];

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 flex flex-col">
      {/* Top App Bar (3-zone contract on desktop, clean non-sticky compact header on mobile) */}
      <header className="bg-white border-b border-slate-200/90 md:sticky md:top-0 md:z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setActiveScreen('talent')}
            className="text-lg sm:text-xl font-extrabold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            BriefTrack
          </button>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'border-blue-600 text-blue-700 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="min-h-[40px] sm:min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tambah Talent</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {/* Page Intro Banner */}
        <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-slate-900 text-balance">
              Koordinasi Acara & Narasumber
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pantau status talent, brief, dan publikasi dalam satu layar.
            </p>
          </div>
          {followUpCount > 0 && (
            <p className="text-xs font-medium text-amber-800 tabular-nums shrink-0">
              {followUpCount} talent ditandai perlu follow-up
            </p>
          )}
        </div>

        {/* Active Screen */}
        {activeScreen === 'talent' && (
          <TalentListScreen
            talents={talents}
            onChangeStatus={handleChangeStatus}
            onToggleFollowUp={handleToggleFollowUp}
            onEditTalent={handleOpenEdit}
            onAddTalent={handleOpenAdd}
            onResetSampleData={handleResetSampleData}
          />
        )}

        {activeScreen === 'brief' && (
          <BriefScheduleScreen
            talents={talents}
            onEditTalent={handleOpenEdit}
            onToggleFollowUp={handleToggleFollowUp}
          />
        )}

        {activeScreen === 'publikasi' && (
          <PublicationLogScreen
            talents={talents}
            onEditTalent={handleOpenEdit}
            onChangePublicationStatus={handleChangePublicationStatus}
          />
        )}
      </main>

      {/* Transient Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg whitespace-nowrap max-w-[90vw] truncate"
        >
          {toastMessage}
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (3 Primary Screens, <= 10% viewport height) */}
      <nav
        aria-label="Navigasi layar utama"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-16">
          {navItems.map((item) => {
            const Icon = item.Icon;
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScreen(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                  active
                    ? 'text-blue-600 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon
                  className="w-5 h-5 shrink-0"
                  strokeWidth={active ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add / Edit Talent Modal / Bottom Sheet */}
      <TalentFormModal
        isOpen={modalOpen}
        editingTalent={editingTalent}
        initialSection={modalSection}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTalent}
        onDelete={handleDeleteTalent}
      />
    </div>
  );
}
