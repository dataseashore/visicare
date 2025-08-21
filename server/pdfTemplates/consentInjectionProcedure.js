import { buildHeader } from "./common";
export default function buildConsentInjectionProcedure(data = {}) {
  return {
    content: [
      buildHeader("INFORMED CONSENT FOR INJECTION PROCEDURE", data),
      { text: `I, ${data.patientName || "________"}, consent to receive intra‑ocular / peri‑ocular injection of ${data.drug || "________"} as advised by Dr. ${data.doctor || "________"}. I understand risks including pain, inflammation, infection, raised IOP, retinal tears/holes/detachment, and rare loss of vision/eye.`, margin: [0, 16, 0, 0] },
      { text: "Patient / Guardian Signature: ____________________", margin: [0, 40, 0, 0] },
      { text: "Doctor Signature: ____________________", margin: [0, 20, 0, 0] }
    ]
  };
}