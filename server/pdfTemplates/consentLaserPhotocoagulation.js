import { buildHeader } from "./common";
export default function buildConsentLaserPhotocoagulation(data = {}) {
  return {
    content: [
      buildHeader("CONSENT FOR LASER PHOTOCOAGULATION / LIO", data),
      { text: `I, ${data.patientName || "________"}, consent to undergo retinal laser photocoagulation / LIO for the indicated retinal condition. I understand risks including mild reduction of central/night/peripheral vision, need for additional sessions, bleeding, or tractional detachment.`, margin: [0, 16, 0, 0] },
      { text: "Patient / Guardian Signature: ____________________", margin: [0, 40, 0, 0] },
      { text: "Doctor Signature: ____________________", margin: [0, 20, 0, 0] }
    ]
  };
}