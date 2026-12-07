import { ApplicationItem, MasterDocument } from '../types/application';

function offsetDaysISO(daysOffset: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function offsetHoursTimestamp(hoursAgo: number): string {
  const d = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
  return d.toISOString();
}

export function createSeedApplications(): ApplicationItem[] {
  return [
    {
      id: 'app-dorm-olympiadorf',
      title: 'Single Apartment — Olympisches Dorf',
      organization: 'Studierendenwerk München',
      category: 'Student Dormitory',
      status: 'Ready to Submit',
      location: 'Munich · Oberwiesenfeld',
      deadline: offsetDaysISO(3),
      isRolling: false,
      compensationOrTerm: '€385/mo warm · 6-sem max',
      portalUrl: 'https://www.studierendenwerk-muenchen-oberbayern.de',
      contactPerson: 'Housing Allocation Desk (Room B12)',
      priorityOrder: 1,
      notes:
        'Must re-confirm winter/summer semester housing waitlist priority and attach updated enrollment confirmation before cutoff.',
      documents: [
        {
          id: 'doc-101',
          name: 'University Admission / Enrollment Certificate',
          status: 'Ready',
          versionLabel: 'WS 2026/27 PDF',
        },
        {
          id: 'doc-102',
          name: 'Passport / ID Copy',
          status: 'Ready',
          versionLabel: 'Verified scan',
        },
        {
          id: 'doc-103',
          name: 'Income / Financial Support Proof',
          status: 'In Progress',
          versionLabel: 'Waiting bank stamp',
        },
        {
          id: 'doc-104',
          name: 'Short Personal Statement',
          status: 'Ready',
          versionLabel: 'v2 · 250 words',
        },
      ],
      updates: [
        {
          id: 'upd-101',
          date: offsetHoursTimestamp(5),
          status: 'Ready to Submit',
          note: 'Uploaded passport scan and personal statement; waiting on bank statement PDF.',
        },
        {
          id: 'upd-102',
          date: offsetHoursTimestamp(74),
          status: 'Drafting',
          note: 'Opened online housing queue profile and selected Olympiadorf + Studentenstadt.',
        },
      ],
      updatedAt: offsetHoursTimestamp(5),
    },
    {
      id: 'app-ws-fraunhofer',
      title: 'Working Student — Human-Centered Interfaces',
      organization: 'Fraunhofer IAO Research Lab',
      category: 'Working Student',
      status: 'Interview / Review',
      location: 'Stuttgart · Hybrid',
      deadline: offsetDaysISO(6),
      isRolling: false,
      compensationOrTerm: '€18.50/hr · 16h/wk',
      portalUrl: 'https://jobs.fraunhofer.de',
      contactPerson: 'Dr. Hannah Lindner',
      priorityOrder: 2,
      notes:
        'First technical conversation scheduled for Thursday. Prepare 8-minute walkthrough of interactive telemetry dashboard project.',
      documents: [
        {
          id: 'doc-201',
          name: 'Curriculum Vitae (CV)',
          status: 'Ready',
          versionLabel: 'v4.2 EN',
        },
        {
          id: 'doc-202',
          name: 'Tailored Cover Letter',
          status: 'Ready',
          versionLabel: 'Fraunhofer_HCI.pdf',
        },
        {
          id: 'doc-203',
          name: 'Current Transcript of Records',
          status: 'Ready',
          versionLabel: '1.6 GPA · 135 ECTS',
        },
        {
          id: 'doc-204',
          name: 'Enrollment Certificate (Immatrikulation)',
          status: 'Ready',
          versionLabel: 'Valid until Mar 2027',
        },
      ],
      updates: [
        {
          id: 'upd-201',
          date: offsetHoursTimestamp(14),
          status: 'Interview / Review',
          note: 'Received calendar invite from Dr. Lindner for a 45-min portfolio & React architecture review.',
        },
        {
          id: 'upd-202',
          date: offsetHoursTimestamp(110),
          status: 'Submitted',
          note: 'Submitted full PDF bundle and live prototype link via Fraunhofer portal.',
        },
      ],
      updatedAt: offsetHoursTimestamp(14),
    },
    {
      id: 'app-intern-zeiss',
      title: 'Software Engineering Intern — Optical Metrology',
      organization: 'Carl Zeiss Industrielle Messtechnik',
      category: 'Intern',
      status: 'Drafting',
      location: 'Oberkochen · On-site',
      deadline: offsetDaysISO(11),
      isRolling: false,
      compensationOrTerm: '€1,750/mo · 6 months',
      portalUrl: 'https://www.zeiss.com/career',
      contactPerson: 'Recruiting Team Campus South',
      priorityOrder: 3,
      notes:
        'Highlight C++ / TypeScript visualization experience and university lab seminar on precision sensor calibration.',
      documents: [
        {
          id: 'doc-301',
          name: 'Curriculum Vitae (CV)',
          status: 'Ready',
          versionLabel: 'v4.2 EN',
        },
        {
          id: 'doc-302',
          name: 'Cover Letter',
          status: 'In Progress',
          versionLabel: 'Draft 1',
        },
        {
          id: 'doc-303',
          name: 'Transcript of Records',
          status: 'Ready',
          versionLabel: 'Official PDF',
        },
        {
          id: 'doc-304',
          name: 'Mandatory Internship Confirmation (Prüfungsamt)',
          status: 'Missing',
          versionLabel: 'Request from faculty',
        },
      ],
      updates: [
        {
          id: 'upd-301',
          date: offsetHoursTimestamp(26),
          status: 'Drafting',
          note: 'Emailed faculty office for official Pflichtpraktikum confirmation letter.',
        },
      ],
      updatedAt: offsetHoursTimestamp(26),
    },
    {
      id: 'app-job-tactile',
      title: 'Junior Frontend Engineer — Editorial Systems',
      organization: 'Krono Press & Digital',
      category: 'Job',
      status: 'Submitted',
      location: 'Berlin · Hybrid',
      deadline: offsetDaysISO(18),
      isRolling: false,
      compensationOrTerm: '€54,000/yr · Full-time',
      portalUrl: 'https://kronopress.de/careers',
      contactPerson: 'Marek Kowalski',
      priorityOrder: 4,
      notes:
        'Submitted before early review cutoff. Follow up if no screening call by next Wednesday.',
      documents: [
        {
          id: 'doc-401',
          name: 'Curriculum Vitae (CV)',
          status: 'Ready',
          versionLabel: 'v4.2 EN',
        },
        {
          id: 'doc-402',
          name: 'Cover Letter',
          status: 'Ready',
          versionLabel: 'Krono_Editorial.pdf',
        },
        {
          id: 'doc-403',
          name: 'Work Samples / Portfolio',
          status: 'Ready',
          versionLabel: '3 case studies',
        },
        {
          id: 'doc-404',
          name: 'Reference Letters',
          status: 'Ready',
          versionLabel: '2 references',
        },
      ],
      updates: [
        {
          id: 'upd-401',
          date: offsetHoursTimestamp(48),
          status: 'Submitted',
          note: 'Application confirmed (#KP-2026-841). All 4 documents attached.',
        },
      ],
      updatedAt: offsetHoursTimestamp(48),
    },
    {
      id: 'app-volunteer-repair',
      title: 'Community Tech & Repair Workshop Lead',
      organization: 'Stadtteilwerkstatt Neukölln',
      category: 'Volunteer',
      status: 'Offer / Accepted',
      location: 'Berlin · Neukölln',
      deadline: null,
      isRolling: true,
      compensationOrTerm: '4h/biweekly · Volunteer Cert',
      portalUrl: 'https://werkstatt-neukoelln.org',
      contactPerson: 'Svenja Hartmann',
      priorityOrder: 5,
      notes:
        'Confirmed Saturday morning slots helping students repair laptops and set up open-source tools.',
      documents: [
        {
          id: 'doc-501',
          name: 'Motivation Note',
          status: 'Ready',
          versionLabel: 'Approved',
        },
        {
          id: 'doc-502',
          name: 'Availability Schedule',
          status: 'Ready',
          versionLabel: 'Biweekly Sat',
        },
      ],
      updates: [
        {
          id: 'upd-501',
          date: offsetHoursTimestamp(96),
          status: 'Offer / Accepted',
          note: 'Onboarding orientation completed; assigned to laptop diagnostics bench.',
        },
      ],
      updatedAt: offsetHoursTimestamp(96),
    },
    {
      id: 'app-dorm-wg',
      title: 'Shared Student Residence — Collegium Academicum',
      organization: 'Collegium Academicum Heidelberg',
      category: 'Student Dormitory',
      status: 'Drafting',
      location: 'Heidelberg · Rohrbach',
      deadline: offsetDaysISO(25),
      isRolling: false,
      compensationOrTerm: '€340/mo · Self-governed dorm',
      portalUrl: 'https://collegiumacademicum.de',
      contactPerson: 'Admissions Collective',
      priorityOrder: 6,
      notes:
        'Requires a thoughtful community living essay describing how you contribute to shared workshops and peer tutoring.',
      documents: [
        {
          id: 'doc-601',
          name: 'Community Living Essay',
          status: 'In Progress',
          versionLabel: '450 / 600 words',
        },
        {
          id: 'doc-602',
          name: 'University Admission / Enrollment Certificate',
          status: 'Ready',
          versionLabel: 'WS 2026/27 PDF',
        },
        {
          id: 'doc-603',
          name: 'SCHUFA / Credit Report',
          status: 'Missing',
          versionLabel: 'Order online',
        },
      ],
      updates: [
        {
          id: 'upd-601',
          date: offsetHoursTimestamp(120),
          status: 'Drafting',
          note: 'Reviewed house assembly schedule and started community essay draft.',
        },
      ],
      updatedAt: offsetHoursTimestamp(120),
    },
    {
      id: 'app-volunteer-climate',
      title: 'Open Data Mapper — Urban Tree Canopy',
      organization: 'Civic Lab Europe',
      category: 'Volunteer',
      status: 'Submitted',
      location: 'Remote · EU',
      deadline: null,
      isRolling: true,
      compensationOrTerm: '3h/wk · Impact Fellowship',
      portalUrl: 'https://civiclab.eu',
      contactPerson: 'Elena Varga',
      priorityOrder: 7,
      notes:
        'Offered to maintain municipal GeoJSON validation scripts for community volunteers.',
      documents: [
        {
          id: 'doc-701',
          name: 'Curriculum Vitae (CV)',
          status: 'Ready',
          versionLabel: 'v4.2 EN',
        },
        {
          id: 'doc-702',
          name: 'Motivation Note',
          status: 'Ready',
          versionLabel: 'CivicLab.txt',
        },
      ],
      updates: [
        {
          id: 'upd-701',
          date: offsetHoursTimestamp(64),
          status: 'Submitted',
          note: 'Sent cohort application with link to previous open-data scripts.',
        },
      ],
      updatedAt: offsetHoursTimestamp(64),
    },
  ];
}

export function createSeedMasterDocuments(): MasterDocument[] {
  return [
    {
      id: 'mdoc-cv',
      name: 'Curriculum Vitae (CV)',
      categoryScope: 'All',
      versionLabel: 'v4.2 · Dec 2026',
      lastUpdated: offsetDaysISO(-4),
      status: 'Ready',
      summary: 'Two-column typographic resume tailored for engineering, research, and student roles.',
    },
    {
      id: 'mdoc-immat',
      name: 'Enrollment Certificate (Immatrikulation)',
      categoryScope: 'Working Student',
      versionLabel: 'WS 2026/27',
      lastUpdated: offsetDaysISO(-18),
      status: 'Ready',
      summary: 'Official university registrar PDF confirming active full-time student status.',
    },
    {
      id: 'mdoc-transcript',
      name: 'Current Transcript of Records',
      categoryScope: 'Intern',
      versionLabel: '135 ECTS · 1.6 GPA',
      lastUpdated: offsetDaysISO(-9),
      status: 'Ready',
      summary: 'Verified grade extract signed with university digital seal.',
    },
    {
      id: 'mdoc-schufa',
      name: 'SCHUFA / Credit & Income Pack',
      categoryScope: 'Student Dormitory',
      versionLabel: 'Renewal pending',
      lastUpdated: offsetDaysISO(-45),
      status: 'In Progress',
      summary: 'Tenant credit certificate and parent guarantor letter for German dorm applications.',
    },
    {
      id: 'mdoc-ref',
      name: 'Academic & Supervisor Reference Letters',
      categoryScope: 'Job',
      versionLabel: '2 signed PDFs',
      lastUpdated: offsetDaysISO(-12),
      status: 'Ready',
      summary: 'Combined PDF from prior working student lead and thesis advisor.',
    },
    {
      id: 'mdoc-volunteer',
      name: 'Civic & Volunteer Motivation Template',
      categoryScope: 'Volunteer',
      versionLabel: 'v1.4',
      lastUpdated: offsetDaysISO(-7),
      status: 'Ready',
      summary: 'Modular short statement covering mentoring, open-source, and weekend availability.',
    },
  ];
}
