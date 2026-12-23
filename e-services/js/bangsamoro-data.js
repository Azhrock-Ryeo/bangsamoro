/* Everything about BCPCH that the e-services app shows: services, forms, places, sample people and records.
   app.js holds the screens and the process. To make the site for another LGU, this is the file to replace.

   Sample data: every fee, processing time and requirement below is a placeholder until the office confirms it.
   All people, reference numbers, receipts and staff emails are made up. */
window.LGU = (() => {
'use strict';

const TBC = 'Sample, to be confirmed';

/* ---------- services ---------- */
// [id, name, icon]
const CATS = [
  ['cert', 'Certification', 'shield'],
  ['museum', 'Bangsamoro Museum', 'build'],
  ['artists', 'Artists & Programs', 'users'],
  ['help', 'Ask BCPCH', 'msg'],
  ['resid', 'My account', 'id']
];

// [id, category, name, office, verified residents only, status, processing time, fee, form pattern, description, opens on]
// Every service of the Commission is free, so nothing here has a payment step.
const SV = [
  ['tlo', 'cert', 'TLO Certification', 'BCPCH Regional Office', 0, 'open', '10 working days', 'Free', 'B', 'Certification of a Traditional Leaders’ Organization under the Bangsamoro Electoral Code (BAA No. 35). There are no fees.'],
  ['tour', 'museum', 'Museum Tour Request', 'Bangsamoro Museum', 0, 'open', '3–5 working days', 'Free', 'A', 'Ask for a guided educational tour of the Bangsamoro Museum for your school or group.'],
  ['registry', 'artists', 'Registry of Cultural Artists and Artisans', 'BCPCH Regional Office', 0, 'open', '5–10 working days', 'Free', 'A', 'Sign up for the Bangsamoro Registry of Cultural Artists and Artisans.'],
  ['program', 'artists', 'Take Part in a Program', 'BCPCH Regional Office', 0, 'open', 'Next program schedule', 'Free', 'A', 'Join the School of Living Traditions, Cultural Mapping or Lakbay Kultura, or ask for help with a Local Culture and Arts Council.'],
  ['ask', 'help', 'Ask BCPCH', 'BCPCH Regional Office', 0, 'open', '3 working days', 'Free', 'E', 'Ask about a service, a form, a publication or a bid opportunity of the Commission.'],
  ['resid-app', 'resid', 'Resident Verification', 'BCPCH Regional Office', 0, 'open', '1–3 days', 'Free', 'A', 'A one-time check that you live in the Bangsamoro region.']
].map(a => ({id: a[0], cat: a[1], name: a[2], dept: a[3], resid: !!a[4], status: a[5], time: a[6], fee: a[7], pat: a[8], desc: a[9], opens: a[10] || '', account: a[0] === 'resid-app'}));

// services a guest can use without an account
const GUEST_OK = ['ask'];
const REF = {tlo: 'TLO', tour: 'TOUR', registry: 'REG', program: 'PRG', ask: 'ASK', 'resid-app': 'RES'};
// services that end with a certificate to download: [name on the certificate, number prefix]
const PERMITS = {tlo: ['Certificate of TLO Certification', 'TLOC']};
// no bills to pay; kept because the app expects it
const BILL = {label: 'Tax declaration or bill number', no: 'TD-2026-01187', amt: 3240.50, item: 'Real property tax · Residential lot', basic: 'Basic tax', second: 'Special Education Fund'};

/* ---------- forms ---------- */
const PROFILE_LEAD = 'Name and mobile come from your profile. Change them if this application is different.';
const DOC_LEAD = 'Choose saved files from your vault or upload new ones.';
const TERMS = 'I certify that the information I provide is true and correct. I understand that false statements may lead to denial of the application and legal action. I allow the Bangsamoro Commission for the Preservation of Cultural Heritage to process my personal data for this application under the Data Privacy Act of 2012 (RA 10173).';
const TERMS_INQUIRY = 'Your details are used only to answer this inquiry and are protected under the Data Privacy Act of 2012 (RA 10173).';

const page = (id, title, lead, more) => ({id, kind: 'form', title, lead: lead || '', ...more});
const ask = (id, step, label, type, req, more) => ({id, step, label, type, req, help: '', ...more});
const fee = (id, label, amt, on) => ({id, label, amt, note: TBC, ...(on ? {on} : {})});
const ELIG = {id: 'elig', kind: 'elig', title: 'Eligibility', lead: ''};
const terms = (text, title) => ({id: 'terms', kind: 'terms', title: title || 'Terms', lead: '', text: text || TERMS});
const REVIEW = {id: 'review', kind: 'review', title: 'Review', lead: ''};
const PAY = {id: 'pay', kind: 'pay', title: 'Pay', lead: ''};
const details = lead => page('details', 'Details', lead || PROFILE_LEAD, {prof: true});
const docs = () => page('docs', 'Documents', DOC_LEAD);

const FORMS = {
  tlo: {
    steps: [
      {id: 'gen', kind: 'terms', title: 'General', lead: 'Read this before you start.', agree: 'I have read this and I agree.', text: `WHAT YOU NEED
• FORM NO. TLO-001, the application form, filled in and signed.
• The list of officers and members of the organization.
• Valid ID of the head of the organization.

GOOD TO KNOW
• Under BAA No. 35, the Bangsamoro Electoral Code, sectoral organizations of traditional leaders are certified by the Commission.
• There are no fees.
• The evaluator may ask for more documents after checking your application.

SAMPLE, TO BE CONFIRMED
The requirements and processing time on this form are samples. The Commission has not confirmed them yet.

` + TERMS},
      page('type', 'Application type'),
      details(),
      docs(), REVIEW],
    fields: [
      ask('qt', 'type', 'What would you like to do?', 'choice', true, {opts: ['New certification', 'Renewal of certification']}),
      ask('q1', 'details', 'Name of the organization', 'text', true),
      ask('q2', 'details', 'Where is it based?', 'select', true, {opts: ['Cotabato City', 'Lanao del Sur', 'Maguindanao del Norte', 'Maguindanao del Sur', 'Basilan', 'Tawi-Tawi', 'Special Geographic Area']}),
      ask('q3', 'details', 'Number of members', 'number', true, {h: 1}),
      ask('q4', 'details', 'Office address', 'text', true),
      ask('q5', 'details', 'Name of the head of the organization', 'text', true),
      ask('q9', 'docs', 'FORM NO. TLO-001 Application Form', 'doc', true),
      ask('q10', 'docs', 'List of officers and members', 'doc', true),
      ask('q11', 'docs', 'Valid ID of the head of the organization', 'doc', true)],
    fees: []
  },
  tour: {
    steps: [terms(), page('type', 'Visitors'), details(), docs(), REVIEW],
    fields: [
      ask('qt', 'type', 'Who is visiting?', 'choice', true, {opts: ['School group', 'Organization or office', 'Family or friends']}),
      ask('q1', 'details', 'Name of the school or group', 'text', true),
      ask('q2', 'details', 'Preferred date of the visit', 'date', true, {h: 1}),
      ask('q3', 'details', 'Number of visitors', 'number', true, {h: 1}),
      ask('q4', 'details', 'Grade level or age group', 'text', false),
      ask('q5', 'docs', 'Museum Tour Request Form', 'doc', true),
      ask('q6', 'docs', 'Valid ID of the contact person', 'doc', true)],
    fees: []
  },
  registry: {
    steps: [terms(), page('type', 'Craft'), details(), docs(), REVIEW],
    fields: [
      ask('qt', 'type', 'What is your craft or art?', 'choice', true, {opts: ['Weaving', 'Performing arts', 'Handicrafts', 'Brassmaking', 'Native delicacies', 'Others']}),
      ask('q1', 'details', 'Ethnolinguistic group', 'text', true, {ph: 'e.g. Maguindanaon, Meranaw, Yakan, Sama'}),
      ask('q2', 'details', 'Where do you practice your craft?', 'text', true),
      ask('q3', 'details', 'Years of practice', 'number', true, {h: 1}),
      ask('q4', 'details', 'Tell us about your work', 'textarea', false),
      ask('q5', 'docs', 'Valid ID', 'doc', true),
      ask('q6', 'docs', 'Registry of Cultural Artists and Artisans Form', 'doc', false),
      ask('q7', 'docs', 'Photo of your work', 'photo', false)],
    fees: []
  },
  program: {
    steps: [terms(), page('type', 'Program'), details(), docs(), REVIEW],
    fields: [
      ask('qt', 'type', 'Which program?', 'choice', true, {opts: ['School of Living Traditions', 'Cultural Mapping', 'Lakbay Kultura', 'Help with a Local Culture and Arts Council']}),
      ask('q1', 'details', 'School, group or local government', 'text', true),
      ask('q2', 'details', 'Where are you based?', 'text', true),
      ask('q3', 'details', 'Why do you want to take part?', 'textarea', true),
      ask('q4', 'docs', 'Valid ID', 'doc', true)],
    fees: []
  },
  ask: {
    steps: [terms(TERMS_INQUIRY, 'Privacy'), page('cat', 'Topic'), page('details', 'Your question', 'Be as specific as you can.'), REVIEW],
    fields: [
      ask('qt', 'cat', 'What is it about?', 'choice', true, {opts: ['Requirements', 'Fees', 'Processing time', 'Forms and publications', 'Feedback on a service']}),
      ask('q1', 'details', 'Service or office', 'text', true, {ph: 'e.g. TLO certification'}),
      ask('q2', 'details', 'Your question', 'textarea', true),
      ask('q3', 'details', 'Photo or document', 'doc', false)],
    fees: []
  },
  'resid-app': {
    steps: [ELIG, terms(), details(), docs(), REVIEW],
    fields: [
      ask('q1', 'details', 'Address', 'text', true),
      ask('q2', 'details', 'How long have you lived in the Bangsamoro region?', 'select', true, {opts: ['Less than 6 months', '6 months to 1 year', '1 to 5 years', 'More than 5 years', 'Since birth']}),
      ask('q3', 'docs', 'Valid ID', 'doc', true),
      ask('q4', 'docs', 'Proof of address', 'doc', false, {help: 'Barangay certificate or a bill in your name.'})],
    fees: []
  }
};


/* ---------- places ---------- */
/* Barangays of Cotabato City, where the Commission holds office. Anyone else picks "Outside Cotabato City" and types the address.
   Source: PSA Philippine Standard Geographic Code (30 June 2026), from geoph-lite 2.0.0, CC BY 4.0. */
const BRGY = {
  "City of Cotabato": ["Bagua", "Bagua I", "Bagua II", "Bagua III", "Kalanganan", "Kalanganan I", "Kalanganan II", "Poblacion", "Poblacion I", "Poblacion II", "Poblacion III", "Poblacion IV", "Poblacion IX", "Poblacion V", "Poblacion VI", "Poblacion VII", "Poblacion VIII", "Rosary Heights", "Rosary Heights I", "Rosary Heights II", "Rosary Heights III", "Rosary Heights IV", "Rosary Heights IX", "Rosary Heights V", "Rosary Heights VI", "Rosary Heights VII", "Rosary Heights VIII", "Rosary Heights X", "Rosary Heights XI", "Rosary Heights XII", "Rosary Heights XIII", "Tamontaka", "Tamontaka I", "Tamontaka II", "Tamontaka III", "Tamontaka IV", "Tamontaka V"]
};
const OUTSIDE = 'Outside Cotabato City';
// no map pin in this build
const TOWNS = {};
const MAP = {small: [], w: 340, h: 260, lon0: 0, lat0: 0, kx: 1, ky: 1, coast: ''};

/* ---------- contacts ---------- */
const CONTACT = {
  email: 'bcpch@bangsamoro.gov.ph',
  emergency: 'If someone is in danger, call <b>911</b> now.',
  office: 'BCPCH Regional Office, Don T.V. Julliano Street, Rosary Heights XII, Cotabato City. Call (064) 421-1470 or (064) 552-0028.'
};

/* ---------- sample people ---------- */
const person = o => ({first: '', last: '', email: '', mobile: '', bday: '1985-05-14', sex: 'Female', house: '12', street: 'Sampaguita St.', brgy: 'Rosary Heights XII', city: 'City of Cotabato', work: 'no', occ: '', resid: {status: 'none', no: '', since: ''}, ...o});
const PEOPLE = {
  main: person({first: 'Amina', last: 'Salih', email: 'amina.salih@example.com', mobile: '0917 555 0110', bday: '1990-04-12', house: '24', street: 'Mabini St.', work: 'yes', occ: 'Teacher', resid: {status: 'verified', no: 'BCH-0421-8873', since: '2025-08-19'}}),
  fresh: {first: 'Yusop', last: 'Karim', email: 'yusop.karim@example.com', mobile: '0918 555 0142', bday: '1998-06-15', sex: 'Male', brgy: 'Bagua I', city: 'City of Cotabato'},
  register: person({first: 'Fatima', last: 'Jalil', bday: '1994-08-21', house: '15', street: 'Rizal St.', brgy: 'Poblacion V', resid: {}}),
  deskId: person({first: 'Josefa', last: 'Lim', bday: '1968-03-09', house: '8', street: 'Bonifacio St.', brgy: 'Tamontaka I', resid: {}}),
  walkNoPhone: person({first: 'Kalima', last: 'Abdul', bday: '1952-11-02', house: '41', street: 'Luna St.', temp: 1}),
  walkPay: person({first: 'Sitti', last: 'Omar', mobile: '0917 555 0121', temp: 1}),
  walkFix: person({first: 'Benjie', last: 'Flores', mobile: '0918 555 0177', sex: 'Male', bday: '1991-01-23', brgy: 'Poblacion V', temp: 1}),
  walkAccount: person({first: 'Hassan', last: 'Idris', mobile: '0917 555 0188', sex: 'Male', bday: '1989-07-30', email: 'hassan.idris@example.com', brgy: 'Tamontaka I'})
};
const EVALUATOR = 'Nadia Ismael';

/* ---------- sample records ---------- */
const seed = D => ({
  user: {...PEOPLE.main, resid: {...PEOPLE.main.resid}},
  apps: [
    {ref: 'TOUR-2026-044917', svc: 'tour', title: 'Museum Tour Request — School group', status: 'returned', orig: 'RETURNED TO APPLICANT', fee: 0, created: D(9), updated: D(2, 11), stage: 2, remark: 'The scan of the tour request form is unreadable. Please upload a clearer copy.',
      files: [{label: 'Valid ID of the contact person', file: 'national-id.jpg', size: '640 KB'}, {label: 'Museum Tour Request Form', file: 'tour-request-scan.pdf', size: '3.1 MB'}],
      ans: [['Who is visiting?', 'School group'], ['Name of the school or group', 'Sample Elementary School'], ['Number of visitors', '40']],
      fix: [{label: 'Museum Tour Request Form', why: 'Blurry or hard to read', note: 'The scan of the tour request form is unreadable. Please upload a clearer copy.'}], okd: ['Application form', 'Valid ID of the contact person'],
      hist: [['submitted', D(9), 'You'], ['evaluation', D(8), 'Bangsamoro Museum', 'Request checked.'], ['returned', D(2, 11), EVALUATOR + ' · Bangsamoro Museum Evaluator', 'The scan of the tour request form is unreadable. Please upload a clearer copy.']]},
    {ref: 'TLO-2026-118204', svc: 'tlo', title: 'TLO Certification — New certification', status: 'evaluation', orig: 'PROCESSING', fee: 0, created: D(6), updated: D(1, 15), stage: 1, hist: [['submitted', D(6), 'You'], ['evaluation', D(1, 15), 'BCPCH Regional Office', 'Documents are being checked.']]},
    {ref: 'REG-2026-772031', svc: 'registry', title: 'Registry of Cultural Artists and Artisans — Weaving', status: 'evaluation', orig: 'PROCESSING', fee: 0, created: D(3), updated: D(1, 9), stage: 0, hist: [['submitted', D(3), 'You'], ['evaluation', D(1, 9), 'BCPCH Regional Office', 'Request is being processed.']]},
    {ref: 'ASK-2026-310558', svc: 'ask', title: 'Ask BCPCH — Requirements', status: 'submitted', orig: 'RECEIVED', fee: 0, created: D(0, 8), updated: D(0, 8), stage: 0, hist: [['submitted', D(0, 8), 'You', 'Sent to the BCPCH Regional Office.']]},
    {ref: 'TOUR-2026-109812', svc: 'tour', title: 'Museum Tour Request — Family or friends', status: 'completed', orig: 'RELEASED - DONE', fee: 0, created: D(20), updated: D(18), stage: 5, hist: [['submitted', D(20), 'You'], ['evaluation', D(19), 'Bangsamoro Museum', 'Request checked.'], ['completed', D(18), EVALUATOR + ' · Bangsamoro Museum Evaluator', 'Approved. There is no fee to pay.']]},
    {ref: 'PRG-2026-102210', svc: 'program', title: 'Take Part in a Program — Lakbay Kultura', status: 'draft', orig: 'SAVED AS DRAFT', fee: 0, created: D(4), updated: D(4), stage: 0, hist: [['draft', D(4), 'You', 'Saved as draft.']]}
  ],
  // applications from other people, for the staff views
  queue: [
    {ref: 'TLO-2026-151902', svc: 'tlo', title: 'TLO Certification — Renewal of certification', who: 'Rahim Sali · Sample Council of Elders', status: 'evaluation', stage: 1, sub: D(2), dept: 'BCPCH Regional Office', fee: 0},
    {ref: 'TOUR-2026-120145', svc: 'tour', title: 'Museum Tour Request — School group', who: 'Nur Hassan', status: 'evaluation', stage: 0, sub: D(4), dept: 'Bangsamoro Museum', fee: 0},
    {ref: 'REG-2026-118377', svc: 'registry', title: 'Registry of Cultural Artists and Artisans — Brassmaking', who: 'Liza Ramos', status: 'evaluation', stage: 2, sub: D(1), dept: 'BCPCH Regional Office', fee: 0},
    {ref: 'PRG-2026-145102', svc: 'program', title: 'Take Part in a Program — School of Living Traditions', who: 'Hadja Sampang', status: 'evaluation', stage: 1, sub: D(5), dept: 'BCPCH Regional Office', fee: 0},
    {ref: 'TOUR-2026-130441', svc: 'tour', title: 'Museum Tour Request — Organization or office', who: 'Pedro Bautista', status: 'evaluation', stage: 0, sub: D(7), dept: 'Bangsamoro Museum', fee: 0}
  ],
  payq: [],
  receipts: [],
  cart: [],
  vault: [
    {id: 'v1', name: 'Resident verification slip', type: 'ID', status: 'verified', date: D(400), used: 6},
    {id: 'v2', name: 'National ID', type: 'ID', status: 'verified', date: D(210), used: 3},
    {id: 'v3', name: 'School ID', type: 'ID', status: 'expiring', date: D(170), used: 2, exp: 'Jan 15, 2027'},
    {id: 'v4', name: 'Museum Tour Request Form', type: 'Form', status: 'pending', date: D(3), used: 0}
  ],
  notifs: [
    {id: 2, t: 'returned', ttl: 'Museum tour request returned', body: 'The evaluator asked for a clearer copy of the tour request form.', ref: 'TOUR-2026-044917', at: D(2, 11), read: false, ch: ['In-app', 'Email', 'SMS']},
    {id: 1, t: 'info', ttl: 'Your TLO certification is being checked', body: 'The BCPCH Regional Office is checking your documents.', ref: 'TLO-2026-118204', at: D(1, 15), read: false, ch: ['In-app', 'Email']},
    {id: 3, t: 'info', ttl: 'Registry request is being processed', body: 'The BCPCH Regional Office has started processing your request.', ref: 'REG-2026-772031', at: D(1, 9), read: true, ch: ['In-app', 'Email']},
    {id: 4, t: 'doc', ttl: 'School ID expires soon', body: 'Renew it before Jan 15, 2027 to keep using it in applications.', at: D(2, 8), read: true, ch: ['In-app']}
  ],
  settings: {banner: 'Sample notice: BCPCH e-Services will be unavailable on Monday, Dec 28, 2026, 8:00–10:00 PM.', bannerOn: false},
  audit: [[D(0, 9), 'super.admin', 'Published the maintenance notice for Dec 28'], [D(1, 15), 'nadia.ismael', 'Started checking TLO-2026-118204'], [D(2, 11), 'nadia.ismael', 'Asked to fix TOUR-2026-044917'], [D(3, 16), 'dept.regional', 'Updated the time limit for TLO certification'], [D(4, 10), 'super.admin', 'Opened Museum Tour requests']],
  users: [['Amina Salih', 'amina.salih@example.com', 'Citizen', 'Active'], ['Rahim Sali', 'rahim.sali@example.com', 'Citizen', 'Active'], ['Nur Hassan', 'nur.hassan@example.com', 'Citizen', 'Locked'], [EVALUATOR, 'evaluator03@example.com', 'Evaluator', 'Active']],
  dept: {name: 'BCPCH Regional Office', fields: [], fees: [], sla: [['Checking', 3]], evals: []},
  role: 'public', authed: false, guest: false
});

/* nothing is paid for, so there are no sample payments */
const PAYMENTS = [];
/* evaluator decisions: [reference, title, applicant, service, result, days ago, hour, note] */
const DECISIONS = [
  ['TLO-2026-150980', 'TLO Certification — New certification', 'Omar Tahil', 'tlo', 'ev-approve', 0, 10, 'All documents complete.'],
  ['REG-2026-118020', 'Registry of Cultural Artists and Artisans — Weaving', 'Ella Navarro', 'registry', 'ev-approve', 0, 11, 'Approved.'],
  ['TOUR-2026-119877', 'Museum Tour Request — School group', 'Ben Ocampo', 'tour', 'ev-return', 0, 13, 'The request form has no date. Please upload a complete copy.'],
  ['PRG-2026-150544', 'Take Part in a Program — Cultural Mapping', 'Halima Asid', 'program', 'ev-approve', 1, 9, 'Requirements complete.'],
  ['TLO-2026-130288', 'TLO Certification — New certification', 'Rey Aquino', 'tlo', 'ev-deny', 1, 15, 'The list of officers and members is missing.'],
  ['TOUR-2026-117760', 'Museum Tour Request — Family or friends', 'Jun Alih', 'tour', 'ev-approve', 2, 10, '']
];
const OWN_PAYMENTS = [];
const TRANSFERS = D => [];
// the cashier screens are not shown in this build; these two only keep the shared code happy
const UNMATCHED = D => ({ref: 'TOUR-2026-000000', who: '', svc: 'tour', title: '', amt: 0, paid: 0, ch: '', sub: D(1, 15), proof: '', bank: '', acct: '', nf: true});
const COUNTER = D => ({code: 'PAY-00000', who: '', at: D(0, 9), items: []});

/* walk-in applications: who, reference, service, title, plus what differs from a new filing */
const WALKINS = [
  {who: 'walkNoPhone', state: 'done', ref: 'TLO-2026-204417', svc: 'tlo', title: 'TLO Certification — New certification', permit: 'TLOC-2026-40218',
    ans: [['What would you like to do?', 'New certification'], ['Full name', ''], ['Mobile', ''], ['Name of the organization', 'Sample Council of Elders'], ['Number of members', '60']], files: [{label: 'Valid ID of the head of the organization', file: 'senior-id.jpg', size: '700 KB'}]},
  {who: 'walkPay', state: 'wait', ref: 'REG-2026-310552', svc: 'registry', title: 'Registry of Cultural Artists and Artisans — Weaving',
    ans: [['What is your craft or art?', 'Weaving'], ['Full name', ''], ['Mobile', ''], ['Years of practice', '12']], files: [{label: 'Valid ID', file: 'national-id.jpg', size: '540 KB'}]},
  {who: 'walkFix', state: 'fix', ref: 'TOUR-2026-310617', svc: 'tour', title: 'Museum Tour Request — Organization or office',
    ans: [['Who is visiting?', 'Organization or office'], ['Full name', ''], ['Mobile', ''], ['Name of the school or group', 'Sample Youth Organization'], ['Number of visitors', '25']], files: [{label: 'Valid ID of the contact person', file: 'drivers-license.jpg', size: '540 KB'}, {label: 'Museum Tour Request Form', file: 'tour-request.pdf', size: '1.4 MB'}],
    fix: {label: 'Museum Tour Request Form', why: 'Blurry or hard to read', note: 'The date of the visit can’t be read.'}}
];

/* ---------- help chat: words people type, in English and Filipino ---------- */
const CHAT = {
  tlo: 'tlo|traditional leader|certif|sultan|datu',
  tour: 'museum|tour|visit|field trip|lakbay aral',
  registry: 'registry|artist|artisan|weaver|register my',
  program: 'program|living tradition|\\bslt\\b|cultural mapping|lakbay kultura|lcac|culture and arts council|workshop',
  ask: 'ask|form|publication|bid|complain|reklamo|inquiry|feedback|tanong',
  'resid-app': 'resident verif|verif|resident no|proof of residency'
};
/* buttons shown on the login page */
const POPULAR = [['tlo', 'shield', 'TLO certification'], ['tour', 'build', 'Museum tour'], ['registry', 'users', 'Artists registry'], ['program', 'book', 'Join a program'], ['ask', 'msg', 'Ask BCPCH']];
const QUICK = ['tlo', 'tour', 'registry', 'program'];
const DESK_TOP = ['tlo', 'tour', 'registry', 'program', 'resid-app'];


return {TBC, CATS, SV, GUEST_OK, REF, PERMITS, BILL, TERMS, FORMS, BRGY, OUTSIDE, TOWNS, MAP, CONTACT, PEOPLE, EVALUATOR, seed, PAYMENTS, DECISIONS, OWN_PAYMENTS, TRANSFERS, UNMATCHED, COUNTER, WALKINS, CHAT, POPULAR, QUICK, DESK_TOP};
})();
