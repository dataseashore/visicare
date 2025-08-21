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
  header("CONSENT FOR PTERYGIUM SURGERY"),
  info(data),
  { text: "Explanation", style: "sectionHeader" },
  { text: "Surgical removal of conjunctival fold encroaching on cornea." },
  { text: "Key Points", style: "sectionHeader" },
  { ul: [
    "Corneal opacity may persist.",
    "Risk of recurrence; may need repeat surgery.",
    "Vision prognosis guarded due to astigmatism.",
    "Autoconjunctival graft may be required to prevent recurrence.",
    "Mitomycin C may be used; risk of scleral thinning discussed.",
    "Redness/irritation/watering may persist for days.",
    "Sutures may irritate; graft infection risk exists.",
    "Additional laser may be required for corneal opacity.",
    "Local anaesthesia/infiltration will be used.",
  ]},
  { text: "Consent", style: "sectionHeader" },
  { text: "I consent to pterygium excision." },
  ...footer()
]; })(); 
  return { pageSize: "A4", pageMargins: [40,40,40,60], content, styles, defaultStyle: { fontSize: 11 } };
}
