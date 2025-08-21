import { buildHeader } from "./common";
export default function buildCertificateDetailOfCharges(data = {}) {
  return {
    content: [
      buildHeader("DETAIL OF CHARGES", data),
      {
        table: {
          widths: ["*", "auto"],
          body: [
            ["Admission Charge", data.admissionCharge || ""],
            ["IOL Power", data.iolPower || ""],
            ["Surgical Charge", data.surgicalCharge || ""],
            ["OT Charge", data.otCharge || ""],
            ["Nursing Charge", data.nursingCharge || ""],
            ["Anesthesia Charge", data.anesthesiaCharge || ""],
            ["Surgeon Charge", data.surgeonCharge || ""],
            ["Bed Charge", data.bedCharge || ""],
            ["Total", data.total || ""],
            ["Total (in words)", data.totalInWords || ""],
          ]
        },
        margin: [0, 20, 0, 0]
      },
      { text: "Authorized Signatory: ____________________", margin: [0, 40, 0, 0] }
    ]
  };
}