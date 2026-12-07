import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  ApplicationFormValues,
  ApplicationItem,
  ApplicationStatus,
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
} from '../types/application';
import {
  getSuggestedDocumentsForCategory,
  validateApplicationInput,
  ValidationErrors,
} from '../utils/applicationLogic';

interface ApplicationModalProps {
  open: boolean;
  editingItem: ApplicationItem | null;
  onClose: () => void;
  onSave: (values: ApplicationFormValues, existingId?: string) => void;
}

function buildInitialValues(item: ApplicationItem | null): ApplicationFormValues {
  if (item) {
    return {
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
      notes: item.notes,
      documentNames: item.documents.map((d) => d.name),
    };
  }
  const defaultCat: OpportunityCategory = 'Working Student';
  return {
    title: '',
    organization: '',
    category: defaultCat,
    status: 'Drafting',
    location: '',
    deadline: '',
    isRolling: false,
    compensationOrTerm: '',
    portalUrl: '',
    contactPerson: '',
    notes: '',
    documentNames: getSuggestedDocumentsForCategory(defaultCat),
  };
}

export const ApplicationModal: React.FC<ApplicationModalProps> = ({
  open,
  editingItem,
  onClose,
  onSave,
}) => {
  const [values, setValues] = useState<ApplicationFormValues>(() =>
    buildInitialValues(editingItem)
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [customDocInput, setCustomDocInput] = useState('');

  useEffect(() => {
    if (open) {
      setValues(buildInitialValues(editingItem));
      setErrors({});
      setCustomDocInput('');
    }
  }, [open, editingItem]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCategoryChange = (category: OpportunityCategory) => {
    setValues((prev) => ({
      ...prev,
      category,
      documentNames: editingItem
        ? prev.documentNames
        : getSuggestedDocumentsForCategory(category),
    }));
  };

  const handleAddDocChip = () => {
    const trimmed = customDocInput.trim();
    if (!trimmed) return;
    if (!values.documentNames.includes(trimmed)) {
      setValues((prev) => ({
        ...prev,
        documentNames: [...prev.documentNames, trimmed],
      }));
    }
    setCustomDocInput('');
  };

  const handleRemoveDocName = (name: string) => {
    setValues((prev) => ({
      ...prev,
      documentNames: prev.documentNames.filter((n) => n !== name),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateApplicationInput(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSave(values, editingItem?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
    >
      <div className="bg-[#F7F5F0] border-[1.5px] border-[#141413] shadow-[6px_6px_0px_#141413] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-[#141413]">
        {/* Header */}
        <div className="px-6 py-4 border-b-[1.5px] border-[#141413] bg-[#EAE7E1] flex items-center justify-between">
          <div>
            <div className="font-tech text-[10px] font-bold uppercase tracking-[0.08em] text-[#68645E]">
              {editingItem ? 'DOSSIER // UPDATE' : 'DOSSIER // NEW ENTRY'}
            </div>
            <h2
              id="app-modal-title"
              className="font-syne text-[20px] font-extrabold text-[#141413]"
            >
              {editingItem ? 'Edit Entry' : 'New Entry'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="hardware-btn p-1.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="field-title" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Opportunity / Role Title *
              </label>
              <input
                id="field-title"
                type="text"
                value={values.title}
                onChange={(e) => {
                  setValues((v) => ({ ...v, title: e.target.value }));
                  if (errors.title) setErrors((err) => ({ ...err, title: undefined }));
                }}
                placeholder="e.g. Working Student UI Systems or Single Dorm Studio"
                className="w-full px-3.5 py-2 font-editorial text-[14.5px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
              />
              {errors.title && (
                <p className="font-tech text-[11px] text-[#FF4D00] mt-1">{errors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-org" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Organization / Housing Office *
              </label>
              <input
                id="field-org"
                type="text"
                value={values.organization}
                onChange={(e) => {
                  setValues((v) => ({ ...v, organization: e.target.value }));
                  if (errors.organization)
                    setErrors((err) => ({ ...err, organization: undefined }));
                }}
                placeholder="e.g. Fraunhofer IAO or Studierendenwerk"
                className="w-full px-3.5 py-2 font-editorial text-[14.5px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
              />
              {errors.organization && (
                <p className="font-tech text-[11px] text-[#FF4D00] mt-1">
                  {errors.organization}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="field-location" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Location / Format *
              </label>
              <input
                id="field-location"
                type="text"
                value={values.location}
                onChange={(e) => {
                  setValues((v) => ({ ...v, location: e.target.value }));
                  if (errors.location)
                    setErrors((err) => ({ ...err, location: undefined }));
                }}
                placeholder="e.g. Munich · Hybrid"
                className="w-full px-3.5 py-2 font-editorial text-[14.5px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
              />
              {errors.location && (
                <p className="font-tech text-[11px] text-[#FF4D00] mt-1">{errors.location}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-category" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Category
              </label>
              <select
                id="field-category"
                value={values.category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as OpportunityCategory)
                }
                className="w-full px-3.5 py-2 font-tech text-[12px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413]"
              >
                {OPPORTUNITY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="field-status" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Current Stage
              </label>
              <select
                id="field-status"
                value={values.status}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    status: e.target.value as ApplicationStatus,
                  }))
                }
                className="w-full px-3.5 py-2 font-tech text-[12px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413]"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="field-deadline" className="font-tech text-[10.5px] font-bold uppercase text-[#141413]">
                  Deadline Date
                </label>
                <label className="inline-flex items-center gap-1.5 font-tech text-[10.5px] text-[#68645E] cursor-pointer uppercase">
                  <input
                    type="checkbox"
                    checked={values.isRolling}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setValues((v) => ({ ...v, isRolling: checked }));
                      if (checked && errors.deadline) {
                        setErrors((err) => ({ ...err, deadline: undefined }));
                      }
                    }}
                    className="accent-[#FF4D00]"
                  />
                  <span>Rolling</span>
                </label>
              </div>
              <input
                id="field-deadline"
                type="date"
                disabled={values.isRolling}
                value={values.deadline}
                onChange={(e) => {
                  setValues((v) => ({ ...v, deadline: e.target.value }));
                  if (errors.deadline)
                    setErrors((err) => ({ ...err, deadline: undefined }));
                }}
                className="w-full px-3.5 py-2 font-tech text-[12px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] disabled:opacity-40"
              />
              {errors.deadline && (
                <p className="font-tech text-[11px] text-[#FF4D00] mt-1">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-terms" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Compensation / Rent / Hours
              </label>
              <input
                id="field-terms"
                type="text"
                value={values.compensationOrTerm}
                onChange={(e) =>
                  setValues((v) => ({ ...v, compensationOrTerm: e.target.value }))
                }
                placeholder="e.g. €18/hr · 16h/wk or €360/mo warm"
                className="w-full px-3.5 py-2 font-editorial text-[14.5px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
              />
            </div>

            <div>
              <label htmlFor="field-portal" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Portal URL
              </label>
              <input
                id="field-portal"
                type="url"
                value={values.portalUrl}
                onChange={(e) =>
                  setValues((v) => ({ ...v, portalUrl: e.target.value }))
                }
                placeholder="https://..."
                className="w-full px-3.5 py-2 font-tech text-[12px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
              />
            </div>

            <div>
              <label htmlFor="field-contact" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Contact Person
              </label>
              <input
                id="field-contact"
                type="text"
                value={values.contactPerson}
                onChange={(e) =>
                  setValues((v) => ({ ...v, contactPerson: e.target.value }))
                }
                placeholder="Recruiter or housing coordinator"
                className="w-full px-3.5 py-2 font-editorial text-[14.5px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="field-notes" className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-1.5">
                Editorial Brief &amp; Notes
              </label>
              <textarea
                id="field-notes"
                rows={2}
                value={values.notes}
                onChange={(e) =>
                  setValues((v) => ({ ...v, notes: e.target.value }))
                }
                placeholder="Key requirements, interview prep, or waitlist details…"
                className="w-full px-3.5 py-2 font-editorial italic text-[14.5px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E] resize-none"
              />
            </div>

            {/* Required Documents Checklist Builder */}
            <div className="sm:col-span-2 pt-3 border-t-[1.5px] border-[#141413]/20">
              <span className="block font-tech text-[10.5px] font-bold uppercase text-[#141413] mb-2">
                Required Documents
              </span>
              <div className="space-y-1.5 mb-2.5">
                {values.documentNames.map((docName) => (
                  <div
                    key={docName}
                    className="flex items-center justify-between px-3 py-1.5 bg-[#EAE7E1]/60 border border-[#141413] font-editorial text-[14px] text-[#141413]"
                  >
                    <span>{docName}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDocName(docName)}
                      aria-label={`Remove ${docName}`}
                      className="text-[#68645E] hover:text-[#FF4D00]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customDocInput}
                  onChange={(e) => setCustomDocInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDocChip();
                    }
                  }}
                  placeholder="Add another required document…"
                  aria-label="Add document to checklist"
                  className="flex-1 px-3.5 py-1.5 font-editorial text-[14px] bg-[#EAE7E1]/60 border-[1.5px] border-[#141413] text-[#141413] placeholder:text-[#68645E]"
                />
                <button
                  type="button"
                  onClick={handleAddDocChip}
                  className="hardware-btn px-3.5 py-1.5 font-tech text-[11px] font-bold uppercase"
                >
                  ADD FILE
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t-[1.5px] border-[#141413]/20 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="hardware-btn px-4 py-2 font-tech text-[11.5px] font-bold uppercase"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="hardware-btn-orange px-5 py-2 font-tech text-[11.5px] font-bold uppercase"
            >
              {editingItem ? 'SAVE CHANGES' : 'CREATE ENTRY'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
