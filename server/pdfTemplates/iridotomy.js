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
  header("CONSENT FOR LASER IRIDOTOMY"),
  info(data),
  { text: "About the Procedure", style: "sectionHeader" },
  { text: "Laser creates a small iris hole to improve aqueous flow; helps IOP control and reduces synechiae risk." },
  { text: "Risks", style: "sectionHeader" },
  { text: "Transient blur, IOP spike, uveitis, pupillary distortion, corneal defects/burns, bleeding/hyphaema, cataract, diplopia, late closure, retinal/macular burns, malignant glaucoma, sterile hypopyon, CME, pseudomembrane." },
  { text: "Notes", style: "sectionHeader" },
  { text: "May need multiple sittings; variable response; glaucoma meds may continue/change." },
  { text: "Consent", style: "sectionHeader" },
  { text: `I, ${data.patientName || "______________"}, consent to ${data.eye || "right/left"} eye laser iridotomy.` },
  ...footer()
]; })(); 
  return { pageSize: "A4", pageMargins: [40,40,40,60], content, styles, defaultStyle: { fontSize: 11 } };
}
