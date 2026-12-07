import { useCallback, useEffect, useState } from 'react';
import { createSeedApplications, createSeedMasterDocuments } from '../data/seedData';
import {
  ApplicationDocument,
  ApplicationFormValues,
  ApplicationItem,
  ApplicationStatus,
  DocumentStatus,
  MasterDocument,
} from '../types/application';
import {
  appendStatusNote,
  cycleDocumentStatus,
  reorderApplicationsList,
  updateDocumentInItem,
  updateItemStatus,
} from '../utils/applicationLogic';

const STORAGE_KEY = 'folio_applications_v1';
const DOCS_STORAGE_KEY = 'folio_master_docs_v1';

interface StoreSnapshot {
  applications: ApplicationItem[];
  masterDocs: MasterDocument[];
  label: string;
}

function loadInitialApplications(): ApplicationItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedApplications();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return createSeedApplications();
  } catch {
    return createSeedApplications();
  }
}

function loadInitialMasterDocs(): MasterDocument[] {
  try {
    const raw = window.localStorage.getItem(DOCS_STORAGE_KEY);
    if (!raw) return createSeedMasterDocuments();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return createSeedMasterDocuments();
  } catch {
    return createSeedMasterDocuments();
  }
}

export function useApplicationStore() {
  const [applications, setApplications] = useState<ApplicationItem[]>(loadInitialApplications);
  const [masterDocs, setMasterDocs] = useState<MasterDocument[]>(loadInitialMasterDocs);
  const [undoStack, setUndoStack] = useState<StoreSnapshot[]>([]);
  const [lastActionLabel, setLastActionLabel] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    } catch {
      // Ignore storage quota errors
    }
  }, [applications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(masterDocs));
    } catch {
      // Ignore storage quota errors
    }
  }, [masterDocs]);

  const commitChange = useCallback(
    (
      label: string,
      nextApps: ApplicationItem[],
      nextDocs: MasterDocument[] = masterDocs
    ) => {
      setUndoStack((prev) => [
        ...prev.slice(-19),
        { applications, masterDocs, label },
      ]);
      setApplications(nextApps);
      if (nextDocs !== masterDocs) {
        setMasterDocs(nextDocs);
      }
      setLastActionLabel(label);
    },
    [applications, masterDocs]
  );

  const undo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setApplications(last.applications);
      setMasterDocs(last.masterDocs);
      setLastActionLabel(`Undid: ${last.label}`);
      return prev.slice(0, -1);
    });
  }, []);

  const resetToDemo = useCallback(() => {
    const freshApps = createSeedApplications();
    const freshDocs = createSeedMasterDocuments();
    commitChange('Reset workspace to sample data', freshApps, freshDocs);
  }, [commitChange]);

  const createApplication = useCallback(
    (values: ApplicationFormValues): ApplicationItem => {
      const now = new Date().toISOString();
      const maxOrder = applications.reduce(
        (max, item) => Math.max(max, item.priorityOrder),
        0
      );
      const docs: ApplicationDocument[] = values.documentNames
        .map((n) => n.trim())
        .filter(Boolean)
        .map((name, idx) => ({
          id: `doc-${Date.now()}-${idx}`,
          name,
          status: 'Missing' as DocumentStatus,
        }));

      const newItem: ApplicationItem = {
        id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: values.title.trim(),
        organization: values.organization.trim(),
        category: values.category,
        status: values.status,
        location: values.location.trim(),
        deadline: values.isRolling ? null : values.deadline,
        isRolling: values.isRolling,
        compensationOrTerm: values.compensationOrTerm.trim() || 'Terms TBD',
        portalUrl: values.portalUrl.trim() || undefined,
        contactPerson: values.contactPerson.trim() || undefined,
        priorityOrder: maxOrder + 1,
        notes: values.notes.trim(),
        documents: docs,
        updates: [
          {
            id: `upd-${Date.now()}`,
            date: now,
            status: values.status,
            note: `Created ${values.category.toLowerCase()} application`,
          },
        ],
        updatedAt: now,
      };

      commitChange(`Added "${newItem.title}"`, [newItem, ...applications]);
      return newItem;
    },
    [applications, commitChange]
  );

  const editApplication = useCallback(
    (id: string, values: ApplicationFormValues) => {
      const now = new Date().toISOString();
      const nextApps = applications.map((item) => {
        if (item.id !== id) return item;

        // Preserve existing document statuses where names match
        const existingByName = new Map<string, ApplicationDocument>(
          item.documents.map((d) => [d.name.toLowerCase(), d])
        );
        const nextDocs: ApplicationDocument[] = values.documentNames
          .map((n) => n.trim())
          .filter(Boolean)
          .map((name, idx) => {
            const match = existingByName.get(name.toLowerCase());
            if (match) return match;
            return {
              id: `doc-${Date.now()}-${idx}`,
              name,
              status: 'Missing' as DocumentStatus,
            };
          });

        const statusChanged = item.status !== values.status;
        const updates = statusChanged
          ? [
              {
                id: `upd-${Date.now()}`,
                date: now,
                status: values.status,
                note: `Updated stage from ${item.status} to ${values.status}`,
              },
              ...item.updates,
            ]
          : item.updates;

        return {
          ...item,
          title: values.title.trim(),
          organization: values.organization.trim(),
          category: values.category,
          status: values.status,
          location: values.location.trim(),
          deadline: values.isRolling ? null : values.deadline,
          isRolling: values.isRolling,
          compensationOrTerm: values.compensationOrTerm.trim() || 'Terms TBD',
          portalUrl: values.portalUrl.trim() || undefined,
          contactPerson: values.contactPerson.trim() || undefined,
          notes: values.notes.trim(),
          documents: nextDocs,
          updates,
          updatedAt: now,
        };
      });

      commitChange(`Edited "${values.title.trim()}"`, nextApps);
    },
    [applications, commitChange]
  );

  const deleteApplication = useCallback(
    (id: string) => {
      const target = applications.find((a) => a.id === id);
      if (!target) return;
      const nextApps = applications.filter((a) => a.id !== id);
      commitChange(`Removed "${target.title}"`, nextApps);
    },
    [applications, commitChange]
  );

  const changeStatus = useCallback(
    (id: string, nextStatus: ApplicationStatus, note?: string) => {
      const target = applications.find((a) => a.id === id);
      if (!target) return;
      const nextApps = applications.map((a) =>
        a.id === id ? updateItemStatus(a, nextStatus, note) : a
      );
      commitChange(`Moved "${target.title}" to ${nextStatus}`, nextApps);
    },
    [applications, commitChange]
  );

  const addNoteToApplication = useCallback(
    (id: string, note: string) => {
      const target = applications.find((a) => a.id === id);
      if (!target || !note.trim()) return;
      const nextApps = applications.map((a) =>
        a.id === id ? appendStatusNote(a, note) : a
      );
      commitChange(`Logged update on "${target.title}"`, nextApps);
    },
    [applications, commitChange]
  );

  const toggleDocument = useCallback(
    (appId: string, docId: string, explicitStatus?: DocumentStatus) => {
      const target = applications.find((a) => a.id === appId);
      const doc = target?.documents.find((d) => d.id === docId);
      if (!target || !doc) return;
      const nextStatus = explicitStatus ?? cycleDocumentStatus(doc.status);
      const nextApps = applications.map((a) =>
        a.id === appId ? updateDocumentInItem(a, docId, nextStatus) : a
      );
      commitChange(`Marked "${doc.name}" as ${nextStatus}`, nextApps);
    },
    [applications, commitChange]
  );

  const addDocumentToApplication = useCallback(
    (appId: string, name: string, status: DocumentStatus = 'Missing') => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const nextApps = applications.map((a) => {
        if (a.id !== appId) return a;
        return {
          ...a,
          updatedAt: new Date().toISOString(),
          documents: [
            ...a.documents,
            {
              id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              name: trimmed,
              status,
            },
          ],
        };
      });
      commitChange(`Added document "${trimmed}"`, nextApps);
    },
    [applications, commitChange]
  );

  const removeDocumentFromApplication = useCallback(
    (appId: string, docId: string) => {
      const target = applications.find((a) => a.id === appId);
      const doc = target?.documents.find((d) => d.id === docId);
      if (!target || !doc) return;
      const nextApps = applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              updatedAt: new Date().toISOString(),
              documents: a.documents.filter((d) => d.id !== docId),
            }
          : a
      );
      commitChange(`Removed document "${doc.name}"`, nextApps);
    },
    [applications, commitChange]
  );

  const reorderApplications = useCallback(
    (draggedId: string, targetId: string) => {
      if (draggedId === targetId) return;
      const nextApps = reorderApplicationsList(applications, draggedId, targetId);
      commitChange('Reordered priority queue', nextApps);
    },
    [applications, commitChange]
  );

  const toggleMasterDocStatus = useCallback(
    (docId: string) => {
      const doc = masterDocs.find((d) => d.id === docId);
      if (!doc) return;
      const nextStatus = cycleDocumentStatus(doc.status);
      const today = new Date().toISOString().slice(0, 10);
      const nextDocs = masterDocs.map((d) =>
        d.id === docId
          ? { ...d, status: nextStatus, lastUpdated: today }
          : d
      );
      commitChange(`Updated vault item "${doc.name}"`, applications, nextDocs);
    },
    [applications, masterDocs, commitChange]
  );

  const addMasterDoc = useCallback(
    (doc: Omit<MasterDocument, 'id' | 'lastUpdated'>) => {
      const today = new Date().toISOString().slice(0, 10);
      const newDoc: MasterDocument = {
        ...doc,
        id: `mdoc-${Date.now()}`,
        lastUpdated: today,
      };
      commitChange(`Added "${newDoc.name}" to vault`, applications, [newDoc, ...masterDocs]);
    },
    [applications, masterDocs, commitChange]
  );

  return {
    applications,
    masterDocs,
    canUndo: undoStack.length > 0,
    undoCount: undoStack.length,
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
    reorderApplications,
    toggleMasterDocStatus,
    addMasterDoc,
  };
}
