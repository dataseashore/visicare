// /src/utils/consentTemplates.js
/* eslint-disable */

// Helpers
const commonHeader = (title) => ({ text: title, style: "title", margin: [0, 0, 0, 6] });

const infoTable = (data) => ({
  layout: "lightHorizontalLines",
  table: {
    widths: ["auto", "*", "auto", "*"],
    body: [
      ["Name of Patient", data.patientName || "", "Age/Sex", data.ageSex || ""],
      ["Patient ID", data.patientId || "", "Date", data.date || ""],
      ["S/D/W of", data.guardian || "", "Phone", data.phone || ""],
      [{ text: "Address", colSpan: 1 }, data.address || "", "", ""],
    ],
  },
  margin: [0, 0, 0, 10],
});

const footerArea = (data) => ([
  { text: "\n\n", margin: [0, 4] },
  { columns: [
      { width: "*", text: "Signature/Thumb Impression (Patient)\n\n\n", alignment: "left" },
      { width: "*", text: "", alignment: "center" },
      { width: "*", text: "", alignment: "right" },
  ]},
]);

const styles = {
  title: { fontSize: 16, bold: true, alignment: "center" },
  sectionHeader: { bold: true, margin: [0, 8, 0, 4] },
  small: { fontSize: 9 },
};

/* ========================
   Existing Consents
   ======================== */
function cataractBody(data) {
  return [
    commonHeader("CONSENT FOR CATARACT SURGERY WITH OR WITHOUT IMPLANT"),
    infoTable(data),
    { text: "Introduction :", style: "sectionHeader" },
    { text: "A cataract is opacity of the lens. Cataract operation is indicated only when you cannot function adequately due to poor sight produced by the cataract. Maturity of cataract is no longer a criterion for surgery. The natural lens within your eye with a slight cataract, although not perfect, has distinct advantages over an artificial lens." },
    { text: "In giving permission for cataract extraction with / without implantation of an intraocular lens in my eye, I declare that I understand the following information:", margin: [0, 6, 0, 0] },
    { ol: [
      "Alternative Treatments: (a) Cataract Spectacles (b) Contact Lens (c) Intraocular Lens. Spectacles increase image size (~30%), contacts (~8%); IOL does not increase image size and is permanent.",
      "An intraocular lens is implanted by surgery (not laser) and may be omitted intra‑op if clinically inappropriate.",
      "Biometry calculates IOL power but spectacles may still be needed; astigmatism may occur. Surgery’s aim is to replace the cloudy lens, not necessarily remove need for glasses.",
      "Vision depends on retinal status; advanced cataract may obscure pre‑op assessment.",
      "Complications are uncommon but include PCO (may need YAG), hemorrhage, PCR, nucleus drop, vitreous loss, wound leak, uveitis, corneal decompensation, glaucoma, CME, RD, TASS, IOL dislocation, infection, vision loss. Surgeon may convert technique if phaco unsafe.",
    ], margin: [0, 4, 0, 4] },
    { text: "General surgical risks include anaesthesia‑related risks; higher with systemic illness.", margin: [0, 0, 0, 8]},
    { text: "Consent for Operation", style: "sectionHeader" },
    { ol: [
      `I authorize Dr. ${data.doctorName || "{{DOCTOR_NAME}}" } and team to perform cataract surgery with/without IOL on my ${data.eye || "left/right"} eye, and any additional procedures if required.`,
      "Nature, purpose, necessity, and alternatives have been explained and understood.",
      "No guarantee of specific results has been given.",
      "I consent to anaesthesia and necessary drugs/infusions.",
      "I consent to observation/photography for medical/educational purposes without revealing identity.",
      "Excised tissues may be disposed per institutional practice."
    ]},
    { text: "\nInformed Consent for Operation with Guarded/Poor Visual Prognosis", style: "sectionHeader" },
    { text: "I have been told the prognosis may be guarded/poor due to conditions such as trauma, diabetic retinopathy, high myopia, glaucoma, uveitis, ARMD, PVR, complex RD, dislocated lens/IOL, endophthalmitis." },
    { text: "\nDeclaration by Doctor", style: "sectionHeader" },
    { text: `I have explained the procedure, risks, and answered questions.\nDoctor’s name: ${data.doctorName || "{{DOCTOR_NAME}}" }`, margin: [0,0,0,10] },
    ...footerArea(data),
  ];
}
function avastinBody(data) {
  return [
    commonHeader("CONSENT FOR INTRA-VITREAL INJECTION OF AVASTIN"),
    infoTable(data),
    { text: "Possible Benefits and 'Off‑Label' Status", style: "sectionHeader" },
    { text: "Avastin™ is FDA‑approved for metastatic colorectal cancer but used off‑label in ophthalmology (AMD/macular edema) due to VEGF suppression evidence." },
    { text: "Possible Limitations", style: "sectionHeader" },
    { text: "Goal is to prevent further vision loss; vision already lost may not return." },
    { text: "Alternatives", style: "sectionHeader" },
    { text: "Visudyne™ (PDT), Macugen™, Lucentis™, and off‑label intravitreal triamcinolone." },
    { text: "Systemic Complication Context", style: "sectionHeader" },
    { text: "High‑dose systemic Avastin™ in cancer patients linked to GI perforation, wound issues, hemorrhage, thromboembolism, HTN, proteinuria, CHF; ocular dosing is far lower and localized." },
    { text: "Risks for Eye Conditions", style: "sectionHeader" },
    { text: "Benefits/risks not fully known; serious systemic events are unlikely but possible coincidentally, especially with comorbidities." },
    { text: "Known Risks of Intravitreal Injection", style: "sectionHeader" },
    { ul: ["Retinal detachment","Cataract formation","Glaucoma","Hypotony","Infection (endophthalmitis)"], margin: [0,0,0,6] },
    { text: "Patient Responsibilities", style: "sectionHeader" },
    { text: "Report pain, decreased vision, photophobia, redness, discharge; attend follow‑ups; report alarming systemic symptoms." },
    { text: "Patient Consent", style: "sectionHeader" },
    { text: "I understand the off‑label nature and consent to intravitreal Avastin™ as needed until revoked." },
    { text: "\nDeclaration by Doctor", style: "sectionHeader" },
    { text: "I have explained the procedure, risks, and answered questions." },
    ...footerArea(data),
  ];
}
function iridotomyBody(data) {
  return [
    commonHeader("CONSENT FOR LASER IRIDOTOMY"),
    infoTable(data),
    { text: "About the Procedure", style: "sectionHeader" },
    { text: "Laser iridotomy for narrow angle glaucoma creates a small iris hole to facilitate aqueous flow; may help IOP control and reduce synechiae risk." },
    { text: "Risks", style: "sectionHeader" },
    { text: "Transient blur, IOP spike, anterior uveitis, pupillary distortion, corneal defects/burns, bleeding/hyphaema, cataract, diplopia, late closure, retinal/macular burns, malignant glaucoma, sterile hypopyon, CME, pseudomembrane; possible further intervention." },
    { text: "Notes", style: "sectionHeader" },
    { text: "May require multiple sittings; some respond partially or not at all; glaucoma meds may continue/change post‑procedure." },
    { text: "Consent", style: "sectionHeader" },
    { text: `I, ${data.patientName || "______________"}, consent to ${data.eye || "right/left"} eye laser iridotomy.` },
    { text: "\nDeclaration by Doctor", style: "sectionHeader" },
    { text: "I have explained the procedure, risks, and answered questions." },
    ...footerArea(data),
  ];
}
function pterygiumBody(data) {
  return [
    commonHeader("CONSENT FOR PTERYGIUM SURGERY"),
    infoTable(data),
    { text: "Explanation", style: "sectionHeader" },
    { text: "Conjunctival fold encroaching on cornea to be surgically removed." },
    { text: "Key Points", style: "sectionHeader" },
    { ul: [
      "Corneal opacity may persist after surgery.",
      "Risk of recurrence; possible repeat surgery.",
      "Vision prognosis guarded due to astigmatism.",
      "Autoconjunctival graft may be required to prevent recurrence.",
      "Mitomycin C may be used; risk of scleral thinning discussed.",
      "Redness/irritation/watering may persist for days.",
      "Sutures may irritate; graft infection risk exists.",
      "Additional laser may be required for corneal opacity.",
      "Local anaesthesia/infiltration will be used.",
    ]},
    { text: "Consent", style: "sectionHeader" },
    { text: "I give free and voluntary consent to undergo pterygium excision." },
    { text: "\nDeclaration by Doctor", style: "sectionHeader" },
    { text: "I have explained the procedure, risks, and answered questions." },
    ...footerArea(data),
  ];
}
function syringingBody(data) {
  return [
    commonHeader("CONSENT FOR SYRINGING AND PROBING"),
    infoTable(data),
    { text: "Explanation", style: "sectionHeader" },
    { text: "Blocked tear drainage passage; a fine probe will be inserted under general anaesthesia to overcome the blockage." },
    { text: "Outcomes & Risks", style: "sectionHeader" },
    { ul: [
      "≈95% success in simple NLD blockages.",
      "May need repeat if not relieved.",
      "Complex obstruction/atresia may be found; further surgery may be required.",
      "Nasal bleeding can occur up to three days post‑op.",
      "Lid swelling can occur due to false passage/saline extravasation.",
    ]},
    { text: "Consent", style: "sectionHeader" },
    { text: "I consent to syringing and probing understanding the above." },
    { text: "\nDeclaration by Doctor", style: "sectionHeader" },
    { text: "I have explained the procedure, risks, and answered questions." },
    ...footerArea(data),
  ];
}

/* ========================
   New Consents (added)
   ======================== */
function trabeculectomyBody(data) {
  return [
    commonHeader("CONSENT FOR TRABECULECTOMY / NPGS / AB‑INTERNO GLAUCOMA SURGERY"),
    infoTable(data),
    { text: "Indications, Benefits & Alternatives", style: "sectionHeader" },
    { text: "This surgery aims to control intraocular pressure to reduce the risk of further glaucomatous damage. Alternatives include medications and laser treatment. Vision already lost cannot be restored." },
    { text: "Risks & Limitations", style: "sectionHeader" },
    { ul: [
      "Failure to adequately control pressure; need for additional procedures or medications",
      "Temporary decrease in vision; cataract progression",
      "Hypotony or hypertension requiring treatment",
      "Bleeding, infection, chronic inflammation/irritation",
      "Rarely, severe loss of vision or anaesthesia‑related complications",
    ]},
    { text: "Consent", style: "sectionHeader" },
    { text: `I authorize Dr. ${data.doctorName || "{{DOCTOR_NAME}}"} to perform the above glaucoma procedure on my ${data.eye || "left/right"} eye.` },
    ...footerArea(data),
  ];
}
function vitreoretinalBody(data) {
  return [
    commonHeader("CONSENT FOR VITREO‑RETINAL SURGERY"),
    infoTable(data),
    { text: "Proposed Treatment / Risks", style: "sectionHeader" },
    { text: "The proposed retinal procedure and its risks—failure to achieve intended result, retinal detachment, need for tamponade (gas/oil) with positioning requirements, delayed or guarded outcome, possible multiple surgeries, infection, bleeding, and rare severe complications—have been explained." },
    { text: "Consent", style: "sectionHeader" },
    { text: `I consent to vitreo‑retinal surgery as advised by Dr. ${data.doctorName || "{{DOCTOR_NAME}}"}.` },
    ...footerArea(data),
  ];
}
function yagCapsulotomyBody(data) {
  return [
    commonHeader("CONSENT FOR YAG CAPSULOTOMY"),
    infoTable(data),
    { text: "Explanation", style: "sectionHeader" },
    { text: "Posterior capsular opacification causes blurring; Nd‑YAG laser creates an opening to clear the visual axis." },
    { text: "Risks", style: "sectionHeader" },
    { text: "IOL pitting, transient IOP rise, inflammation, floaters, cystoid macular edema, and rare retinal detachment. Alternative is surgical capsulotomy." },
    { text: "Consent", style: "sectionHeader" },
    { text: `I, ${data.patientName || "______________"}, consent to undergo YAG capsulotomy on my ${data.eye || "left/right"} eye.` },
    ...footerArea(data),
  ];
}
function injectionProcedureBody(data) {
  const eyeLine = data.eye ? ` Eye: ${data.eye}.` : "";
  return [
    commonHeader("INFORMED CONSENT FOR INJECTION PROCEDURE"),
    infoTable(data),
    { text: "Proposed Procedure", style: "sectionHeader" },
    { text: `Intravitreal / peri‑ocular injection of ${data.drug || "________"} as advised.${eyeLine}` },
    { text: "Alternatives may include observation, lasers, or surgery.", margin: [0,2,0,0] },
    { text: "Risks include pain, inflammation, infection, IOP elevation, retinal tears/holes/detachments, and rare loss of vision/eye; unforeseen conditions may necessitate additional procedures.", margin: [0,2,0,0] },
    { text: "Consent", style: "sectionHeader" },
    { text: `I consent to the injection procedure as advised by Dr. ${data.doctorName || "{{DOCTOR_NAME}}"}.` },
    ...footerArea(data),
  ];
}
function photocoagulationLioBody(data) {
  return [
    commonHeader("LASER PHOTOCOAGULATION / LIO CONSENT"),
    infoTable(data),
    { text: "Indications", style: "sectionHeader" },
    { text: "Laser photocoagulation treats leaking/abnormal vessels or peripheral retinal pathologies. Focal laser seals specific leaks; PRP slows neovascularization. LIO treats peripheral retina for lesions/breaks and may reduce detachment risk." },
    { text: "Risks & Limitations", style: "sectionHeader" },
    { text: "Possible mild loss of central/night/peripheral vision; rare bleeding or tractional detachment; LIO‑specific risks include failure, bleeding, glaucoma, hypotony." },
    { text: "Consent", style: "sectionHeader" },
    { text: `I consent to the above laser treatment as advised by Dr. ${data.doctorName || "{{DOCTOR_NAME}}"}.` },
    ...footerArea(data),
  ];
}

/* ========================
   Certificates / Letters
   ======================== */
function attendantCertificateBody(data) {
  return [
    commonHeader("ATTENDANT CERTIFICATE"),
    { text: "TO WHOM IT MAY CONCERN", bold: true, alignment: "center", margin: [0,0,0,8] },
    { text:
      `This is to certify that Mr./Mrs./Miss ${data.attendantName || "________________"}, ` +
      `s/o / d/o / w/o ${data.attendantRelationLine || "________________"}, r/o ${data.attendantAddress || data.address || "________________"}, ` +
      `is attendant of the patient ${data.patientName || "________________"} bearing OPD/Reg. No. ${data.patientId || "________"}. ` +
      `The attendant needs to be present with the patient on regular follow‑up dates. It would be helpful if the employer can grant leave on the follow‑up days.`,
      style: "small", margin: [0,8,0,8]
    },
    { text: "For VisiCare Eye Centre\n\nDr. Rashim Mannan\nDr. Archna Mannan", style: "small" },
    ...footerArea(data),
  ];
}
function fitnessCertificateBody(data) {
  return [
    commonHeader("FITNESS CERTIFICATE"),
    { text: "TO WHOM IT MAY CONCERN", bold: true, alignment: "center", margin: [0,0,0,8] },
    { text:
      `This is to certify that Mr./Mrs. ${data.patientName || "________________"}, ` +
      `d/o / s/o / w/o ${data.guardian || "________________"}, r/o ${data.address || "________________"}, ` +
      `bearing Reg. No. ${data.patientId || "________"} has been under treatment since ${data.treatmentSince || "________"}. ` +
      `Following review on ${data.reviewDate || "________"}, he/she is now considered fit to resume daily duties.`,
      style: "small", margin: [0,8,0,8]
    },
    { text: "For VisiCare Eye Centre\n\nDr. Rashim Mannan\nDr. Archna Mannan", style: "small" },
    ...footerArea(data),
  ];
}
function leaveCertificateBody(data) {
  return [
    commonHeader("LEAVE CERTIFICATE"),
    { text: "TO WHOM IT MAY CONCERN", bold: true, alignment: "center", margin: [0,0,0,8] },
    { text:
      `This is to certify that Mr./Mrs. ${data.patientName || "________________"}, ` +
      `d/o / s/o / w/o ${data.guardian || "________________"}, r/o ${data.address || "________________"}, ` +
      `bearing Reg. No. ${data.patientId || "________"} has been under treatment since ${data.treatmentSince || "________"}, ` +
      `and is advised rest for a minimum of ${data.restDays || "____"} days, after which review will be done by the treating surgeon.`,
      style: "small", margin: [0,8,0,8]
    },
    { text: "For VisiCare Eye Centre\n\nDr. Rashim Mannan\nDr. Archna Mannan", style: "small" },
    ...footerArea(data),
  ];
}
// "Final" variant currently shares the same body text; replace if you prefer a different wording.
const leaveCertificateFinalBody = leaveCertificateBody;

function detailOfChargesBody(data) {
  const lines = [
    ["Admission Fees", data.chgAdmission || ""],
    ["IOL Power Calculations", data.chgIolPower || ""],
    ["Surgical Charges", data.chgSurgical || ""],
    ["OT Charges", data.chgOt || ""],
    ["Nursing/Assistant Charges", data.chgNursing || ""],
    ["Anesthesia Charges", data.chgAnesthesia || ""],
    ["Surgeon Charges", data.chgSurgeon || ""],
    ["Bed Charges", data.chgBed || ""],
  ];
  return [
    commonHeader("DETAIL OF CHARGES"),
    { columns: [
        { text: `Pat. Name ${data.patientName || "________________"}`, width: "*" },
        { text: `Reg. No. ${data.patientId || "________"}`, width: "auto" },
      ]},
    { columns: [
        { text: `Age/Sex ${data.ageSex || ""}`, width: "*" },
        { text: `Address ${data.address || ""}`, width: "auto" },
      ], margin: [0,0,0,6] },
    { text: `Diagnosis ${data.diagnosis || ""}` },
    { text: `Procedure ${data.procedure || ""}`, margin: [0,0,0,8] },
    {
      layout: "lightHorizontalLines",
      table: {
        widths: ["*","auto"],
        body: [
          ["Detail of Charges", "Amount (Rs.)"],
          ...lines.map(row => [row[0], row[1]]),
          ["Total Charges", data.chgTotal || ""],
        ]
      }
    },
    { text: `In words: Rs. ${data.chgInWords || ""}`, margin: [0,8,0,0], style: "small" },
    { text: "\nFor Visicare Eye Centre\n\nDr. Rashim Mannan\nDr. Archna Mannan", style: "small" },
    ...footerArea(data),
  ];
}

/* ========================
   Builder + Exports
   ======================== */
export function buildDocDefinition(formType, data) {
  const map = {
    // Existing
    cataract: cataractBody,
    avastin: avastinBody,
    iridotomy: iridotomyBody,
    pterygium: pterygiumBody,
    syringing: syringingBody,
    // New (consents)
    trabeculectomy: trabeculectomyBody,
    vitreoretinal: vitreoretinalBody,
    yag_capsulotomy: yagCapsulotomyBody,
    injection_procedure: injectionProcedureBody,
    photocoagulation_lio: photocoagulationLioBody,
    // Letters / Certificates
    attendant_certificate: attendantCertificateBody,
    fitness_certificate: fitnessCertificateBody,
    leave_certificate: leaveCertificateBody,
    leave_certificate_final: leaveCertificateFinalBody,
    detail_of_charges: detailOfChargesBody,
  };
  const fn = map[formType];
  if (!fn) return { content: [{ text: "Unknown form type", color: "red" }] };
  return { pageSize: "A4", pageMargins: [40,40,40,60], content: fn(data), styles, defaultStyle: { fontSize: 11 } };
}

export const CONSENT_TYPES = [
  // Existing
  { value: "cataract", label: "Cataract Surgery" },
  { value: "avastin", label: "Intravitreal Avastin" },
  { value: "iridotomy", label: "Laser Iridotomy" },
  { value: "pterygium", label: "Pterygium Surgery" },
  { value: "syringing", label: "Syringing & Probing" },
  // New (consents)
  { value: "trabeculectomy", label: "Glaucoma Surgery (Trabeculectomy/NPGS/Ab‑interno)" },
  { value: "vitreoretinal", label: "Vitreo‑Retinal Surgery" },
  { value: "yag_capsulotomy", label: "YAG Capsulotomy" },
  { value: "injection_procedure", label: "Injection Procedure" },
  { value: "photocoagulation_lio", label: "Laser Photocoagulation / LIO" },
  // Letters / Certificates
  { value: "attendant_certificate", label: "Attendant Certificate (Amritsar)" },
  { value: "fitness_certificate", label: "Fitness Certificate (Amritsar)" },
  { value: "leave_certificate", label: "Leave Certificate (Amritsar)" },
  { value: "leave_certificate_final", label: "Leave Certificate (Final)" },
  { value: "detail_of_charges", label: "Detail of Charges (Amritsar)" },
];

export const DEFAULT_FIELDS = [
  // Core patient info (shown for most forms)
  { name: "patientName", label: "Patient Name", required: true },
  { name: "ageSex", label: "Age/Sex", required: false },
  { name: "patientId", label: "Patient ID", required: false },
  { name: "date", label: "Date", required: true },
  { name: "guardian", label: "S/D/W of", required: false },
  { name: "address", label: "Address", required: false },
  { name: "phone", label: "Phone", required: false },
  { name: "doctorName", label: "Doctor Name", required: false },
  { name: "eye", label: "Eye (Left/Right)", required: false },
  { name: "language", label: "Language (for explanation)", required: false },
  { name: "eyeCondition", label: "Eye Condition (if any)", required: false },

  // Injection‑specific
  { name: "drug", label: "Drug (for Injection)", required: false },

  // Certificates
  { name: "treatmentSince", label: "Treatment Since (date)", required: false },
  { name: "reviewDate", label: "Review Date", required: false },
  { name: "restDays", label: "Rest Days (minimum)", required: false },

  // Attendant certificate fields
  { name: "attendantName", label: "Attendant Name", required: false },
  { name: "attendantRelationLine", label: "Relation line (s/d/w of)", required: false },
  { name: "attendantAddress", label: "Attendant Address", required: false },

  // Detail of charges
  { name: "diagnosis", label: "Diagnosis", required: false },
  { name: "procedure", label: "Procedure", required: false },
  { name: "chgAdmission", label: "Admission Fees (Rs.)", required: false },
  { name: "chgIolPower", label: "IOL Power Calculations (Rs.)", required: false },
  { name: "chgSurgical", label: "Surgical Charges (Rs.)", required: false },
  { name: "chgOt", label: "OT Charges (Rs.)", required: false },
  { name: "chgNursing", label: "Nursing/Assistant Charges (Rs.)", required: false },
  { name: "chgAnesthesia", label: "Anesthesia Charges (Rs.)", required: false },
  { name: "chgSurgeon", label: "Surgeon Charges (Rs.)", required: false },
  { name: "chgBed", label: "Bed Charges (Rs.)", required: false },
  { name: "chgTotal", label: "Total Charges (Rs.)", required: false },
  { name: "chgInWords", label: "Total (in words)", required: false },
];

// --- add near the bottom of consentTemplates.js ---

export const FIELDS_BY_FORM = {
  // Consents
  cataract: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName","eye","language","eyeCondition"],
  avastin: ["patientName","ageSex","patientId","date","guardian","address","phone","drug"],
  iridotomy: ["patientName","ageSex","patientId","date","guardian","address","phone","eye"],
  pterygium: ["patientName","ageSex","patientId","date","guardian","address","phone"],
  syringing: ["patientName","ageSex","patientId","date","guardian","address","phone"],
  trabeculectomy: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName","eye"],
  vitreoretinal: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName"],
  yag_capsulotomy: ["patientName","ageSex","patientId","date","guardian","address","phone","eye"],
  injection_procedure: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName","drug","eye"],
  photocoagulation_lio: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName"],

  // Certificates / Letters
  attendant_certificate: ["patientName","patientId","attendantName","attendantRelationLine","attendantAddress","address"],
  fitness_certificate: ["patientName","guardian","address","patientId","treatmentSince","reviewDate"],
  leave_certificate: ["patientName","guardian","address","patientId","treatmentSince","restDays"],
  leave_certificate_final: ["patientName","guardian","address","patientId","treatmentSince","restDays"],
  detail_of_charges: [
    "patientName","patientId","ageSex","address",
    "diagnosis","procedure",
    "chgAdmission","chgIolPower","chgSurgical","chgOt","chgNursing","chgAnesthesia","chgSurgeon","chgBed","chgTotal","chgInWords"
  ],
};

export function getFieldsFor(formType) {
  const names = FIELDS_BY_FORM[formType] || DEFAULT_FIELDS.map(f => f.name);
  const set = new Set(names);
  return DEFAULT_FIELDS.filter(f => set.has(f.name));
}

// Optional: use these in a dropdown
export const DOCTOR_OPTIONS = ["Dr. Rashim Mannan", "Dr. Archna Mannan"];

