import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Plus, X } from 'lucide-react';
import {
  ApplicationItem,
  DocumentStatus,
  MasterDocument,
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
} from '../types/application';
import {
  findApplicationsUsingMasterDoc,
  formatShortDate,
} from '../utils/applicationLogic';
import { CATEGORY_STAMPS } from '../utils/categoryTheme';

interface DocumentVaultStageProps {
  masterDocs: MasterDocument[];
  applications: ApplicationItem[];
  onToggleMasterDoc: (docId: string) => void;
  onAddMasterDoc: (doc: Omit<MasterDocument, 'id' | 'lastUpdated'>) => void;
  onToggleAppDoc: (appId: string, docId: string) => void;
  onSelectApplication: (appId: string) => void;
}

export const DocumentVaultStage: React.FC<DocumentVaultStageProps> = ({
  masterDocs,
  applications,
  onToggleMasterDoc,
  onAddMasterDoc,
  onSelectApplication,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [scope, setScope] = useState<OpportunityCategory | 'All'>('All');
  const [versionLabel, setVersionLabel] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Document name is required.');
      return;
    }
    onAddMasterDoc({
      name: name.trim(),
      categoryScope: scope,
      versionLabel: versionLabel.trim() || 'v1.0',
      status: 'Ready',
      summary: summary.trim() || 'Ready to attach to applications.',
    });
    setName('');
    setVersionLabel('');
    setSummary('');
    setError('');
    setShowAddForm(false);
  };

  const renderStatusStamp = (status: DocumentStatus) => {
    if (status === 'Ready') {
      return (
        <span className="font-tech text-[10px] font-bold uppercase px-2 py-0.5 bg-[#C8F135] text-[#141413] border-[1.5px] border-[#141413] shadow-[1.5px_1.5px_0px_#141413]">
          READY / LOCKED
        </span>
      );
    }
    if (status === 'In Progress') {
      return (
        <span className="font-tech text-[10px] font-bold uppercase px-2 py-0.5 bg-[#EAE7E1] text-[#141413] border-[1.5px] border-[#141413]">
          UPDATING
        </span>
      );
    }
    return (
      <span className="font-tech text-[10px] font-bold uppercase px-2 py-0.5 bg-[#F7F5F0] text-[#FF4D00] border-[1.5px] border-[#FF4D00]">
        MISSING
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
      data-testid="document-vault-stage"
    >
      {/* Vault Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-[1.5px] border-[#141413]">
        <div>
          <div className="font-tech text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#68645E]">
            MASTER ARCHIVE // {masterDocs.length} FILES
          </div>
          <h2 className="font-syne text-[24px] font-extrabold text-[#141413] leading-tight mt-1">
            Document Vault
          </h2>
          <p className="font-editorial italic text-[15.5px] text-[#68645E] mt-0.5">
            Reusable certificates, housing proofs, and application packs linked across your deck.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="hardware-btn inline-flex items-center gap-1.5 px-3.5 py-2 font-tech text-[11px] font-bold uppercase whitespace-nowrap"
        >
          {showAddForm ? (
            <>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CLOSE</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ADD DOCUMENT</span>
            </>
          )}
        </button>
      </div>

      {/* Add Document Form Card */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="concrete-card p-5 grid grid-cols-1 sm:grid-cols-12 gap-4"
        >
          <div className="sm:col-span-4">
            <label htmlFor="mdoc-name" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1">
              Document Title *
            </label>
            <input
              id="mdoc-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Portfolio Casebook PDF"
              className="w-full px-3 py-2 font-editorial text-[14px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413]"
            />
            {error && <p className="font-tech text-[10.5px] text-[#FF4D00] mt-1">{error}</p>}
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="mdoc-scope" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1">
              Category Scope
            </label>
            <select
              id="mdoc-scope"
              value={scope}
              onChange={(e) =>
                setScope(e.target.value as OpportunityCategory | 'All')
              }
              className="w-full px-3 py-2 font-tech text-[12px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413]"
            >
              <option value="All">All Categories</option>
              {OPPORTUNITY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="mdoc-ver" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1">
              Version
            </label>
            <input
              id="mdoc-ver"
              type="text"
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              placeholder="v2.0"
              className="w-full px-3 py-2 font-tech text-[12px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413]"
            />
          </div>

          <div className="sm:col-span-3 flex items-end">
            <button
              type="submit"
              className="hardware-btn-orange w-full px-4 py-2 font-tech text-[11.5px] font-bold uppercase"
            >
              SAVE TO VAULT
            </button>
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="mdoc-summary" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1">
              Notes
            </label>
            <input
              id="mdoc-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Where and when to attach this file…"
              className="w-full px-3 py-2 font-editorial text-[14px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413]"
            />
          </div>
        </form>
      )}

      {/* Index File Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {masterDocs.map((doc) => {
          const usedInApps = findApplicationsUsingMasterDoc(
            doc.name,
            doc.categoryScope,
            applications
          );
          const stamp =
            doc.categoryScope === 'All'
              ? null
              : CATEGORY_STAMPS[doc.categoryScope];

          return (
            <article
              key={doc.id}
              className="concrete-card p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#141413]/15">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 border-[1.5px] border-[#141413] bg-[#EAE7E1] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-[#141413]" aria-hidden="true" />
                    </span>
                    <span className="font-tech text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#68645E] truncate">
                      {stamp ? stamp.stamp : 'UNIVERSAL'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMasterDoc(doc.id)}
                    aria-label={`Toggle vault document ${doc.name}`}
                    title="Click to cycle status (Ready / Updating / Missing)"
                    className="shrink-0 transition-transform active:translate-y-0.5"
                  >
                    {renderStatusStamp(doc.status)}
                  </button>
                </div>

                <h3 className="font-syne text-[18px] font-bold text-[#141413] mt-3.5 leading-snug">
                  {doc.name}
                </h3>
                <div className="font-tech text-[10.5px] text-[#68645E] uppercase mt-1">
                  {doc.versionLabel} · UPDATED {formatShortDate(doc.lastUpdated)}
                </div>
                <p className="font-editorial italic text-[14.5px] text-[#68645E] mt-2 leading-relaxed">
                  {doc.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-[#141413]/15">
                <div className="font-tech text-[10px] font-bold uppercase tracking-[0.06em] text-[#68645E] mb-2">
                  LINKED TO {usedInApps.length}{' '}
                  {usedInApps.length === 1 ? 'ENTRY' : 'ENTRIES'}
                </div>
                {usedInApps.length === 0 ? (
                  <span className="font-editorial italic text-[13.5px] text-[#68645E]">
                    Not attached yet
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {usedInApps.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => onSelectApplication(app.id)}
                        className="font-tech px-2 py-1 text-[10px] font-bold uppercase border border-[#141413] bg-[#EAE7E1] hover:bg-[#141413] hover:text-[#F7F5F0] text-[#141413] transition-colors truncate max-w-[200px]"
                        title={`Inspect ${app.title}`}
                      >
                        {app.organization}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </motion.div>
  );
};
