// /src/utils/consentTemplates.js
/* eslint-disable */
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
const styles = { title: { fontSize: 16, bold: true, alignment: "center" }, sectionHeader: { bold: true, margin: [0, 8, 0, 4] }, small: { fontSize: 9 } };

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
export function buildDocDefinition(formType, data) {
  const map = { cataract: cataractBody, avastin: avastinBody, iridotomy: iridotomyBody, pterygium: pterygiumBody, syringing: syringingBody };
  const fn = map[formType];
  if (!fn) return { content: [{ text: "Unknown form type", color: "red" }] };
  return { pageSize: "A4", pageMargins: [40,40,40,60], content: fn(data), styles, defaultStyle: { fontSize: 11 } };
}
export const CONSENT_TYPES = [
  { value: "cataract", label: "Cataract Surgery" },
  { value: "avastin", label: "Intravitreal Avastin" },
  { value: "iridotomy", label: "Laser Iridotomy" },
  { value: "pterygium", label: "Pterygium Surgery" },
  { value: "syringing", label: "Syringing & Probing" },
];
export const DEFAULT_FIELDS = [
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
];
