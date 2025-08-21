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
  header("CONSENT FOR INTRA-VITREAL INJECTION OF AVASTIN"),
  info(data),
  { text: "Possible Benefits and 'Off‑Label' Status", style: "sectionHeader" },
  { text: "Avastin™ is FDA‑approved for metastatic colorectal cancer; used off‑label in eyes (AMD/macular edema) due to VEGF evidence." },
  { text: "Possible Limitations", style: "sectionHeader" },
  { text: "Goal is to prevent further loss; may not restore lost vision." },
  { text: "Alternatives", style: "sectionHeader" },
  { text: "Visudyne™, Macugen™, Lucentis™, and off‑label intravitreal triamcinolone." },
  { text: "Systemic Complications Context", style: "sectionHeader" },
  { text: "High‑dose systemic Avastin™ linked to GI perforation, wound issues, hemorrhage, thromboembolism, HTN, proteinuria, CHF; ocular dosing is far lower." },
  { text: "Known Ocular Risks", style: "sectionHeader" },
  { ul: ["Retinal detachment","Cataract formation","Glaucoma","Hypotony","Infection (endophthalmitis)"] },
  { text: "Patient Responsibilities", style: "sectionHeader" },
  { text: "Report ocular/systemic alarming symptoms promptly and keep follow‑ups." },
  { text: "Consent", style: "sectionHeader" },
  { text: "I understand the off‑label nature and consent to intravitreal Avastin™ as needed." },
  ...footer()
]; })(); 
  return { pageSize: "A4", pageMargins: [40,40,40,60], content, styles, defaultStyle: { fontSize: 11 } };
}
