// Makes a file of made-up records for trying the panel or showing it to a client.
// Every name, number and bill in it is invented.
//
//   node scripts/sample-data.mjs sample.json
//
// Then bring sample.json in under Settings, on an EMPTY panel only.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const out = process.argv[2];
if (!out) {
  console.error('Say where to write it: node scripts/sample-data.mjs sample.json');
  process.exit(1);
}

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const day = (n) => new Date(Date.parse(`${today}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const monday = (weeks) => {
  const d = new Date(`${today}T00:00:00Z`);
  return day(-((d.getUTCDay() + 6) % 7) - weeks * 7);
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Draws a small paper bill or a payment screenshot, so receipts have something to show. */
async function paper({ title, lines, total, phone }) {
  const w = 720;
  const h = phone ? 1180 : 960;
  const rows = lines
    .map(([a, b], i) => `<text x="64" y="${330 + i * 58}" font-size="27" fill="#444">${esc(a)}</text><text x="${w - 64}" y="${330 + i * 58}" font-size="27" text-anchor="end" fill="#222">${esc(b)}</text>`)
    .join('');
  const y = 330 + lines.length * 58 + 30;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Inter, Helvetica, Arial, sans-serif">
    <rect width="${w}" height="${h}" fill="${phone ? '#f3f5f4' : '#fffdf8'}"/>
    ${phone ? `<rect width="${w}" height="190" fill="#1f7a4d"/><circle cx="${w / 2}" cy="190" r="46" fill="#fff"/><path d="M${w / 2 - 20} 190l14 15 27-30" fill="none" stroke="#1f7a4d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><text x="${w / 2}" y="104" font-size="38" font-weight="600" text-anchor="middle" fill="#fff">${esc(title)}</text>` : `<text x="64" y="130" font-size="44" font-weight="700" fill="#222">${esc(title)}</text><text x="64" y="180" font-size="24" fill="#777">Sample bill, not a real shop</text><line x1="64" x2="${w - 64}" y1="230" y2="230" stroke="#ccc" stroke-width="2"/>`}
    ${rows}
    <line x1="64" x2="${w - 64}" y1="${y}" y2="${y}" stroke="#bbb" stroke-width="2"/>
    <text x="64" y="${y + 66}" font-size="32" font-weight="700" fill="#222">Total</text>
    <text x="${w - 64}" y="${y + 66}" font-size="36" font-weight="700" text-anchor="end" fill="#222">₹${esc(total)}</text>
  </svg>`;
  const full = await sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer();
  const thumb = await sharp(full).resize(360).jpeg({ quality: 70 }).toBuffer();
  return { data: full.toString('base64'), thumb: thumb.toString('base64'), width: w, height: h };
}

const partners = [
  { ref: 'asha', name: 'Asha', full_name: 'Asha Raman', share: 50, capital: 15000 },
  { ref: 'kabir', name: 'Kabir', full_name: 'Kabir Anwar', share: 30, capital: 9000 },
  { ref: 'meera', name: 'Meera', full_name: 'Meera Nair', share: 20, capital: 6000 },
];

const projects = [
  { ref: 'p-lagoon', name: 'Blue Lagoon Stays website', client: 'Blue Lagoon Stays', status: 'active', price: 48000, worker: 'kabir', bringer: 'asha', work_fee: 20, bring_fee: 12, url: 'https://example.com', started_on: day(-40), due_on: day(12), notes: 'Six pages, booking form, two languages.' },
  { ref: 'p-orchid', name: 'Orchid Dental booking page', client: 'Orchid Dental Care', status: 'delivered', price: 22000, worker: 'meera', bringer: 'meera', work_fee: 30, bring_fee: 5, started_on: day(-75), due_on: day(-38) },
  { ref: 'p-peacock', name: 'Peacock Caterers menu app', client: 'Peacock Caterers', status: 'planned', price: 65000, worker: 'kabir', bringer: 'asha', work_fee: 30, bring_fee: 10, due_on: day(45) },
];

const bills = [
  ['f-reg', 'Company registration bill', false, [['Registration service', '8,500'], ['Government fee', '3,000'], ['Tax', '2,070']], '13,570'],
  ['f-reg-pay', 'Payment for registration', true, [['Paid to', 'Sample Legal'], ['From', 'Asha'], ['Status', 'Done']], '13,570'],
  ['f-host', 'Hosting bill', false, [['Web hosting, 1 year', '2,999'], ['Tax', '540']], '3,539'],
  ['f-print', 'Print shop bill', false, [['Printing, 48 pages', '240'], ['Binding', '60']], '300'],
  ['f-lagoon', 'Advance from Blue Lagoon', true, [['Received from', 'Blue Lagoon Stays'], ['Reference', 'SAMPLE001'], ['Status', 'Done']], '24,000'],
  ['f-orchid', 'Payment from Orchid Dental', true, [['Received from', 'Orchid Dental Care'], ['Reference', 'SAMPLE002'], ['Status', 'Done']], '22,000'],
  ['f-domain', 'Domain bill', false, [['bluelagoonstays.example', '899']], '899'],
];
const files = [];
for (const [ref, title, phone, lines, total] of bills) files.push({ ref, name: `${ref}.jpg`, title, ...(await paper({ title, lines, total, phone })) });

const entries = [
  { ref: 'e1', kind: 'transfer', what: 'Asha gave money for the registration', amount: 12000, on_date: day(-88), from: 'asha', to: 'bank', bill_proof: 'na', pay_proof: 'yes', files: [] },
  { ref: 'e2', kind: 'cost', what: 'Company registration', amount: 13570, tax: 2070, on_date: day(-84), category: 'Registration', supplier: 'Sample Legal', reference: 'INV-2041', from: 'asha', bill_proof: 'yes', pay_proof: 'yes', files: [{ ref: 'f-reg', role: 'bill' }, { ref: 'f-reg-pay', role: 'payment' }] },
  { ref: 'e3', kind: 'client', what: 'Full payment from Orchid Dental', amount: 22000, on_date: day(-60), to: 'bank', project: 'p-orchid', bill_proof: 'na', pay_proof: 'yes', files: [{ ref: 'f-orchid', role: 'payment' }] },
  { ref: 'e4', kind: 'cost', what: 'Hosting for one year', amount: 3538.82, tax: 539.82, on_date: day(-58), category: 'Domains and hosting', supplier: 'Sample Host', reference: 'H-7718', from: 'bank', project: 'p-orchid', bill_proof: 'yes', pay_proof: 'part', proof_needed: 'The bank message for this payment', proof_from: 'Kabir', files: [{ ref: 'f-host', role: 'bill' }] },
  { ref: 'e5', kind: 'cost', what: 'Printing and binding the agreement', amount: 300, on_date: day(-44), category: 'Office', supplier: 'Print shop', from: 'meera', bill_proof: 'yes', pay_proof: 'no', proof_needed: 'Payment screenshot', proof_from: 'Meera', files: [{ ref: 'f-print', role: 'bill' }] },
  { ref: 'e6', kind: 'client', what: 'Advance from Blue Lagoon', amount: 24000, on_date: day(-34), to: 'bank', project: 'p-lagoon', bill_proof: 'na', pay_proof: 'yes', files: [{ ref: 'f-lagoon', role: 'payment' }] },
  { ref: 'e7', kind: 'cost', what: 'Domain for Blue Lagoon', amount: 899, tax: 137.14, on_date: day(-33), category: 'Domains and hosting', supplier: 'Sample Host', from: 'kabir', project: 'p-lagoon', bill_proof: 'yes', pay_proof: 'no', proof_needed: 'Payment screenshot', proof_from: 'Kabir', files: [{ ref: 'f-domain', role: 'bill' }] },
  { ref: 'e8', kind: 'cost', what: 'Software for the team, 3 months', amount: 4470, on_date: day(-30), category: 'Software', supplier: 'Sample Software', from: 'asha', bill_proof: 'no', pay_proof: 'no', proof_needed: 'Three monthly bills', proof_from: 'Asha' },
  { ref: 'e9', kind: 'fee', what: 'Meera’s fee for Orchid Dental', amount: 6461.41, on_date: day(-28), to: 'meera', project: 'p-orchid', bill_proof: 'na', pay_proof: 'na' },
  { ref: 'e10', kind: 'cost', what: 'Stamp paper and notary', amount: 1740, on_date: day(-12), category: 'Registration', supplier: 'Notary', from: 'kabir', bill_proof: 'no', pay_proof: 'no', proof_needed: 'A signed receipt from the notary', proof_from: 'Kabir' },
  { ref: 'e11', kind: 'transfer', what: 'Paid Asha back for the registration', amount: 8000, on_date: day(-9), from: 'bank', to: 'asha', bill_proof: 'na', pay_proof: 'no', proof_needed: 'Bank message', proof_from: 'Asha' },
  { ref: 'e12', kind: 'cost', what: 'Name board for the office', amount: 2400, on_date: day(-3), category: 'Office', supplier: 'Sign maker', from: 'bank', bill_proof: 'no', pay_proof: 'yes', proof_needed: 'The bill', proof_from: 'Meera' },
];

const decisions = [
  { ref: 'd1', title: 'The fees for the Blue Lagoon website', detail: '20% of what is left after the bills to Kabir for the work, and 12% to Asha for bringing the client.', needs: 50.01, asked_on: day(-14), votes: [{ partner: 'asha', vote: 'yes', how: 'WhatsApp group' }] },
  { ref: 'd2', title: 'Open the current account at the bank near the office', needs: 50.01, asked_on: day(-20), votes: [{ partner: 'asha', vote: 'yes', how: 'Meeting' }, { partner: 'kabir', vote: 'yes', how: 'Meeting' }, { partner: 'meera', vote: 'yes', how: 'Meeting' }] },
];

const groups = {
  'Travel agencies': ['Coral Bay Travels', 'Silver Dune Tours', 'Palm Route Holidays', 'Lantern Trips', 'Blue Kite Journeys', 'Harbour Gate Travels', 'Morning Star Tours', 'Cedar Path Travel', 'Two Rivers Holidays'],
  Clinics: ['Orchid Dental Care', 'Willow Eye Clinic', 'Maple Child Care', 'Lotus Skin Studio', 'Pearl Physio Point', 'Banyan Family Clinic', 'Sunbird Dental'],
  Schools: ['Bright Pebble School', 'Tamarind Tree Academy', 'Little Harbour School', 'Green Slate Public School', 'Kingfisher Nursery', 'Hilltop Learning House'],
  'Shops and dealers': ['Copper Pot Traders', 'Redwood Hardware', 'Saffron Lane Stores', 'Glass House Tiles', 'Peacock Caterers', 'Velvet Thread Boutique', 'Granite Point', 'Marigold Sweets', 'Anchor Electricals', 'Paper Boat Stationers'],
  'Hotels and stays': ['Blue Lagoon Stays', 'Driftwood Homestay', 'Mango Grove Rooms', 'Lighthouse Inn', 'Quiet Pond Resort'],
  Builders: ['Stonebridge Homes', 'Clay & Beam Builders', 'North Star Plots', 'Red Brick Interiors', 'Skylark Constructions'],
};
const cities = ['Kochi', 'Madurai', 'Salem', 'Mysuru', 'Tirunelveli', 'Coimbatore', 'Nagercoil'];
const noticed = ['No website, only a phone number on the map', 'The website does not open on a phone', 'Prices are shown as a photo, so search cannot read them', 'The contact form gives an error', 'The site still shows last year’s offers'];
const offers = ['A simple website with a WhatsApp button', 'Online booking and reminders', 'A product list people can search', 'A faster site in two languages'];
const special = {
  'Blue Lagoon Stays': { stage: 'Won', last_touch: day(-34), next_step: null, notes: 'Signed. Work is in Projects.' },
  'Orchid Dental Care': { stage: 'Won', last_touch: day(-60), next_step: null },
  'Peacock Caterers': { stage: 'Proposal sent', last_touch: day(-3), next_step: 'Ask if they looked at the proposal', next_date: day(0), next_time: '11:00', contact_name: 'Farida' },
  'Willow Eye Clinic': { stage: 'Call booked', last_touch: day(-2), next_step: 'Video call with the owner', next_date: day(1), next_time: '16:30', contact_name: 'Dr. Iyer' },
  'Stonebridge Homes': { stage: 'Call booked', last_touch: day(-1), next_step: 'Visit the office with the sample site', next_date: day(3), next_time: '10:00' },
  'Coral Bay Travels': { stage: 'Replied', last_touch: day(-1), next_step: 'Send two examples of travel sites', next_date: day(0) },
  'Bright Pebble School': { stage: 'Replied', last_touch: day(-6), next_step: 'Call the principal after the exams', next_date: day(-2) },
  'Glass House Tiles': { stage: 'Proposal sent', last_touch: day(-9), next_step: 'Call about the price', next_date: day(-1) },
  'Copper Pot Traders': { stage: 'Lost', last_touch: day(-20), next_step: null, notes: 'Chose a cousin who makes websites.' },
  'Granite Point': { stage: 'Lost', last_touch: day(-31), next_step: null },
  'Lighthouse Inn': { stage: 'Contacted', last_touch: day(-15), next_step: null, contact_rule: 'no_mail', rule_note: 'Asked us not to email. Calls are fine.' },
  'Marigold Sweets': { stage: 'Warm', last_touch: null, next_step: 'Kabir’s uncle will introduce us', next_date: day(2) },
};
const leads = [];
let n = 0;
for (const [segment, names] of Object.entries(groups)) {
  for (const company of names) {
    n += 1;
    const contacted = n % 5 === 0 || n % 5 === 2;
    const base = {
      ref: `l${n}`, company, segment, city: cities[n % cities.length], website: n % 4 === 0 ? null : `https://www.example.com/${company.toLowerCase().replace(/[^a-z]+/g, '-')}`,
      email: n % 3 === 0 ? null : `hello${n}@example.com`, phone: n % 6 === 0 ? null : `+91 90000 000${String(n).padStart(2, '0')}`, noticed: noticed[n % noticed.length], offer: offers[n % offers.length],
      fit: 2 + (n % 4), stage: contacted ? 'Contacted' : 'New', owner: partners[n % 3].name, last_touch: contacted ? day(-(4 + (n % 17))) : null, first_sent: contacted ? day(-(6 + (n % 17))) : null,
      next_step: contacted ? 'Call to ask if they saw our message' : n % 4 === 1 ? 'First call' : null, next_date: contacted ? day(((n * 3) % 11) - 2) : n % 4 === 1 ? day(1 + (n % 9)) : null,
    };
    leads.push({ ...base, ...special[company] });
  }
}

const tasks = [
  { ref: 't1', title: 'Send the bank all three partners’ address proofs', who: 'Asha', agent: 'Operations', due: day(0), status: 'doing', added_on: day(-6) },
  { ref: 't2', title: 'Ask Meera for the name board bill', who: 'Kabir', agent: 'Accounts', due: day(-1), status: 'todo', added_on: day(-3) },
  { ref: 't3', title: 'Finish the Blue Lagoon room pages', who: 'Kabir', agent: 'Delivery', due: day(4), status: 'doing', added_on: day(-10) },
  { ref: 't4', title: 'Write three posts for the week', who: 'Meera', agent: 'Marketing', due: day(2), status: 'todo', added_on: day(-1) },
  { ref: 't5', title: 'Get the tax number', who: 'Asha', agent: 'Operations', due: day(6), status: 'waiting', status_note: 'Waiting for the department', added_on: day(-18) },
  { ref: 't6', title: 'Order the company seal', who: 'Asha', agent: 'Operations', status: 'todo', due_note: 'After the bank confirms', added_on: day(-2) },
  { ref: 't7', title: 'Visit two clinics in Salem', who: 'Meera', agent: 'Sales', due: day(-8), status: 'done', result: 'Met one owner. Willow Eye Clinic asked for a call.', added_on: day(-14) },
  { ref: 't8', title: 'Compare two hosting plans', who: 'Kabir', agent: 'Delivery', status: 'dropped', added_on: day(-25), result: 'The current plan is enough.' },
  { ref: 't9', title: 'Is the money from partners a loan or capital in the books?', list: 'ca', who: 'Accountant', status: 'todo', added_on: day(-5) },
  { ref: 't10', title: 'Which bills need the tax number on them?', list: 'ca', who: 'Accountant', status: 'todo', added_on: day(-5) },
];

const weeks = [[7, 34, 2, 0, 0, 0, 0], [6, 58, 5, 1, 0, 0, 0], [5, 71, 7, 2, 1, 1, 22000], [4, 96, 11, 2, 1, 1, 48000], [3, 64, 6, 1, 0, 0, 0], [2, 103, 12, 4, 2, 0, 0], [1, 88, 9, 3, 1, 0, 0]].map(
  ([ago, touches, conversations, meetings, proposals, wins, signed]) => ({ week: monday(ago), touches, conversations, meetings, proposals, wins, signed }),
);

writeFileSync(out, JSON.stringify({ format: 'webfarm-panel/1', partners, projects, files, entries, decisions, leads, tasks, weeks }));
console.log(`Wrote ${leads.length} companies, ${entries.length} money entries, ${files.length} bills and ${tasks.length} tasks to ${out}`);
