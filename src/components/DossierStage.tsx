import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  ApplicationItem,
  ApplicationStatus,
} from '../types/application';
import {
  buildMechanicalProgressGlyphs,
  formatCompactCountdown,
  formatShortDate,
  getCountdownParts,
  getDocumentReadiness,
  isImmediateDeadline,
} from '../utils/applicationLogic';
import { CATEGORY_STAMPS, MECHANICAL_STAGES } from '../utils/categoryTheme';

interface DossierStageProps {
  item: ApplicationItem | null;
  onEdit: (item: ApplicationItem) => void;
  onDelete: (id: string) => void;
  onChangeStatus: (id: string, nextStatus: ApplicationStatus, note?: string) => void;
  onUpdateNotes: (item: ApplicationItem, notes: string) => void;
  onAddNote: (id: string, note: string) => void;
  onToggleDocument: (appId: string, docId: string) => void;
  onAddDocument: (appId: string, name: string) => void;
  onRemoveDocument: (appId: string, docId: string) => void;
}

export const DossierStage: React.FC<DossierStageProps> = ({
  item,
  onEdit,
  onDelete,
  onChangeStatus,
  onUpdateNotes,
  onAddNote,
  onToggleDocument,
  onAddDocument,
  onRemoveDocument,
}) => {
  const [newDocName, setNewDocName] = useState('');
  const [newUpdateNote, setNewUpdateNote] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [stampedDocId, setStampedDocId] = useState<string | null>(null);

  useEffect(() => {
    setConfirmDelete(false);
    setDraftNotes(item?.notes ?? '');
  }, [item?.id, item?.notes]);

  if (!item) {
    return (
      <aside
        className="concrete-card p-8 text-center"
        aria-label="Live dossier stage"
        data-testid="dossier-stage"
      >
        <div className="font-tech text-[11px] font-bold uppercase tracking-[0.08em] text-[#68645E]">
          DOSSIER // STANDBY
        </div>
        <h2 className="font-syne text-[20px] font-bold text-[#141413] mt-2">
          No entry selected
        </h2>
        <p className="font-editorial italic text-[15px] text-[#68645E] mt-1">
          Select an application card from the deck or create a new entry.
        </p>
      </aside>
    );
  }

  const readiness = getDocumentReadiness(item.documents);
  const allDocsReady = readiness.total > 0 && readiness.percentage === 100;
  const immediate = isImmediateDeadline(item);
  const countdown = getCountdownParts(item);
  const compactCountdown = formatCompactCountdown(item);
  const glyphs = buildMechanicalProgressGlyphs(readiness.ready, readiness.total);
  const stamp = CATEGORY_STAMPS[item.category];
  const notesDirty = draftNotes !== item.notes;

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;
    onAddDocument(item.id, newDocName);
    setNewDocName('');
  };

  const handleAddUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUpdateNote.trim()) return;
    onAddNote(item.id, newUpdateNote);
    setNewUpdateNote('');
  };

  const handleDocumentClick = (docId: string) => {
    onToggleDocument(item.id, docId);
    setStampedDocId(docId);
    window.setTimeout(() => {
      setStampedDocId((curr) => (curr === docId ? null : curr));
    }, 500);
  };

  const handleSaveNotes = () => {
    if (draftNotes !== item.notes) {
      onUpdateNotes(item, draftNotes);
    }
  };

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <aside
      aria-label="Live dossier stage"
      data-testid="dossier-stage"
      className="bg-[#F7F5F0] border-[1.5px] border-[#141413] shadow-[4px_4px_0px_#141413] text-[#141413]"
    >
      {/* Top Dossier Index Bar */}
      <div className="px-5 py-3.5 border-b-[1.5px] border-[#141413] flex flex-wrap items-center justify-between gap-2 bg-[#EAE7E1]/50">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-tech text-[11px] font-bold uppercase tracking-[0.06em] px-2 py-0.5 bg-[#141413] text-[#F7F5F0]">
            DOSSIER // {stamp.code}
          </span>
          <span
            className={`font-tech text-[11px] font-bold uppercase px-2 py-0.5 border border-[#141413] ${
              item.status === 'Offer / Accepted'
                ? 'bg-[#C8F135] text-[#141413]'
                : immediate
                ? 'bg-[#FF4D00] text-[#141413]'
                : 'bg-[#F7F5F0] text-[#141413]'
            }`}
          >
            {compactCountdown}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.title}`}
            title="Edit entry"
            className="hardware-btn p-1.5"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1 px-2 py-1 border-[1.5px] border-[#141413] bg-[#F7F5F0] font-tech text-[10.5px]">
              <button
                type="button"
                onClick={() => {
                  onDelete(item.id);
                  setConfirmDelete(false);
                }}
                className="px-1.5 py-0.5 font-bold bg-[#FF4D00] text-[#141413] border border-[#141413] uppercase"
              >
                CONFIRM
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-1.5 py-0.5 text-[#68645E] hover:text-[#141413] uppercase"
              >
                CANCEL
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${item.title}`}
              title="Delete entry"
              className="hardware-btn p-1.5 hover:bg-[#FF4D00]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Magazine-Spread Detail Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Headline & Subtitle */}
        <div>
          <div className="font-tech text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#68645E]">
            {stamp.stamp} · {item.status.toUpperCase()}
          </div>
          <h2 className="font-syne text-[23px] sm:text-[26px] font-extrabold text-[#141413] leading-[1.12] mt-1.5">
            {item.title}
          </h2>
          <p className="font-editorial italic text-[17px] text-[#68645E] mt-1.5">
            {item.organization} — {item.location}
          </p>

          {/* Precision Telemetry Readout Grid */}
          <div className="mt-4 grid grid-cols-2 border-[1.5px] border-[#141413] bg-[#EAE7E1]/45">
            <div className="p-3 border-r-[1.5px] border-[#141413]">
              <div className="font-tech text-[10px] font-bold uppercase tracking-[0.06em] text-[#68645E]">
                DEADLINE / CLOCK
              </div>
              <div
                className={`font-tech text-[13px] font-bold mt-1 ${
                  immediate ? 'text-[#FF4D00]' : 'text-[#141413]'
                }`}
              >
                {formatShortDate(item.deadline)}
              </div>
              <div className="font-tech text-[10.5px] text-[#68645E] mt-0.5">
                {countdown.formatted}
              </div>
            </div>

            <div className="p-3">
              <div className="font-tech text-[10px] font-bold uppercase tracking-[0.06em] text-[#68645E]">
                TERMS / STIPEND
              </div>
              <div className="font-tech text-[13px] font-bold text-[#141413] mt-1 truncate">
                {item.compensationOrTerm || 'TBD'}
              </div>
              {item.contactPerson && (
                <div className="font-editorial italic text-[13px] text-[#68645E] mt-0.5 truncate">
                  {item.contactPerson}
                </div>
              )}
            </div>
          </div>

          {item.portalUrl && (
            <a
              href={item.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hardware-btn mt-3 inline-flex items-center gap-2 px-3.5 py-2 font-tech text-[11px] font-bold uppercase"
            >
              <span>OPEN PORTAL</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Mechanical Stage Switcher */}
        <div className="pt-5 border-t-[1.5px] border-[#141413]/20">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="font-tech text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413]">
              STAGE SWITCHER
            </span>
            <select
              aria-label="Full stage selector"
              value={item.status}
              onChange={(e) =>
                onChangeStatus(item.id, e.target.value as ApplicationStatus)
              }
              className="font-tech text-[10.5px] font-bold uppercase bg-[#EAE7E1] border border-[#141413] px-2 py-0.5 text-[#141413]"
            >
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            role="group"
            aria-label="Mechanical stage switcher"
          >
            {MECHANICAL_STAGES.map((stage) => {
              const isActive =
                item.status === stage.status ||
                (stage.code === '04' && item.status === 'Interview / Review');
              return (
                <button
                  key={stage.code}
                  type="button"
                  onClick={() => onChangeStatus(item.id, stage.status)}
                  aria-pressed={isActive}
                  className={`font-tech px-2 py-2.5 text-[10.5px] font-bold uppercase border-[1.5px] border-[#141413] transition-all text-left flex items-center justify-between gap-1 ${
                    isActive
                      ? 'bg-[#141413] text-[#F7F5F0] translate-x-[1px] translate-y-[1px] shadow-none'
                      : 'bg-[#F7F5F0] text-[#141413] shadow-[2px_2px_0px_#141413] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#141413]'
                  }`}
                >
                  <span className="truncate">{stage.label}</span>
                  <span
                    className={`w-2 h-2 border border-[#141413] shrink-0 ${
                      isActive ? 'bg-[#FF4D00]' : 'bg-[#EAE7E1]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Tactile Document Stamps */}
        <div className="pt-5 border-t-[1.5px] border-[#141413]/20">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="font-tech text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413]">
              DOCUMENT STAMPS
            </h3>
            <span
              className={`font-tech text-[11px] font-bold uppercase px-2 py-0.5 border border-[#141413] ${
                allDocsReady
                  ? 'bg-[#C8F135] text-[#141413]'
                  : 'bg-[#EAE7E1] text-[#141413]'
              }`}
            >
              {glyphs} [{readiness.ready}/{readiness.total}]
              {allDocsReady ? ' · 100% READY' : ''}
            </span>
          </div>

          <div
            className="grid gap-1 mb-3.5"
            style={{
              gridTemplateColumns: `repeat(${Math.max(
                1,
                item.documents.length
              )}, minmax(0, 1fr))`,
            }}
            aria-hidden="true"
          >
            {item.documents.map((doc) => (
              <span
                key={doc.id}
                className={`h-2.5 border-[1.5px] border-[#141413] transition-colors duration-200 ${
                  doc.status === 'Ready'
                    ? allDocsReady
                      ? 'bg-[#C8F135]'
                      : 'bg-[#141413]'
                    : doc.status === 'In Progress'
                    ? 'bg-[#EAE7E1]'
                    : 'bg-transparent'
                }`}
              />
            ))}
          </div>

          <ul className="space-y-2" aria-label="Application documents">
            {item.documents.map((doc) => {
              const isReady = doc.status === 'Ready';
              const isInProgress = doc.status === 'In Progress';
              const justStamped = stampedDocId === doc.id;

              return (
                <motion.li
                  key={doc.id}
                  layout
                  animate={
                    justStamped && isReady
                      ? { scale: [1, 1.03, 1] }
                      : { scale: 1 }
                  }
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  className={`flex items-center justify-between gap-2 border-[1.5px] border-[#141413] px-3 py-2.5 transition-colors ${
                    isReady
                      ? 'bg-[#C8F135]/20'
                      : isInProgress
                      ? 'bg-[#EAE7E1]/75'
                      : 'bg-[#F7F5F0]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleDocumentClick(doc.id)}
                    aria-label={`Toggle document ${doc.name}`}
                    title="Click to stamp Missing → In Progress → Ready"
                    className="flex items-center justify-between gap-3 text-left min-w-0 flex-1"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-editorial text-[15px] font-medium text-[#141413] truncate">
                        {doc.name}
                      </div>
                      {doc.versionLabel && (
                        <div className="font-tech text-[10px] text-[#68645E] uppercase mt-0.5">
                          {doc.versionLabel}
                        </div>
                      )}
                    </div>

                    {isReady ? (
                      <motion.span
                        initial={justStamped ? { scale: 1.25, rotate: -6 } : false}
                        animate={{ scale: 1, rotate: -2 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                        className="font-tech text-[9.5px] font-bold uppercase px-2 py-0.5 bg-[#C8F135] text-[#141413] border-[1.5px] border-[#141413] whitespace-nowrap shrink-0 shadow-[1.5px_1.5px_0px_#141413]"
                      >
                        APPROVED / LOCKED
                      </motion.span>
                    ) : isInProgress ? (
                      <span className="font-tech text-[9.5px] font-bold uppercase px-2 py-0.5 bg-[#EAE7E1] text-[#141413] border border-[#141413] whitespace-nowrap shrink-0">
                        IN PROGRESS
                      </span>
                    ) : (
                      <span className="font-tech text-[9.5px] font-bold uppercase px-2 py-0.5 bg-[#F7F5F0] text-[#FF4D00] border border-[#FF4D00] whitespace-nowrap shrink-0">
                        MISSING
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveDocument(item.id, doc.id)}
                    aria-label={`Remove ${doc.name}`}
                    className="p-1 text-[#68645E] hover:text-[#FF4D00] shrink-0"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </motion.li>
              );
            })}
          </ul>

          <form onSubmit={handleAddDoc} className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={newDocName}
              onChange={(e) => setNewDocName(e.target.value)}
              placeholder="Add required document…"
              aria-label="New document name"
              className="flex-1 min-w-0 px-3 py-2 font-editorial text-[14px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
            />
            <button
              type="submit"
              aria-label="Add document"
              className="hardware-btn px-3 py-2 font-tech text-[11px] font-bold uppercase shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Editorial Notes & Strategy */}
        <div className="pt-5 border-t-[1.5px] border-[#141413]/20">
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="dossier-notes-editor"
              className="font-tech text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413]"
            >
              EDITORIAL BRIEF &amp; NOTES
            </label>
            {notesDirty && (
              <button
                type="button"
                onClick={handleSaveNotes}
                className="font-tech text-[10.5px] font-bold uppercase px-2 py-0.5 bg-[#FF4D00] text-[#141413] border border-[#141413]"
              >
                SAVE BRIEF
              </button>
            )}
          </div>
          <textarea
            id="dossier-notes-editor"
            rows={3}
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            onBlur={handleSaveNotes}
            placeholder="Record housing portal waitlist rules, interview talking points, or supervisor contacts…"
            className="w-full px-3.5 py-2.5 font-editorial italic text-[15px] bg-[#EAE7E1]/50 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E] leading-relaxed resize-none"
          />
        </div>

        {/* Status Log */}
        <div className="pt-5 border-t-[1.5px] border-[#141413]/20">
          <h3 className="font-tech text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413] mb-2.5">
            ACTIVITY LOG
          </h3>

          <form onSubmit={handleAddUpdate} className="mb-3.5 flex gap-2">
            <input
              type="text"
              value={newUpdateNote}
              onChange={(e) => setNewUpdateNote(e.target.value)}
              placeholder="Log an update, call, or submission ref…"
              aria-label="Log status update note"
              className="flex-1 min-w-0 px-3 py-2 font-editorial text-[14px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
            />
            <button
              type="submit"
              disabled={!newUpdateNote.trim()}
              className="hardware-btn px-3 py-2 font-tech text-[11px] font-bold uppercase disabled:opacity-40 shrink-0"
            >
              LOG
            </button>
          </form>

          <ol className="space-y-2.5 max-h-52 overflow-y-auto pr-1" aria-label="Status history">
            {item.updates.map((entry) => (
              <li
                key={entry.id}
                className="pb-2.5 border-b border-[#141413]/15 last:border-0"
              >
                <div className="flex items-center justify-between gap-2 font-tech text-[10.5px]">
                  <span className="font-bold uppercase text-[#141413]">
                    {entry.status}
                  </span>
                  <span className="text-[#68645E]">
                    {formatTimestamp(entry.date)}
                  </span>
                </div>
                <p className="font-editorial text-[14px] text-[#68645E] mt-1 leading-snug">
                  {entry.note}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </aside>
  );
};
