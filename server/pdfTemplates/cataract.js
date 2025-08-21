export function generate(data) {
  const header = (title) => ({ text: title, style: "title", margin: [0,0,0,6] });
  const info = (d) => ({ layout: "lightHorizontalLines", table: {
      widths: ["auto","*","auto","*"],
      body: [
        ["Name of Patient", d.patientName || "", "Age/Sex", d.ageSex || ""],
        ["Patient ID", d.patientId || "", "Date", d.date || ""],
        ["S/D/W of", d.guardian || "", "Phone", d.phone || ""],
        [{ text: "Address", colSpan: 1 }, d.address || "", "", ""],
      ],
    }, margin: [0,0,0,10] });
  const styles = { title: { fontSize: 16, bold: true, alignment: "center" }, sectionHeader: { bold: true, margin: [0,8,0,4] } };
  const footer = () => ([
    { text: "\n\n", margin: [0,4] },
    { columns: [ { width: "*", text: "Signature/Thumb Impression (Patient)\n\n\n", alignment: "left" }, { width: "*", text: "" }, { width: "*", text: "" } ] }
  ]);
  const content = (function() { return [
  header("CONSENT FOR CATARACT SURGERY WITH OR WITHOUT IMPLANT"),
  info(data),
  { text: "Introduction :", style: "sectionHeader" },
  { text: "A cataract is opacity of the lens. Cataract operation is indicated only when you cannot function adequately due to poor sight produced by the cataract. Maturity of cataract is no longer a criterion for surgery. The natural lens within your eye with a slight cataract, although not perfect, has distinct advantages over an artificial lens." },
  { text: "In giving permission for cataract extraction with / without implantation of an intraocular lens in my eye, I declare that I understand the following information:", margin: [0,6,0,0] },
  { ol: [
    "Alternative Treatments: (a) Cataract Spectacles (b) Contact Lens (c) Intraocular Lens. Spectacles ~30% magnification, contacts ~8%; IOL permanent and no magnification.",
    "IOL is implanted by surgery (not laser) and may be omitted intra‑op if unsafe.",
    "IOL power by biometry; spectacles may still be needed; astigmatism possible.",
    "Final vision depends on retina; advanced cataract may obscure pre‑op assessment.",
    "Possible issues: PCO (YAG), hemorrhage, PCR, nucleus drop, vitreous loss, wound leak, uveitis, corneal decompensation, glaucoma, CME, RD, TASS, IOL dislocation, infection, vision loss; technique may convert if phaco unsafe.",
  ], margin: [0,4,0,4] },
  { text: "General anaesthesia/systemic risks may exist.", margin: [0,0,0,8] },
  { text: "Consent for Operation", style: "sectionHeader" },
  { ol: [
    `I authorize Dr. ${data.doctorName || "{{DOCTOR_NAME}}"} to perform cataract surgery with/without IOL on my ${data.eye || "left/right"} eye and additional procedures if necessary.`,
    "Nature, purpose, necessity, and alternatives have been explained and understood.",
    "No guarantee of specific results has been given.",
    "I consent to anaesthesia and necessary drugs/infusions.",
    "I consent to observation/photography without revealing identity.",
    "Excised tissues may be disposed per custom."
  ]},
  { text: "\nDeclaration by Doctor", style: "sectionHeader" },
  { text: `I have explained the procedure, risks, and answered questions. Doctor: ${data.doctorName || "{{DOCTOR_NAME}}"}` },
  ...footer()
]; })(); 
  return { pageSize: "A4", pageMargins: [40,40,40,60], content, styles, defaultStyle: { fontSize: 11 } };
}
