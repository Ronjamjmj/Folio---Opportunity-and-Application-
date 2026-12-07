import React, { useState } from 'react';
import { Plus, RotateCcw, Search, Undo2 } from 'lucide-react';
import { ViewMode } from '../types/application';

interface TopToolbarProps {
  view: ViewMode;
  onChangeView: (view: ViewMode) => void;
  onOpenCommandPalette: () => void;
  onOpenNewModal: () => void;
  canUndo: boolean;
  undoCount: number;
  onUndo: () => void;
  onResetDemo: () => void;
}

const SEGMENT_VIEWS: { id: ViewMode; label: string }[] = [
  { id: 'board', label: '[ DECK ]' },
  { id: 'deadlines', label: '[ TIMELINE ]' },
  { id: 'vault', label: '[ VAULT ]' },
];

export const TopToolbar: React.FC<TopToolbarProps> = ({
  view,
  onChangeView,
  onOpenCommandPalette,
  onOpenNewModal,
  canUndo,
  undoCount,
  onUndo,
  onResetDemo,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#EAE7E1]/95 backdrop-blur-sm border-b-[1.5px] border-[#141413]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-7 min-h-[56px] py-1.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Brand Mark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className="w-2.5 h-2.5 bg-[#FF4D00] border border-[#141413] inline-block shrink-0"
            aria-hidden="true"
          />
          <span className="font-syne text-[17px] sm:text-[19px] font-extrabold text-[#141413] tracking-[-0.03em] whitespace-nowrap">
            FOLIO // DESK
          </span>
        </div>

        {/* Center: Tactile Segmented Switch */}
        <nav
          aria-label="Workspace views"
          className="order-3 md:order-2 w-full md:w-auto flex justify-center"
        >
          <div className="inline-flex items-center border-[1.5px] border-[#141413] bg-[#F7F5F0] shadow-[2px_2px_0px_#141413]">
            {SEGMENT_VIEWS.map((tab, idx) => {
              const isActive = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeView(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-tech px-3 sm:px-4 py-1.5 text-[11px] sm:text-[11.5px] font-bold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 ${
                    idx > 0 ? 'border-l-[1.5px] border-[#141413]' : ''
                  } ${
                    isActive
                      ? 'bg-[#141413] text-[#F7F5F0]'
                      : 'bg-[#F7F5F0] text-[#68645E] hover:text-[#141413] hover:bg-[#EAE7E1]/60'
                  }`}
                >
                  {isActive && (
                    <span
                      className="inline-block w-1.5 h-1.5 bg-[#FF4D00] mr-1.5 align-middle"
                      aria-hidden="true"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right: Utility Switches + Safety Orange Primary CTA */}
        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              aria-label="Undo last change"
              className="hardware-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-tech text-[11px] font-bold uppercase whitespace-nowrap"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">UNDO</span>
              {undoCount > 0 && (
                <span className="text-[#68645E]">[{undoCount}]</span>
              )}
            </button>
          )}

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 border-[1.5px] border-[#141413] bg-[#F7F5F0] font-tech text-[11px]">
              <span className="text-[#68645E] uppercase">RESET?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                }}
                className="px-1.5 py-0.5 font-bold bg-[#141413] text-[#F7F5F0] uppercase"
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-1 py-0.5 text-[#68645E] hover:text-[#141413] uppercase"
              >
                NO
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              aria-label="Reset sample data"
              title="Reset sample data"
              className="hidden sm:inline-flex hardware-btn items-center justify-center p-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open search and commands"
            className="hardware-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-tech text-[11px] font-bold uppercase whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>⌘K</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewModal}
            className="hardware-btn-orange inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 font-tech text-[11.5px] font-bold uppercase tracking-[0.04em] whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>NEW ENTRY</span>
          </button>
        </div>
      </div>
    </header>
  );
};
