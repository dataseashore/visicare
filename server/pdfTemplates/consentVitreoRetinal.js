import { buildHeader } from "./common";
export default function buildConsentVitreoRetinal(data = {}) {
  return {
    content: [
      buildHeader("CONSENT FOR VITREO‑RETINAL SURGERY", data),
      { text: `I, ${data.patientName || "________"}, understand the nature and risks of vitreo‑retinal surgery including infection, bleeding, retinal detachment, cataract progression, raised eye pressure, need for positioning, possibility of multiple surgeries, and rare severe loss of vision.`, margin: [0, 16, 0, 0] },
      { text: "Patient / Guardian Signature: ____________________", margin: [0, 40, 0, 0] },
      { text: "Doctor Signature: ____________________", margin: [0, 20, 0, 0] }
    ]
  };
}