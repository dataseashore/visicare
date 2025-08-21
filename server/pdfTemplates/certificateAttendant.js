import { buildHeader } from "./common";
export default function buildCertificateAttendant(data = {}) {
  return {
    content: [
      buildHeader("ATTENDANT CERTIFICATE", data),
      { text: `This is to certify that ${data.attendantName || "________"}, s/d/w of ${data.relation || "________"}, residing at ${data.address || "________"}, is the attendant of patient ${data.patientName || "________"} and is required to accompany the patient during treatment and follow‑up.`, margin: [0, 20, 0, 0] },
      { text: "Authorized Signatory: ____________________", margin: [0, 40, 0, 0] }
    ]
  };
}