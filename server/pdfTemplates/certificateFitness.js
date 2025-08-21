import { buildHeader } from "./common";
export default function buildCertificateFitness(data = {}) {
  return {
    content: [
      buildHeader("FITNESS CERTIFICATE", data),
      { text: `This is to certify that ${data.patientName || "________"} has been examined and is found medically fit to resume normal duties from ${data.date || "________"}.`, margin: [0, 20, 0, 0] },
      { text: "Doctor's Signature: ____________________", margin: [0, 40, 0, 0] }
    ]
  };
}