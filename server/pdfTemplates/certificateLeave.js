import { buildHeader } from "./common";
export default function buildCertificateLeave(data = {}) {
  return {
    content: [
      buildHeader("LEAVE CERTIFICATE", data),
      { text: `This is to certify that ${data.patientName || "________"} was under treatment from ${data.leaveFrom || "____"} to ${data.leaveTo || "____"} and is advised rest as per medical opinion.`, margin: [0, 20, 0, 0] },
      { text: "Doctor's Signature: ____________________", margin: [0, 40, 0, 0] }
    ]
  };
}