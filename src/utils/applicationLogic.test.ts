import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendStatusNote,
  buildMechanicalProgressGlyphs,
  computePortfolioMetrics,
  cycleDocumentStatus,
  filterApplications,
  findApplicationsUsingMasterDoc,
  formatCompactCountdown,
  formatRelativeDeadline,
  getCountdownParts,
  getDaysUntilDeadline,
  getDeadlineUrgency,
  getDocumentReadiness,
  getNextStatus,
  isImmediateDeadline,
  reorderApplicationsList,
  sortApplications,
  updateDocumentInItem,
  updateItemStatus,
  validateApplicationInput,
} from './applicationLogic';
import { ApplicationItem } from '../types/application';

const REF_DATE = new Date(2026, 11, 7, 12, 0, 0); // Dec 7, 2026

function makeSample(overrides: Partial<ApplicationItem> = {}): ApplicationItem {
  return {
    id: 'app-1',
    title: 'Working Student Frontend Lab',
    organization: 'Fraunhofer IAO',
    category: 'Working Student',
    status: 'Drafting',
    location: 'Stuttgart',
    deadline: '2026-12-12',
    isRolling: false,
    compensationOrTerm: '€18.50/hr · 16h/wk',
    priorityOrder: 1,
    notes: 'Prepare portfolio samples',
    documents: [
      { id: 'd1', name: 'CV', status: 'Ready' },
      { id: 'd2', name: 'Transcript', status: 'In Progress' },
      { id: 'd3', name: 'Enrollment', status: 'Missing' },
    ],
    updates: [
      {
        id: 'u1',
        date: '2026-12-01T10:00:00Z',
        status: 'Drafting',
        note: 'Started draft',
      },
    ],
    updatedAt: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}

test('deadline calculations and urgency levels work accurately', () => {
  assert.equal(getDaysUntilDeadline('2026-12-07', REF_DATE), 0);
  assert.equal(getDaysUntilDeadline('2026-12-10', REF_DATE), 3);
  assert.equal(getDaysUntilDeadline('2026-12-05', REF_DATE), -2);
  assert.equal(getDaysUntilDeadline(null, REF_DATE), null);

  assert.equal(getDeadlineUrgency(makeSample({ deadline: '2026-12-05' }), REF_DATE), 'overdue');
  assert.equal(getDeadlineUrgency(makeSample({ deadline: '2026-12-10' }), REF_DATE), 'critical');
  assert.equal(getDeadlineUrgency(makeSample({ deadline: '2026-12-20' }), REF_DATE), 'upcoming');
  assert.equal(getDeadlineUrgency(makeSample({ deadline: '2027-01-15' }), REF_DATE), 'scheduled');
  assert.equal(getDeadlineUrgency(makeSample({ isRolling: true, deadline: null }), REF_DATE), 'rolling');
  assert.equal(getDeadlineUrgency(makeSample({ status: 'Offer / Accepted' }), REF_DATE), 'completed');

  assert.equal(formatRelativeDeadline(makeSample({ deadline: '2026-12-07' }), REF_DATE), 'Due today');
  assert.equal(formatRelativeDeadline(makeSample({ deadline: '2026-12-08' }), REF_DATE), 'Due tomorrow');
  assert.equal(formatRelativeDeadline(makeSample({ deadline: '2026-12-05' }), REF_DATE), '2d overdue');

  const countdown = getCountdownParts(makeSample({ deadline: '2026-12-10' }), REF_DATE);
  assert.equal(countdown.days, 3);
  assert.equal(countdown.hours, 11);
  assert.equal(countdown.formatted, '03D : 11H');
  assert.equal(
    getCountdownParts(makeSample({ isRolling: true, deadline: null }), REF_DATE).formatted,
    'ROLLING'
  );

  assert.equal(isImmediateDeadline(makeSample({ deadline: '2026-12-10' }), REF_DATE), true);
  assert.equal(isImmediateDeadline(makeSample({ deadline: '2026-12-11' }), REF_DATE), false);
  assert.equal(isImmediateDeadline(makeSample({ deadline: '2026-12-05' }), REF_DATE), true);
  assert.equal(isImmediateDeadline(makeSample({ isRolling: true, deadline: null }), REF_DATE), false);
  assert.equal(isImmediateDeadline(makeSample({ deadline: '2026-12-08', status: 'Offer / Accepted' }), REF_DATE), false);
});

test('document readiness counts ready, in progress, and missing documents', () => {
  const sample = makeSample();
  const readiness = getDocumentReadiness(sample.documents);
  assert.deepEqual(readiness, {
    ready: 1,
    inProgress: 1,
    missing: 1,
    total: 3,
    percentage: 33,
  });

  assert.equal(cycleDocumentStatus('Missing'), 'In Progress');
  assert.equal(cycleDocumentStatus('In Progress'), 'Ready');
  assert.equal(cycleDocumentStatus('Ready'), 'Missing');

  const updated = updateDocumentInItem(sample, 'd3', 'Ready', '2026-12-07T12:00:00Z');
  assert.equal(getDocumentReadiness(updated.documents).ready, 2);
});

test('filtering and sorting handle categories, queries, and deadlines', () => {
  const items: ApplicationItem[] = [
    makeSample({ id: 'a', category: 'Working Student', deadline: '2026-12-20', priorityOrder: 2 }),
    makeSample({
      id: 'b',
      title: 'Studentenwerk Dorm Room',
      organization: 'Studierendenwerk München',
      category: 'Student Dormitory',
      deadline: '2026-12-09',
      priorityOrder: 1,
    }),
    makeSample({
      id: 'c',
      title: 'STEM Youth Mentor',
      organization: 'CodeLab Berlin',
      category: 'Volunteer',
      status: 'Offer / Accepted',
      deadline: '2026-12-08',
      priorityOrder: 3,
    }),
  ];

  const dormOnly = filterApplications(
    items,
    { search: '', category: 'Student Dormitory', status: 'All', urgency: 'all' },
    REF_DATE
  );
  assert.equal(dormOnly.length, 1);
  assert.equal(dormOnly[0].id, 'b');

  const searchResult = filterApplications(
    items,
    { search: 'münchen', category: 'All', status: 'All', urgency: 'all' },
    REF_DATE
  );
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'b');

  const byDeadline = sortApplications(items, 'deadline', REF_DATE);
  // 'b' is due Dec 9 (active), 'a' is due Dec 20 (active), 'c' is accepted (completed -> sorted after active)
  assert.deepEqual(
    byDeadline.map((i) => i.id),
    ['b', 'a', 'c']
  );
});

test('status progression, note logging, and drag reordering mutate immutably', () => {
  const sample = makeSample({ status: 'Drafting' });
  assert.equal(getNextStatus('Drafting'), 'Ready to Submit');
  assert.equal(getNextStatus('Offer / Accepted'), null);

  const progressed = updateItemStatus(sample, 'Submitted', 'Sent PDF bundle via portal', '2026-12-07T11:00:00Z');
  assert.equal(progressed.status, 'Submitted');
  assert.equal(progressed.updates.length, 2);
  assert.equal(progressed.updates[0].note, 'Sent PDF bundle via portal');
  assert.equal(sample.status, 'Drafting'); // original remains untouched

  const noted = appendStatusNote(progressed, 'Received automated confirmation email', '2026-12-07T11:05:00Z');
  assert.equal(noted.updates.length, 3);
  assert.equal(noted.updates[0].note, 'Received automated confirmation email');

  const list = [
    makeSample({ id: 'one', priorityOrder: 1 }),
    makeSample({ id: 'two', priorityOrder: 2 }),
    makeSample({ id: 'three', priorityOrder: 3 }),
  ];
  const reordered = reorderApplicationsList(list, 'three', 'one');
  assert.deepEqual(
    reordered.map((i) => [i.id, i.priorityOrder]),
    [
      ['three', 1],
      ['one', 2],
      ['two', 3],
    ]
  );
});

test('portfolio metrics and form validation catch required fields', () => {
  const items = [
    makeSample({ id: '1', category: 'Job', deadline: '2026-12-10', status: 'Ready to Submit' }),
    makeSample({ id: '2', category: 'Intern', deadline: '2026-12-29', status: 'Submitted' }),
    makeSample({ id: '3', category: 'Volunteer', deadline: null, isRolling: true, status: 'Archived' }),
  ];

  const metrics = computePortfolioMetrics(items, REF_DATE);
  assert.equal(metrics.totalCount, 3);
  assert.equal(metrics.activeCount, 2);
  assert.equal(metrics.dueWithin7DaysCount, 1);
  assert.equal(metrics.nextCriticalItem?.id, '1');
  assert.equal(metrics.categoryCounts.Job, 1);

  const invalid = validateApplicationInput({
    title: '',
    organization: '',
    category: 'Job',
    status: 'Drafting',
    location: '',
    deadline: '',
    isRolling: false,
    compensationOrTerm: '',
    portalUrl: '',
    contactPerson: '',
    notes: '',
    documentNames: [],
  });
  assert.ok(invalid.title);
  assert.ok(invalid.organization);
  assert.ok(invalid.location);
  assert.ok(invalid.deadline);

  const valid = validateApplicationInput({
    title: 'Backend Intern',
    organization: 'Linear Studio',
    category: 'Intern',
    status: 'Drafting',
    location: 'Remote',
    deadline: '',
    isRolling: true,
    compensationOrTerm: '€1,600/mo',
    portalUrl: '',
    contactPerson: '',
    notes: '',
    documentNames: ['CV'],
  });
  assert.deepEqual(valid, {});
});

test('findApplicationsUsingMasterDoc matches linked applications accurately', () => {
  const apps = [
    makeSample({
      id: 'a1',
      category: 'Working Student',
      documents: [{ id: 'd1', name: 'Curriculum Vitae (CV)', status: 'Ready' }],
    }),
    makeSample({
      id: 'a2',
      category: 'Student Dormitory',
      documents: [{ id: 'd2', name: 'Passport / ID Copy', status: 'Ready' }],
    }),
  ];
  const cvMatches = findApplicationsUsingMasterDoc('Curriculum Vitae (CV)', 'All', apps);
  assert.deepEqual(
    cvMatches.map((a) => a.id),
    ['a1']
  );
  const dormMatches = findApplicationsUsingMasterDoc('SCHUFA Pack', 'Student Dormitory', apps);
  assert.deepEqual(
    dormMatches.map((a) => a.id),
    ['a2']
  );
});

test('compact Swiss countdown and mechanical progress glyphs format accurately', () => {
  assert.equal(formatCompactCountdown(makeSample({ deadline: '2026-12-10' }), REF_DATE), '03D LEFT');
  assert.equal(formatCompactCountdown(makeSample({ deadline: '2026-12-07' }), REF_DATE), '00D TODAY');
  assert.equal(formatCompactCountdown(makeSample({ deadline: '2026-12-05' }), REF_DATE), '-02D LATE');
  assert.equal(formatCompactCountdown(makeSample({ isRolling: true, deadline: null }), REF_DATE), 'ROLLING');
  assert.equal(formatCompactCountdown(makeSample({ status: 'Offer / Accepted' }), REF_DATE), 'LOCKED');

  assert.equal(buildMechanicalProgressGlyphs(3, 4), '■■■□');
  assert.equal(buildMechanicalProgressGlyphs(4, 4), '■■■■');
  assert.equal(buildMechanicalProgressGlyphs(0, 3), '□□□');
});

