// server/src/pdf/consent.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PdfPrinter from 'pdfmake';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ---------- helpers ---------- */
function createPrinter() {
  const fontsDir = path.resolve(__dirname, '../../fonts');
  const roboto = {
    normal: path.join(fontsDir, 'Roboto-Regular.ttf'),
    bold: path.join(fontsDir, 'Roboto-Medium.ttf'),
    italics: path.join(fontsDir, 'Roboto-Italic.ttf'),
    bolditalics: path.join(fontsDir, 'Roboto-MediumItalic.ttf')
  };
  try {
    fs.accessSync(roboto.normal);
    return { printer: new PdfPrinter({ Roboto: roboto }), family: 'Roboto' };
  } catch {
    const helv = {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    };
    return { printer: new PdfPrinter({ Helvetica: helv }), family: 'Helvetica' };
  }
}

function yearsBetween(dob) {
  if (!dob) return '';
  const d = new Date(dob); if (isNaN(d)) return '';
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return String(age);
}

function ddmmyyyy(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
}

/* ---------- DOC DEF: a generic consent ---------- */
export function buildConsentDocDefinition(data) {
  const {
    hospital = {},
    patient = {},
    doctor = {},
    consent = {},    // { title, body (array of paragraphs), eye, treatment }
  } = data;

  const hospName = hospital.name || 'Visicare Eye Hospital';
  const hospAddr = hospital.address || hospital.full_address || '';
  const emerg    = hospital.emergency_phone || hospital.phone || '';
  const age = yearsBetween(patient.dob);

  // Optional logo/banner if present on disk
  const images = {};
  const logoPath   = path.resolve(__dirname, '../../assets/logo.png');
  const bannerPath = path.resolve(__dirname, '../../assets/visicare-logo.png');
  if (fs.existsSync(logoPath))   images.logo = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
  if (fs.existsSync(bannerPath)) images.banner = 'data:image/png;base64,' + fs.readFileSync(bannerPath).toString('base64');

  return {
    pageMargins: [40, 36, 40, 40],
    defaultStyle: { fontSize: 10 },
    images,
    content: [
      // Header row with logo + title
      ...(images.logo || images.banner ? [{
        columns: [
          images.logo   ? { image: 'logo', width: 50 } : {},
          { text: hospName, alignment: 'center', color: '#0B5ED7', bold: true, fontSize: 18, margin: [0, 8, 0, 0] },
          images.banner ? { image: 'banner', width: 120, alignment: 'right' } : {}
        ]
      }] : [{
        text: hospName, color: '#0B5ED7', bold: true, fontSize: 18, alignment: 'center'
      }]),
      { text: hospAddr, alignment: 'center', margin: [0, 2, 0, 8] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1, color: '#0B5ED7' }] , margin: [0, 4, 0, 10] },

      { text: consent.title || 'CONSENT FORM', bold: true, fontSize: 14, alignment: 'center', margin: [0, 0, 0, 10] },

      // Patient + meta
      {
        table: {
          widths: ['*','*'],
          body: [[
            {
              layout: 'noBorders',
              table: {
                widths: [110,'*'],
                body: [
                  [{text:'Patient Name', bold:true},{text: patient.name || '-'}],
                  [{text:'Gender / Age', bold:true},{text: [patient.gender||'-',' / ',age||'-']}],
                  [{text:'Patient ID', bold:true},{text: patient.patient_id || '-'}],
                  [{text:'Address', bold:true},{text: patient.address || '-'}]
                ]
              }
            },
            {
              layout: 'noBorders',
              table: {
                widths: [110,'*'],
                body: [
                  [{text:'Phone', bold:true},{text: patient.mobile || '-'}],
                  [{text:'Consulting Doctor', bold:true},{text: doctor.name || '-'}],
                  [{text:'Eye', bold:true},{text: consent.eye || '-'}],
                  [{text:'Date', bold:true},{text: ddmmyyyy()}]
                ]
              }
            }
          ]]
        },
        layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
        margin: [0, 0, 0, 10]
      },

      // Body paragraphs
      ...(Array.isArray(consent.body) ? consent.body.map(p => ({ text: p, margin: [0, 4, 0, 0] })) : []),

      // Signature lines
      { text: '\n', margin: [0, 6, 0, 0] },
      {
        columns: [
          { text: 'Patient / Guardian\n\n__________________________', width: '33%' },
          { text: 'Witness\n\n__________________________', width: '33%', alignment: 'center' },
          { text: 'Doctor\n\n__________________________', width: '33%', alignment: 'right' }
        ],
        margin: [0, 18, 0, 0]
      },

      ...(emerg ? [{ text: `\nFor Emergency & Ambulance: ${emerg}`, alignment:'right', bold:true }] : [])
    ]
  };
}

/* ---------- stream pdf ---------- */
export async function streamConsentPDF(res, opts = {}) {
  const { printer, family } = createPrinter();
  const dd = opts.docDefinition || buildConsentDocDefinition(opts);

  if (!dd.defaultStyle) dd.defaultStyle = {};
  dd.defaultStyle.font = family;

  const pdfDoc = printer.createPdfKitDocument(dd);
  pdfDoc.pipe(res);
  pdfDoc.end();
  await new Promise(r => res.on('finish', r));
}
