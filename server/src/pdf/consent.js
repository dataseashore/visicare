// server/src/pdf/consent.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PdfPrinter from 'pdfmake';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* =====================================================================
   --- HELPERS (Common elements for all forms) ---
   ===================================================================== */

function createPrinter() {
  const fontsDir = path.resolve(__dirname, '../../fonts');
  const roboto = {
    normal: path.join(fontsDir, 'Roboto-Regular.ttf'),
    bold: path.join(fontsDir, 'Roboto-Medium.ttf'),
    italics: path.join(fontsDir, 'Roboto-Italic.ttf'),
    bolditalics: path.join(fontsDir, 'Roboto-MediumItalic.ttf')
  };
  try {
    fs.accessSync(roboto.normal);
    return { printer: new PdfPrinter({ Roboto: roboto }), family: 'Roboto' };
  } catch {
    const helv = {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    };
    return { printer: new PdfPrinter({ Helvetica: helv }), family: 'Helvetica' };
  }
}

const commonHeader = (title) => ({ text: title, style: 'title' });

const infoTable = (data) => ({
    table: {
        widths: ['auto', '*', 'auto', '*'],
        body: [
            ['Name of Patient', data.patientName || '..................', 'Age/Sex', data.ageSex || '..................'],
            ['Patient ID', data.patientId || '..................', 'Date', data.date || '..................'],
            ['Son/Daughter Of', data.guardian || '..................', 'Phone', data.phone || '..................'],
            ['Address', { text: data.address || '..................', colSpan: 3 }, {}, {}],
        ],
    },
    layout: 'lightHorizontalLines',
    margin: [0, 8, 0, 12],
});

const signatureArea = () => ([
    { text: '\n\n' },
    { text: 'Signature / Thumb Impression of Patient / Parent / Guardian: ...............................................................' },
    { text: 'Name: ..................................................   Relationship: ..........................   Date: ........................', margin: [0, 8, 0, 0] },
    { text: 'Address: ...........................................................................................................................................', margin: [0, 8, 0, 0] },
    { text: 'Phone (Off) ..........................   (Res) ..........................   (Mob) ..........................', margin: [0, 8, 0, 0] },
]);

const doctorDeclaration = (data) => ([
    { text: 'Declaration by Doctor', style: 'sectionHeader' },
    { text: 'I declare that I have explained the nature and consequences of the procedure to be performed and discussed the risks that particularly concern the patient. I have given the patient an opportunity to ask questions, and I have answered these.' },
    { text: '\n\n' },
    { columns: [
        { text: 'Doctor’s Signature: ....................................................' },
        { text: `Date: .................................`, alignment: 'right' },
    ]},
    { text: `Doctor’s Name: ${data.doctorName || '...........................................'}`, margin: [0, 8, 0, 0] },
]);

const witnessArea = () => ([
    { text: '\n\n' },
    {
        columns: [
            { text: 'Witness 1\n\nSignature: ..........................\n\nName: ..........................\n\nAddress: ..........................\n\nTel: ..........................' },
            { text: 'Witness 2\n\nSignature: ..........................\n\nName: ..........................\n\nAddress: ..........................\n\nTel: ..........................' },
        ]
    }
]);


/* =====================================================================
   --- INDIVIDUAL CONSENT FORM BODIES ---
   ===================================================================== */

function cataractBody(data) {
    return [
        commonHeader('CONSENT FOR CATARACT SURGERY WITH OR WITHOUT IMPLANT'),
        infoTable(data),
        { text: 'Introduction:', style: 'sectionHeader' },
        { text: 'A cataract is opacity of the lens. Cataract operation is indicated only when you cannot function adequately due to poor sight produced by the cataract. Maturity of cataract is no longer a criterion for surgery. The natural lens within your eye with a slight cataract, although not perfect, has distinct advantages over an artificial lens.\nIn giving permission for cataract extraction with / without implantation of an intraocular lens in my eye, I declare that I understand the following information:', margin: [0, 0, 0, 8] },
        {
            ol: [
                'Alternative Treatments: There are three methods of restoring vision after cataract surgery a) Cataract Spectacles b) Contact Lens c) Intraocular Lens. Cataract spectacles increase image size by 30%. They cannot be used if there is cataract in only one eye (the other is normal) because they may cause double vision. A contact lens increases image size by 8%. However, it is difficult to handle and may not be tolerated by everyone. Intraocular lens does not increase image size. It is surgically placed inside the eye permanently.',
                'An intraocular lens is implanted by surgery (not by laser). The implanted lens will be left in the eye permanently. At the time of surgery the doctor may decide not to implant an intraocular lens in the eye, if for any reason he feels the lens implantation is not indicated or may prove deleterious to the well being of the eye, even though permission may have been given to do so.',
                'Though the intraocular implant power is calculated by utilizing a computerised Biometer (A-scan), a small correction in the spectacles is to be considered inevitable postoperatively and this may be more in specific cases. An astigmatism (number with axis) which may reduce with time, is to be taken as inevitable and normal. Therefore, a small power is to be expected in the spectacles for distance and near for clear vision after the operation. In any case, the aim of cataract surgery is to remove the cloudy lens from the eye and replace it with a plastic lens and not to rid the patient of his spectacles.',
                'The calibre of vision obtained after a successful cataract surgery/lens implantation depends upon the retina behind. In an advanced cataract even with the most sophisticated instruments (Ultrasound Scan etc.), it is not possible to be certain that the retina inside is normal. Removal of cataract is like opening a door to a room. If the retina is normal, you will see well, but it is not possible in a majority of advanced cataract cases to ascertain the visual status of the retina before operation.',
                'With modern instrumentation and micro surgical techniques, the rate of complications in cataract surgery with/without intraocular lens implantation is very low. Complications usually can be managed by medical and/or surgical treatment. The chances of total loss of vision are less than 0.5%. However, the following complications can occur and are mentioned in standard text books of cataract and lens implantation surgery: It is possible that vision may drop after surgery due to thickening/opaquification of the posterior capsule. This is not a complication but sequelae to Extra Capsular Cataract Extraction. The condition is treated with the “Yag Laser”. Complications may include hemorrhage (bleeding), posterior capsule rupture, nucleus drop, vitreous loss, wound leakage, uveitis, corneal decompensation, glaucoma, cystoid macular oedema or retinal detachment. In addition, lens implantation may be complicated by severe reaction to the lens (Toxic Lens Syndrome) or dislocation of the lens. The implanted lens may have to be repositioned or removed surgically if it is likely to damage the eye. Though every effort is made to minimize the chances of infection, it cannot be eliminated altogether. Loss of vision is a risk common to any intraocular surgery. Although you may have opted for phacoemulsification surgery and the same may have been planned by your surgeon after preoperative examination, in any surgery phacoemulsification is found to be unsafe or not feasible, your surgeon will have the liberty to perform surgery by the conventional technique in the interest of patient safety.',
                'Complications of surgery in general: As the procedure is generally done under local anaesthesia the risk to life is less than 0.5%. Risk is greater in patients with Diabetes, Hypertension, Cardiac ailments and other systemic disorders & when surgery is performed under general anaesthesia. There is a possibility of drug reaction, brain damage or risk to life. Since it is impossible to state every complication that may occur as a result of surgery, the list of complications in this form is not exhaustive.'
            ]
        },
        { text: 'Consent for Operation', style: 'sectionHeader' },
        {
            ol: [
                `I hereby authorize Dr. ${data.doctorName || '..................'} and those whom he may designate as associates or assistants to perform cataract operation with an intraocular lens / without an intraocular lens / as a secondary procedure on my left / right eye. It has been explained to me that during the course of operation/procedure, unforeseen conditions may be revealed or encountered which necessitate surgical or medical procedures in addition to or different from those contemplated. I, therefore, further authorize the above-named Physician/Surgeon or his designates to perform such additional surgical or other procedures as he or they deem necessary or desirable.`,
                'The nature and purpose of the operation, the necessity thereof, the possible alternative methods of treatment of my condition have been fully explained to me and I understand the same.',
                'I am fully aware that the surgery is being performed in good faith and that no guarantee or assurance has been given as to the result that may be obtained.',
                'I consent to the administration of anaesthesia and to the use of such anaesthetics as may be deemed necessary or desirable.',
                'I further consent to the administration of such drugs or infusions deemed necessary in the judgement of the medical staff.',
                'I consent to the observing, photographing or televising of the procedure to be performed for medical, scientific or education purposes provided my identity is not revealed by the pictures or by descriptive text accompanying them.',
                'Any tissues or parts surgically removed may be disposed off by the institution in accordance with customary practice.'
            ]
        },
        { text: 'Informed Consent for Operation on Patients With Guarded / Poor Visual Prognosis', style: 'sectionHeader' },
        { text: 'I have been explained by the attending surgeon/Designated Assistant prior to the operation that visual prognosis after surgery is guarded/uncertain/poor/very poor. The reasons for this have been explained to me. The reasons are: (to be signed by the patient / person authorised to consent for the patient.) Trauma / Diabetic Retinopathy / Myopia / Glaucoma / Uveitis / Age Related Macular Degeneration / PVR / Complex Traction Retinal Detachment/Combined tractional rhegmatogenous retinal detachment / Dislocated lens or IOL / Endophthalmitis (Severe eye infection)' },
        { text: '\nI THE UNDERSIGNED (THE PATIENT OR NEAREST RELATIVE) HEREBY GIVE MY CONSENT FOR THE OPERATION OF LEFT EYE / RIGHT EYE WITH THE FULL KNOWLEDGE OF POSSIBLE COMPLICATIONS AND GUARDED / POOR VISUAL PROGNOSIS.' },
        { text: '\nI CERTIFY THAT I HAVE READ THIS INFORMED CONSENT / IT HAS BEEN READ OVER TO ME AND EXPLAINED TO ME IN MY MOTHER TONGUE AND ALL BLANKS OR STATEMENTS REQUIRING INSERTION OR COMPLETION WERE FILLED IN AND ANY INAPPLICABLE PARAGRAPHS STRICKEN OFF BEFORE I SIGNED. THE DOCTOR HAS ANSWERED ALL MY QUESTIONS TO MY SATISFACTION.' },
        ...signatureArea(),
        ...doctorDeclaration(data),
        ...witnessArea(),
    ];
}

function yagCapsulotomyBody(data) {
    return [
        commonHeader('CONSENT FOR YAG CAPSULOTOMY'),
        infoTable(data),
        { text: 'Posterior capsular opacification (PCO) is a condition which develops due to clouding of back membrane of the lens left behind following modern cataract surgery to support the intraocular lens. Such a membrane causes blurring and diminution of vision and occasionally streaks or haloes around light. Laser capsulotomy involves using Nd-Yag laser to make a central hole within the PCO when it is causing significant complaints to the patient thereby providing a clear central visual axis to the patient.' },
        { text: '\nComplications of the procedure include: Damage to IOL optic, IOL pitting, IOL subluxation, IOL dislocation, postoperative intraocular pressure elevation, new floaters/spots, cystoid macular edema, retinal swelling, retinal detachment and exacerbation of localized endophthalmitis. Additional medical/surgical intervention may be required for these.' },
        { text: '\nAlternative treatment options include surgical posterior capsulotomy whereby eye has to be opened to remove opacified posterior capsule.' },
        { text: `\nI, ${data.patientName || '........................................'} have been fully explained in the best understood language (....................) that I have RE/LE posterior capsular opacification and have to undergo right/left eye Yag laser posterior capsulotomy for the same. The details of the procedure and alternate treatments and their risks and benefits have been explained to my satisfaction. I hereby give my full, free and voluntary informed consent for a posterior capsulotomy in my right/left eye with the YAG laser.` },
        ...signatureArea(),
        ...doctorDeclaration(data),
        ...witnessArea(),
    ];
}

function injectionProcedureBody(data) {
    return [
        commonHeader('INFORMED CONSENT FOR INJECTION PROCEDURE'),
        infoTable(data),
        { text: 'Condition: The doctor above has explained to me that the following condition(s) exist in my case:', bold: true },
        // ... Table for conditions (visual representation)
        { text: 'Proposed Procedure(s): I understand that the procedure(s) proposed for evaluating and treating my condition is/are:', bold: true, margin: [0, 8, 0, 0] },
        // ... Table for procedures (visual representation)
        { text: 'Risks/Benefits of Proposed Procedure(s):', style: 'sectionHeader' },
        { text: 'a. Just as there may be benefits to the procedure(s) proposed, I also understand that medical and surgical procedures involve risks. These risks include allergic reaction, bleeding, blood clots, infections, adverse side effects of drugs, blindness, and even loss of bodily function or life, as well as risks of transfusion reactions and the transmission of infectious disease, including Hepatitis and Acquired Immune Deficiency Syndrome, from the administration of blood and/or blood components.' },
        { text: '\nb. I also realize that there are particular risks associated with the procedure(s) proposed for me and that these risks include, but are not limited to: Pain, Inflammation, Infection, Elevated Intraocular Pressure, Retinal Tears/Holes/Detachments, Loss of Vision, and Loss of Eye.' },
        { text: '\nComplications; Unforeseen Conditions; Results: I am aware that in the practice of medicine, other unexpected risks or complications not discussed may occur. I also understand that during the course of the proposed procedure(s) unforeseen conditions may be revealed requiring the performance of additional procedures, and I authorize such procedures to be performed. I further acknowledge that no guarantees or promises have been made to me concerning the results of any procedure or treatment.' },
        { text: '\nAcknowledgments: The available alternatives, some of which include: no treatment, laser procedures, intra/periocular injections, or incisional surgery , the potential benefits and risks of the proposed procedure(s), and the likely result without such treatment: loss of vision , have been explained to me. I understand what has been discussed with me as well as the contents of this consent form, and have been given the opportunity to ask questions and have received satisfactory answers.' },
        { text: '\nConsent to Procedure(s) and Treatment: Having read this form and talked with the physicians, my signature below acknowledges that: I voluntarily give my authorization and consent to the performance of the procedure(s) described above (including the administration of blood and disposal of tissue) by my physician and/or his/her associates assisted by hospital personnel and other trained persons as well as the presence of observers.' },
        ...signatureArea(),
        ...doctorDeclaration(data),
    ];
}

// ... Add similar detailed functions for all other consent forms ...
// - vitreoRetinalBody
// - pterygiumBody
// - laserPhotocoagulationBody
// - avastinBody
// - laserIridotomyBody
// - trabeculectomyBody
// - syringingBody

/* =====================================================================
   --- MAIN BUILDER AND EXPORT ---
   ===================================================================== */

export function buildConsentDocDefinition(formType, data) {
    const map = {
        cataract: cataractBody,
        yag_capsulotomy: yagCapsulotomyBody,
        injection_procedure: injectionProcedureBody,
        // vitreo_retinal: vitreoRetinalBody,
        // pterygium: pterygiumBody,
        // laser_photocoagulation: laserPhotocoagulationBody,
        // avastin: avastinBody,
        // laser_iridotomy: laserIridotomyBody,
        // trabeculectomy: trabeculectomyBody,
        // syringing: syringingBody,
        // Add other form types here
    };

    const bodyFn = map[String(formType).toLowerCase()];
    if (!bodyFn) {
        return { content: [{ text: `Unknown or unimplemented form type: ${formType}`, color: 'red', alignment: 'center' }] };
    }

    return {
        pageSize: 'A4',
        pageMargins: [40, 40, 40, 40],
        content: bodyFn(data),
        styles: {
            title: { fontSize: 16, bold: true, alignment: 'center', margin: [0, 0, 0, 8] },
            sectionHeader: { fontSize: 12, bold: true, margin: [0, 10, 0, 4] },
        },
        defaultStyle: { fontSize: 10, alignment: 'justify', lineHeight: 1.15 },
    };
}

export async function streamConsentPDF(res, opts = {}) {
  const { printer, family } = createPrinter();
  const dd = opts.docDefinition || buildDocDefinition(opts.formType, opts.data);

  if (!dd.defaultStyle) dd.defaultStyle = {};
  dd.defaultStyle.font = family;

  const pdfDoc = printer.createPdfKitDocument(dd);
  pdfDoc.pipe(res);
  pdfDoc.end();
  await new Promise(r => res.on('finish', r));
}