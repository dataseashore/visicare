// =========================
// server/src/routes/documents.js
// =========================
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import child_process from 'child_process';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { query } from '../db.js';
import { streamConsentPDF, buildConsentDocDefinition } from '../pdf/consent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatesDir = path.resolve(process.cwd(), 'templates');
const router = express.Router();

/* --------------------------- helpers --------------------------- */
function listTemplates() {
  const files = fs.existsSync(templatesDir) ? fs.readdirSync(templatesDir) : [];
  return files
    .filter((f) => f.toLowerCase().endsWith('.docx'))
    .map((f) => {
      const label = f.replace(/\.docx$/i, '');
      const key = label.replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '').toUpperCase();
      return { key, label, filename: f };
    });
}

function sofficeExists() {
  try {
    child_process.execSync('soffice --version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function convertDocxToPdfSync(inputPath, outputDir) {
  child_process.execSync(
    `soffice --headless --convert-to pdf --outdir "${outputDir}" "${inputPath}"`,
    { stdio: 'ignore' }
  );
  const out = path.join(outputDir, path.basename(inputPath).replace(/\.docx$/i, '.pdf'));
  if (!fs.existsSync(out)) throw new Error('PDF not created');
  return out;
}

function ddmmyyyy(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
}
function hhmm(date = new Date()) {
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}
function calcAge(dob) {
  if (!dob) return '';
  const d = new Date(dob);
  if (isNaN(d)) return '';
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return String(age);
}

/* ---------------------------- routes --------------------------- */

// GET /documents/templates
router.get('/templates', (_req, res) => {
  try {
    res.json(listTemplates());
  } catch {
    res.json([]);
  }
});

/**
 * POST /documents/preview/:key
 * Body: { patient_id, format = 'PDF', form = {...custom fields...}, visit_id? }
 */
router.post('/preview/:key', async (req, res) => {
  const { key } = req.params;
  const { patient_id, format = 'PDF', form = {}, visit_id = null } = req.body || {};

  try {
    if (!patient_id) return res.status(400).send('patient_id required');

    // resolve template
    const tpl = listTemplates().find((t) => t.key === String(key).toUpperCase());
    if (!tpl) return res.status(404).send('Template not found');

    const templatePath = path.join(templatesDir, tpl.filename);
    console.log('[documents] using template:', tpl.key, '->', templatePath);
    const content = fs.readFileSync(templatePath);

    // patient + hospital
    const patient = (
      await query('SELECT * FROM patients WHERE patient_id=$1', [patient_id])
    ).rows[0];
    if (!patient) return res.status(404).send('Patient not found');

    const hospital = (await query('SELECT * FROM hospitals LIMIT 1')).rows[0] || {};

    // visit & doctor
    let visit = null;
    let doctorName = '';
    if (visit_id) {
      visit = (await query('SELECT * FROM visits WHERE id=$1', [visit_id])).rows[0] || null;
    }
    if (!visit) {
      visit = (
        await query(
          `SELECT v.*, d.name AS doctor_name
             FROM visits v
             LEFT JOIN doctors d ON d.id = v.doctor_id
            WHERE v.patient_id=$1
            ORDER BY v.id DESC
            LIMIT 1`,
          [patient_id]
        )
      ).rows[0] || null;
    }
    doctorName = visit?.doctor_name || form.doctor_name || '';

    // build normalized context for all consent/templates
    const now = new Date();
    const data = {
      // Patient
      PATIENT_NAME: patient.name || '',
      PATIENT_ID: patient.patient_id || '',
      PATIENT_MOBILE: patient.mobile || '',
      PATIENT_DOB: patient.dob || '',
      PATIENT_GENDER: patient.gender || '',
      PATIENT_ADDRESS: patient.address || '',
      AGE: calcAge(patient.dob),
      SEX: patient.gender || '',

      // Visit / clinical
      OPD_NO: visit?.id || '',
      DOCTOR_NAME: doctorName,
      EYE: form.eye || visit?.eye || '',

      // Hospital branding
      HOSPITAL_NAME: hospital.name || 'Visicare Eye Hospital',
      HOSPITAL_ADDRESS: hospital.address || hospital.full_address || '',
      EMERGENCY_PHONE: hospital.emergency_phone || hospital.phone || '+91 97810 33279',

      // Dates / refs
      TODAY: ddmmyyyy(now),
      NOW: hhmm(now),
      REF_NO: `REF-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
        now.getDate()
      ).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,

      // Domain specific fields commonly used in consents
      PROPOSED_TREATMENT: form.proposed_treatment || form.procedure_name || '',
      DIAGNOSIS: form.diagnosis_name || form.diagnosis || '',
      ATTENDANT_NAME: form.attendant_name || '',
      ATTENDANT_RELATION: form.attendant_relation || '',
      ATTENDANT_GUARDIAN: form.attendant_guardian || '',
      ATTENDANT_ADDRESS: form.attendant_address || '',

      // Also merge raw form for any extra placeholders the doc may contain
      ...form,
    };

    // === Native PDF path using pdfmake (consent/certificates) ===
    const engine = String(req.body?.engine || '').toLowerCase();
    const tplKeyUpper = String(tpl.key || '').toUpperCase();

    // Map certain templates to built-in consent bodies
    const CONSENT_BODIES = {
      'CONSENT_FOR_CRYOSURGERY': [
        `I, ${patient?.name || '________'}, hereby consent to cryosurgery as explained to me.`,
        `The risks, benefits and alternatives were explained by ${doctorName || 'the doctor'}.`,
        `I consent to treatment on ${data.EYE || '_______'} eye.`,
        `I confirm that I have read/understood this consent and had the opportunity to ask questions.`
      ]
      // Add more template keys here as needed
    };

    if (engine === 'pdfmake' || CONSENT_BODIES[tplKeyUpper]) {
      const consentDef = buildConsentDocDefinition({
        hospital,
        patient,
        doctor: { name: doctorName || '' },
        consent: {
          title: tpl.label,
          eye: data.EYE || '',
          body: CONSENT_BODIES[tplKeyUpper] || []
        }
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${tpl.key}.pdf"`);
      return streamConsentPDF(res, { docDefinition: consentDef });
    }

    // render with nullGetter -> missing tags become blank (no crash)
    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      nullGetter() { return ''; },
    });
    doc.setData(data);
    try {
      doc.render();
    } catch (err) {
      const details = err?.properties?.errors
        ? err.properties.errors
            .map((e) => `${e.id}: ${e.properties?.explanation || e.message}`)
            .join(' | ')
        : err.message;
      console.error('Docx render error:', err.message, details, err.stack);
      return res.status(400).send(`Template render error: ${details || err.message}`);
    }
    const buf = doc.getZip().generate({ type: 'nodebuffer' });

    // preview → PDF, if soffice available
    if (String(format).toUpperCase() === 'PDF' && sofficeExists()) {
      const tmpDir = fs.mkdtempSync(path.join(process.cwd(), 'tmp-doc-'));
      const inPath = path.join(tmpDir, 'out.docx');
      fs.writeFileSync(inPath, buf);
      const pdfPath = convertDocxToPdfSync(inPath, tmpDir);
      const pdf = fs.readFileSync(pdfPath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${tpl.key}.pdf"`);
      return res.send(pdf);
    }

    // fallback → DOCX
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${tpl.key}.docx"`);
    return res.send(buf);
  } catch (e) {
    console.error('Preview failed:', e.message, e.stack);
    return res.status(500).send('Failed to generate');
  }
});

export default router;
