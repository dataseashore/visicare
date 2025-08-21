import { buildHeader } from "./common";
export default function buildConsentYAGCapsulotomy(data = {}) {
  return {
    content: [
      buildHeader("CONSENT FOR YAG CAPSULOTOMY", data),
      { text: `I, ${data.patientName || "________"}, consent to Nd‑YAG laser capsulotomy for posterior capsule opacification. I have been explained the procedure, benefits and risks including transient IOP rise, inflammation, floaters, IOL pitting, cystoid macular edema, and rare retinal detachment.`, margin: [0, 16, 0, 0] },
      { text: "Patient / Guardian Signature: ____________________", margin: [0, 40, 0, 0] },
      { text: "Doctor Signature: ____________________", margin: [0, 20, 0, 0] }
    ]
  };
}