import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ApplicationModal } from './components/ApplicationModal';
import { BoardStage } from './components/BoardStage';
import { CommandPalette } from './components/CommandPalette';
import { DeadlinesStage } from './components/DeadlinesStage';
import { DocumentVaultStage } from './components/DocumentVaultStage';
import { DossierStage } from './components/DossierStage';
import { TopToolbar } from './components/TopToolbar';
import { useApplicationStore } from './hooks/useApplicationStore';
import {
  ApplicationFormValues,
  ApplicationItem,
  FilterState,
  OpportunityCategory,
  ViewMode,
} from './types/application';
import {
  computePortfolioMetrics,
  filterApplications,
  sortApplications,
} from './utils/applicationLogic';

export default function App() {
  const {
    applications,
    masterDocs,
    canUndo,
    undoCount,
    lastActionLabel,
    undo,
    resetToDemo,
    createApplication,
    editApplication,
    deleteApplication,
    changeStatus,
    addNoteToApplication,
    toggleDocument,
    addDocumentToApplication,
    removeDocumentFromApplication,
    toggleMasterDocStatus,
    addMasterDoc,
  } = useApplicationStore();

  const [view, setView] = useState<ViewMode>('board');
  const [sortBy, setSortBy] = useState<'priority' | 'deadline'>('priority');
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: 'All',
    status: 'All',
    urgency: 'all',
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ApplicationItem | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  // Global keyboard shortcuts: Cmd/Ctrl + K for Command Palette, Cmd/Ctrl + Z for Undo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'z' &&
        !e.shiftKey
      ) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (canUndo) {
          e.preventDefault();
          undo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, undo]);

  // Brief action feedback toast
  useEffect(() => {
    if (!lastActionLabel) return;
    setToastVisible(true);
    const timer = window.setTimeout(() => setToastVisible(false), 3800);
    return () => window.clearTimeout(timer);
  }, [lastActionLabel]);

  const metrics = useMemo(
    () => computePortfolioMetrics(applications),
    [applications]
  );

  const filteredAndSorted = useMemo(() => {
    const filtered = filterApplications(applications, filters);
    return sortApplications(filtered, sortBy);
  }, [applications, filters, sortBy]);

  // Always keep a valid active dossier selected on the right Focus Stage
  const activeSelectedItem = useMemo(() => {
    const explicit = applications.find((a) => a.id === selectedId);
    if (explicit) return explicit;
    return filteredAndSorted[0] ?? applications[0] ?? null;
  }, [applications, filteredAndSorted, selectedId]);

  const activeSelectedId = activeSelectedItem?.id ?? null;

  const handleOpenNewModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (item: ApplicationItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSaveModal = (values: ApplicationFormValues, existingId?: string) => {
    if (existingId) {
      editApplication(existingId, values);
    } else {
      const created = createApplication(values);
      setSelectedId(created.id);
      setView('board');
    }
  };

  const handleUpdateNotes = (item: ApplicationItem, notes: string) => {
    editApplication(item.id, {
      title: item.title,
      organization: item.organization,
      category: item.category,
      status: item.status,
      location: item.location,
      deadline: item.deadline ?? '',
      isRolling: item.isRolling,
      compensationOrTerm: item.compensationOrTerm,
      portalUrl: item.portalUrl ?? '',
      contactPerson: item.contactPerson ?? '',
      notes,
      documentNames: item.documents.map((d) => d.name),
    });
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      status: 'All',
      urgency: 'all',
    });
  };

  const handleDelete = (id: string) => {
    deleteApplication(id);
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#EAE7E1] text-[#141413]">
        {/* Minimal 56px Hardware Header Bar */}
        <TopToolbar
          view={view}
          onChangeView={setView}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onOpenNewModal={handleOpenNewModal}
          canUndo={canUndo}
          undoCount={undoCount}
          onUndo={undo}
          onResetDemo={() => {
            resetToDemo();
            setSelectedId(null);
            handleClearFilters();
          }}
        />

        {/* Workspace Container */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-7 py-6">
          {/* Split Focus Stage + Interactive Deck (58% Left / 42% Right on Desktop) */}
          {view === 'board' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <BoardStage
                  items={filteredAndSorted}
                  selectedId={activeSelectedId}
                  onSelect={(id) => setSelectedId(id)}
                  sortBy={sortBy}
                  onChangeSort={setSortBy}
                  filters={filters}
                  categoryCounts={metrics.categoryCounts}
                  onFilterCategory={(category) =>
                    setFilters((f) => ({ ...f, category }))
                  }
                  onFilterUrgency={(urgency) =>
                    setFilters((f) => ({ ...f, urgency }))
                  }
                  onClearFilters={handleClearFilters}
                />
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-[76px]">
                <DossierStage
                  item={activeSelectedItem}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDelete}
                  onChangeStatus={changeStatus}
                  onUpdateNotes={handleUpdateNotes}
                  onAddNote={addNoteToApplication}
                  onToggleDocument={toggleDocument}
                  onAddDocument={addDocumentToApplication}
                  onRemoveDocument={removeDocumentFromApplication}
                />
              </div>
            </div>
          )}

          {/* Timeline Horizon + Live Dossier Stage */}
          {view === 'deadlines' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 min-w-0">
                <div className="mb-4 pb-3 border-b-[1.5px] border-[#141413] flex items-end justify-between gap-3">
                  <div>
                    <div className="font-tech text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#68645E]">
                      CHRONOLOGY // {filteredAndSorted.length} ENTRIES
                    </div>
                    <h1 className="font-syne text-[22px] font-extrabold text-[#141413] leading-tight mt-0.5">
                      Deadline Horizon
                    </h1>
                  </div>
                </div>

                <DeadlinesStage
                  items={filteredAndSorted}
                  selectedId={activeSelectedId}
                  onSelect={(id) => setSelectedId(id)}
                />
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-[76px]">
                <DossierStage
                  item={activeSelectedItem}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDelete}
                  onChangeStatus={changeStatus}
                  onUpdateNotes={handleUpdateNotes}
                  onAddNote={addNoteToApplication}
                  onToggleDocument={toggleDocument}
                  onAddDocument={addDocumentToApplication}
                  onRemoveDocument={removeDocumentFromApplication}
                />
              </div>
            </div>
          )}

          {/* Document Vault */}
          {view === 'vault' && (
            <DocumentVaultStage
              masterDocs={masterDocs}
              applications={applications}
              onToggleMasterDoc={toggleMasterDocStatus}
              onAddMasterDoc={addMasterDoc}
              onToggleAppDoc={toggleDocument}
              onSelectApplication={(id) => {
                setSelectedId(id);
                setView('board');
              }}
            />
          )}
        </main>

        {/* Create / Edit Entry Modal */}
        <ApplicationModal
          open={modalOpen}
          editingItem={editingItem}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveModal}
        />

        {/* Cmd+K Command Palette */}
        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          applications={applications}
          onSelectApplication={(id) => {
            setSelectedId(id);
            setView('board');
          }}
          onChangeView={setView}
          onFilterCategory={(category: OpportunityCategory | 'All') =>
            setFilters((f) => ({ ...f, category }))
          }
          onFilterUrgency={(urgency: FilterState['urgency']) =>
            setFilters((f) => ({ ...f, urgency }))
          }
          onOpenNewModal={handleOpenNewModal}
          canUndo={canUndo}
          onUndo={undo}
          onResetDemo={() => {
            resetToDemo();
            setSelectedId(null);
            handleClearFilters();
          }}
        />

        {/* Tactile Concrete Undo Toast */}
        {toastVisible && lastActionLabel && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-5 z-30 flex items-center gap-3 px-4 py-2.5 bg-[#141413] text-[#F7F5F0] border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#FF4D00] font-tech text-[11.5px]"
          >
            <span className="uppercase">{lastActionLabel}</span>
            {canUndo && !lastActionLabel.startsWith('Undid:') && (
              <button
                type="button"
                onClick={undo}
                className="text-[#C8F135] hover:underline font-bold uppercase"
              >
                UNDO
              </button>
            )}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
