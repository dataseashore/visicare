import { buildHeader } from "./common";
export default function buildConsentTrabeculectomy(data = {}) {
  return {
    content: [
      buildHeader("CONSENT FOR TRABECULECTOMY / NPGS / AB-INTERNO GLAUCOMA SURGERY", data),
      { text: `I, ${data.patientName || "________"}, aged ${data.age || "___"} years, authorize Dr. ${data.doctor || "________"} to perform Trabeculectomy / Non‑penetrating Glaucoma Surgery / Ab‑interno procedure for the management of glaucoma. Procedure details, alternatives and risks have been explained to me.`, margin: [0, 16, 0, 0] },
      { text: "Patient / Guardian Signature: ____________________", margin: [0, 40, 0, 0] },
      { text: "Doctor Signature: ____________________", margin: [0, 20, 0, 0] }
    ]
  };
}