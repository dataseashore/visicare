// server/src/pdf/bill.js
// ------------------------------------------------------------
// Exports:
//   - buildBillDocDefinition(data)  => pdfmake doc definition
//   - streamBillPDF(res, opts)      => stream pdf to browser & save
// ------------------------------------------------------------
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PdfPrinter from 'pdfmake';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ------------------------ helpers ------------------------ */
function rupee(n) {
  const num = Number(n || 0);
  return '₹ ' + num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function yearsBetween(dob) {
  if (!dob) return '';
  const d = new Date(dob);
  if (isNaN(d)) return '';
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return String(age);
}

function numberToWords(n) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function twoDigits(x) {
    x = Math.floor(x);
    if (x < 20) return a[x];
    const tens = Math.floor(x / 10);
    const ones = x % 10;
    return b[tens] + (ones ? ' ' + a[ones] : '');
  }
  function inWords(num) {
    num = Math.floor(num);
    if (num === 0) return 'Zero';
    let s = '';
    const crore = Math.floor(num / 10000000); num %= 10000000;
    const lakh  = Math.floor(num / 100000);   num %= 100000;
    const thou  = Math.floor(num / 1000);     num %= 1000;
    const hund  = Math.floor(num / 100);      num %= 100;
    if (crore) s += (s ? ' ' : '') + inWords(crore) + ' Crore';
    if (lakh)  s += (s ? ' ' : '') + inWords(lakh)  + ' Lakh';
    if (thou)  s += (s ? ' ' : '') + inWords(thou)  + ' Thousand';
    if (hund)  s += (s ? ' ' : '') + a[hund]       + ' Hundred';
    if (num)   s += (s ? ' ' : '') + twoDigits(num);
    return s;
  }
  const whole = Math.floor(n);
  const paise = Math.round((n - whole) * 100);
  let out = inWords(whole) + ' Rupees';
  if (paise) out += ' and ' + inWords(paise) + ' Paise';
  return out + ' Only';
}

/* -------------------- docDefinition ---------------------- */
export function buildBillDocDefinition(data) {
  const { hospital = {}, bill = {}, patient = {}, doctor = {}, items = [], paid = 0, outstanding = 0 } = data;

const logoPath = path.resolve(__dirname, '../../assets/logo.png');
const bannerPath = path.resolve(__dirname, '../../assets/visicare-logo.png');
const logoImg = fs.existsSync(logoPath) ? fs.readFileSync(logoPath).toString('base64') : null;
const bannerImg = fs.existsSync(bannerPath) ? fs.readFileSync(bannerPath).toString('base64') : null;

  const hospName = hospital.name || 'Visicare Eye Hospital';
  const hospAddr = hospital.full_address || 'Chabhal Road, near Mahindra Enclave, Bypass, Tarn Taran Sahib, Punjab 143401';
  const emerg = hospital.emergency_phone || '+91 97810 33279';

  const billNo = bill.bill_no || '';
  const billDt = bill.bill_date ? new Date(bill.bill_date) : new Date();
  const billDtStr = billDt.toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const age = yearsBetween(patient.dob);
  const genderAge = [patient.gender, age ? age : ''].filter(Boolean).join(' / ');

  // rows
  const rows = [];
  let net = 0;
  items.forEach(it => {
    const qty = Number(it.qty || 0);
    const rate = Number(it.rate || 0);
    const discPct = Number(it.discount_pct || 0);
    const line = qty * rate;
    const disc = line * (discPct / 100);
    const total = line - disc;
    net += total;
    const desc = it.description + (it.eye ? ` (${it.eye})` : '');
    rows.push([
      { text: desc, margin: [0, 2, 0, 2] },
      { text: String(qty), alignment: 'center', margin: [0, 2, 0, 2] },
      { text: rupee(total), alignment: 'right', margin: [0, 2, 0, 2] }
    ]);
  });

  return {
    pageMargins: [40, 36, 40, 40],
    defaultStyle: { fontSize: 10 },
    styles: {
      thLeft: { bold: true, fillColor: '#f3f6fb', margin: [0, 2, 0, 2] },
      th: { bold: true, fillColor: '#f3f6fb', margin: [0, 2, 0, 2] },
      kvLabel: { bold: true, color: '#333', margin: [0, 2, 6, 2] },
      kvValue: { margin: [0, 2, 0, 2] },
      muted: { fontSize: 9, color: '#666' }
    },
    content: [
      // Branded Header
      {
        columns: [
          [
            { text: hospName, color: '#0B5ED7', fontSize: 22, bold: true, margin: [0, 0, 0, 2] },
            { text: hospAddr, fontSize: 9, margin: [0, 0, 0, 2] },
            { text: `Emergency: ${emerg}`, fontSize: 9 }
          ],
          { text: 'BILL OF SUPPLY', alignment: 'right', bold: true, fontSize: 12, margin: [0, 6, 0, 0] }
        ]
      },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1, color: '#0B5ED7' }], margin: [0, 6, 0, 8] },

      // Patient & Bill Meta
      {
        table: {
          widths: ['*', '*'],
          body: [[
            {
              layout: 'noBorders',
              table: {
                widths: [110, '*'],
                body: [
                  [{ text: 'Bill No.', style: 'kvLabel' }, { text: billNo, style: 'kvValue' }],
                  [{ text: 'Bill Date', style: 'kvLabel' }, { text: billDtStr, style: 'kvValue' }],
                  [{ text: 'Patient Name', style: 'kvLabel' }, { text: patient.name || '-', style: 'kvValue' }],
                  [{ text: 'Gender / Age', style: 'kvLabel' }, { text: genderAge || '-', style: 'kvValue' }],
                ]
              }
            },
            {
              layout: 'noBorders',
              table: {
                widths: [110, '*'],
                body: [
                  [{ text: 'Consulting Doctor', style: 'kvLabel' }, { text: doctor.name || '-', style: 'kvValue' }],
                  [{ text: 'Patient Mobile', style: 'kvLabel' }, { text: patient.mobile || '-', style: 'kvValue' }],
                  [{ text: 'Patient Address', style: 'kvLabel' }, { text: patient.address || '-', style: 'kvValue' }],
                  [{ text: 'Payment Mode', style: 'kvLabel' }, { text: bill.payment_mode || 'Cash', style: 'kvValue' }]
                ]
              }
            }
          ]]
        },
        layout: {
          hLineWidth: () => 0,
          vLineWidth: () => 0,
          paddingTop: () => 2,
          paddingBottom: () => 2
        },
        margin: [0, 0, 0, 8]
      },

      // Items Table
      {
        table: {
          headerRows: 1,
          widths: ['*', 40, 90],
          body: [
            [
              { text: 'Description', style: 'thLeft' },
              { text: 'Qty', alignment: 'center', style: 'th' },
              { text: 'Total', alignment: 'right', style: 'th' }
            ],
            ...rows,
            [
              { text: 'Total', alignment: 'right', colSpan: 2, bold: true }, {},
              { text: rupee(net), alignment: 'right', bold: true }
            ]
          ]
        },
        layout: {
          hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 1 : 0.4),
          vLineWidth: () => 0.4,
          hLineColor: '#b5c6e0',
          vLineColor: '#b5c6e0',
          paddingTop: () => 5,
          paddingBottom: () => 5
        },
        margin: [0, 0, 0, 10]
      },

      {
  table: {
    widths: ['*', 150],
    body: [
      ['Amount Paid', { text: rupee(paid), alignment: 'right' }],
      ['Outstanding Balance', { text: rupee(outstanding), alignment: 'right' }]
    ]
  },
  layout: 'noBorders',
  margin: [0, 4, 0, 8]
},
{ text: 'BILL AMOUNT: ' + numberToWords(net), bold: true, margin: [0, 0, 0, 8] },


      {
        columns: [
          { text: 'PREPARED BY\nReception', margin: [0, 0, 0, 10] },
          { text: `For Emergency & Ambulance: ${emerg}`, alignment: 'right', bold: true }
        ]
      },

      {
        text: 'Disclaimer: Electronic mode of payment options are prominently displayed & offered to the customer against this invoice.',
        style: 'muted',
        margin: [0, 6, 0, 0]
      }
    ]
  };
}


/* -------------------- pdf streaming ---------------------- */

// returns both: printer + chosen default font family
function createPrinter() {
  const fontsDir = path.resolve(__dirname, '../../fonts');
  const roboto = {
    normal: path.join(fontsDir, 'Roboto-Regular.ttf'),
    bold: path.join(fontsDir, 'Roboto-Medium.ttf'),
    italics: path.join(fontsDir, 'Roboto-Italic.ttf'),
    bolditalics: path.join(fontsDir, 'Roboto-MediumItalic.ttf')
  };
  try {
    fs.accessSync(roboto.normal); // only check regular presence
    return {
      printer: new PdfPrinter({ Roboto: roboto }),
      family: 'Roboto'
    };
  } catch {
    // fallback to core 14 fonts (bundled by pdfkit)
    const helv = {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    };
    return {
      printer: new PdfPrinter({ Helvetica: helv }),
      family: 'Helvetica'
    };
  }
}

export async function streamBillPDF(res, opts = {}) {
  const { printer, family } = createPrinter();

  // you can pass a ready docDefinition, else we'll build from data
  const dd = opts.docDefinition || buildBillDocDefinition({
    hospital: opts.hospital,
    bill: opts.bill,
    patient: opts.patient,
    doctor: opts.doctor,
    items: opts.items || [],
    paid: opts.paid || 0,
    outstanding: opts.outstanding || 0
  });

  // **IMPORTANT**: ensure defaultStyle.font matches chosen family
  if (!dd.defaultStyle) dd.defaultStyle = {};
  dd.defaultStyle.font = family;

  const pdfDoc = printer.createPdfKitDocument(dd);

  // optional: save to disk
  if (opts.saveToPath) {
    try {
      const out = fs.createWriteStream(opts.saveToPath);
      pdfDoc.pipe(out);
    } catch (_) {}
  }

  // stream to browser
  pdfDoc.pipe(res);
  pdfDoc.end();

  await new Promise((resolve) => res.on('finish', resolve));
}
