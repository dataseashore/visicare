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
  header("CONSENT FOR SYRINGING AND PROBING"),
  info(data),
  { text: "Explanation", style: "sectionHeader" },
  { text: "Blocked tear duct; probe insertion under general anaesthesia to overcome blockage." },
  { text: "Outcomes & Risks", style: "sectionHeader" },
  { ul: [
    "≈95% success in simple NLD blockages.",
    "May need repeat if not relieved.",
    "Complex obstruction/atresia may be found; further surgery may be required.",
    "Nasal bleeding up to three days post‑op.",
    "Lid swelling due to false passage/saline extravasation.",
  ]},
  { text: "Consent", style: "sectionHeader" },
  { text: "I consent to syringing and probing understanding the above." },
  ...footer()
]; })(); 
  return { pageSize: "A4", pageMargins: [40,40,40,60], content, styles, defaultStyle: { fontSize: 11 } };
}
