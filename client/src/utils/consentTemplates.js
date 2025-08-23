// /src/utils/consentTemplates.js
/* eslint-disable */

// Helpers
const commonHeader = (title) => ({ text: title, style: "title", margin: [0, 0, 0, 6] });
const footer = () => ([ { text: "Signature / Thumb Impression of Patient / Parent / Guardian: .................................", margin: [0, 20, 0, 0] }, { text: "Name: .................... Relationship: .................... Date: ....................", margin: [0, 8, 0, 0] }, { text: "Address: .................................................................................", margin: [0, 8, 0, 0] }, { text: "Phone (Off) ............ (Res) ............ (Mob) ............ ", margin: [0, 8, 0, 0] } ]);
const doctorDeclaration = (d) => ([{ text: "Declaration by Doctor", style: "sectionHeader" }, { text: "I declare that I have explained the nature and consequences of the procedure to be performed and discussed the risks that particularly concern the patient. I have given the patient an opportunity to ask questions, and I have answered these." }, { text: ['\nDoctor’s Signature: .................................\nDoctor’s Name: ', { text: d.doctorName || ".................................", bold: true }], margin: [0, 20, 0, 0] }]);
const witness = () => ([ { columns: [{ text: 'Witness 1: .................... Signature: ....................\nAddress: .................................................\nTel: ....................' }, { text: 'Witness 2: .................... Signature: ....................\nAddress: .................................................\nTel: ....................' }], margin: [0, 20, 0, 0] } ]);
const info = (d) => ({ layout: "lightHorizontalLines", table: { widths: ["auto","*","auto","*"], body: [ ["Name of Patient", d.patientName || ""], ["Age/Sex", d.ageSex || ""], ["Patient ID", d.patientId || ""], ["Date", d.date || ""], ["Son/Daughter Of", d.guardian || ""], ["Phone", d.phone || ""], ["Address", d.address || ""] ] }, margin: [0, 8, 0, 12] });
const infoTable = data => ({ layout: "lightHorizontalLines", table: { widths: ["auto", "*", "auto", "*"], body: [["Name of Patient", data.patientName || "", "Age/Sex", data.ageSex || ""], ["Patient ID", data.patientId || "", "Date", data.date || ""], ["S/D/W of", data.guardian || "", "Phone", data.phone || ""], [{ text: "Address", colSpan: 1 }, data.address || "", "", ""]] }, margin: [0, 0, 0, 10] });
const footerArea = data => ([{ text: "\n\n", margin: [0, 4] }, { columns: [{ width: "*", text: "Signature/Thumb Impression (Patient)\n\n\n", alignment: "left" }, { width: "*", text: "", alignment: "center" }, { width: "*", text: "", alignment: "right" }] }]);
const styles = { title: { fontSize: 16, bold: true, alignment: "center" }, sectionHeader: { bold: true, margin: [0, 8, 0, 4] }, small: { fontSize: 9 } };


/* ========================
   Existing Consents
   ======================== */
function cataractBody(data) {
  return [
    commonHeader("CONSENT FOR CATARACT SURGERY WITH OR WITHOUT IMPLANT"),
    infoTable(data),
    { text: "Introduction :", style: "sectionHeader" },
    { text: "A cataract is opacity of the lens. Cataract operation is indicated only when you cannot function adequately due to poor sight produced by the cataract. Maturity of cataract is no longer a criterion for surgery. The natural lens within your eye with a slight cataract, although not perfect, has distinct advantages over an artificial lens." },
    { text: "In giving permission for cataract extraction with / without implantation of an intraocular lens in my eye, I declare that I understand the following information:" },
    { ol: [
      "Alternative Treatments: There are three methods of restoring vision after cataract surgery\na) Cataract Spectacles b) Contact Lens c) Intraocular Lens\nCataract spectacles increase image size by 30%. They cannot be used if there is cataract in only one eye (the other is normal) because they may cause double vision. A contact lens increases image size by 8%. However, it is difficult to handle and may not be tolerated by everyone. Intraocular lens does not increase image size. It is surgically placed inside the eye permanently.",
      "An intraocular lens is implanted by surgery (not by laser). The implanted lens will be left in the eye permanently. At the time of surgery the doctor may decide not to implant an intraocular lens in the eye, if for any reason he feels the lens implantation is not indicated or may prove deleterious to the well being of the eye, even though permission may have been given to do so.",
      "Though the intraocular implant power is calculated by utilizing a computerised Biometer (A-scan), a small correction in the spectacles is to be considered inevitable postoperatively and this may be more in specific cases. An astigmatism (number with axis) which may reduce with time, is to be taken as inevitable and normal. Therefore, a small power is to be expected in the spectacles for distance and near for clear vision after the operation. In any case, the aim of cataract surgery is to remove the cloudy lens from the eye and replace it with a plastic lens and not to rid the patient of his spectacles.",
      "The calibre of vision obtained after a successful cataract surgery/lens implantation depends upon the retina behind. In an advanced cataract even with the most sophisticated instruments (Ultrasound Scan etc.), it is not possible to be certain that the retina inside is normal. Removal of cataract is like opening a door to a room. If the retina is normal, you will see well, but it is not possible in a majority of advanced cataract cases to ascertain the visual status of the retina before operation.",
      "With modern instrumentation and micro surgical techniques, the rate of complications in cataract surgery with/without intraocular lens implantation is very low. Complications usually can be managed by medical and/or surgical treatment. The chances of total loss of vision are less than 0.5%. However, the following complications can occur and are mentioned in standard text books of cataract and lens implantation surgery:\n- Posterior capsule thickening (Yag Laser treatable)\n- Hemorrhage\n- Posterior capsule rupture, nucleus drop, vitreous loss\n- Wound leakage, uveitis, glaucoma, corneal decompensation\n- Cystoid macular edema or retinal detachment\n- Toxic Lens Syndrome or lens dislocation\n- Infection (even with precautions)\n- Need to switch to conventional technique if phacoemulsification not feasible",
    ]},
    { text: "Complications of surgery in general: As the procedure is generally done under local anaesthesia the risk to life is less than 0.5%. Risk is greater in patients with Diabetes, Hypertension, Cardiac ailments and other systemic disorders & when surgery is performed under general anaesthesia. There is a possibility of drug reaction, brain damage or risk to life." },
    { text: "Consent for Operation", style: "sectionHeader" },
    { ol: [
      `I hereby authorize Dr. ${data.doctorName || "{{DOCTOR_NAME}}" } and those whom he may designate as associates or assistants to perform cataract operation with an intraocular lens / without an intraocular lens / as a secondary procedure on my ${data.eye || "left/right"} eye.`,
      "It has been explained to me that during the course of operation/procedure, unforeseen conditions may be revealed or encountered which necessitate surgical or medical procedures in addition to or different from those contemplated. I, therefore, further authorize the above-named Physician/Surgeon or his designates to perform such additional surgical or other procedures as he or they deem necessary or desirable.",
      "The nature and purpose of the operation, the necessity thereof, the possible alternative methods of treatment of my condition have been fully explained to me and I understand the same.",
      "I am fully aware that the surgery is being performed in good faith and that no guarantee or assurance has been given as to the result that may be obtained.",
      "I consent to the administration of anaesthesia and to the use of such anaesthetics as may be deemed necessary or desirable.",
      "I further consent to the administration of such drugs or infusions deemed necessary in the judgement of the medical staff.",
      "I consent to the observing, photographing or televising of the procedure to be performed for medical, scientific or education purposes provided my identity is not revealed by the pictures or by descriptive text accompanying them.",
      "Any tissues or parts surgically removed may be disposed off by the institution in accordance with customary practice."
    ]},
   
    { text: "Informed Consent for Operation on Patients With Guarded / Poor Visual Prognosis", style: "sectionHeader" },
    { text: "I have been explained by the attending surgeon/Designated Assistant prior to the operation that visual prognosis after surgery is guarded/uncertain/poor/very poor. The reasons for this have been explained to me. The reasons are: Trauma / Diabetic Retinopathy / Myopia / Glaucoma / Uveitis / Age Related Macular Degeneration / PVR / Complex Traction Retinal Detachment/Combined tractional rhegmatogenous retinal detachment / Dislocated lens or IOL / Endophthalmitis (Severe eye infection)" },
    { text: "\n" },
    { text: `I THE UNDERSIGNED (THE PATIENT OR NEAREST RELATIVE) HEREBY GIVE MY CONSENT FOR THE OPERATION OF ${data.eye || "LEFT EYE / RIGHT EYE"} WITH THE FULL KNOWLEDGE OF POSSIBLE COMPLICATIONS AND GUARDED / POOR VISUAL PROGNOSIS.` },
    { text: "I CERTIFY THAT I HAVE READ THIS INFORMED CONSENT / IT HAS BEEN READ OVER TO ME AND EXPLAINED TO ME IN MY MOTHER TONGUE AND ALL BLANKS OR STATEMENTS REQUIRING INSERTION OR COMPLETION WERE FILLED IN AND ANY INAPPLICABLE PARAGRAPHS STRICKEN OFF BEFORE I SIGNED. THE DOCTOR HAS ANSWERED ALL MY QUESTIONS TO MY SATISFACTION." },
    ...footer(),
    { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}

function avastinBody(data) {
  return [
    commonHeader("CONSENT FOR INTRA-VITREAL INJECTION OF AVASTIN"),
    infoTable(data),
    { text: "Possible Benefits and “Off-Label” Status", style: "sectionHeader" },
    { text: "Avastin™ was not initially developed to treat your eye condition. Based upon the results of clinical trials that demonstrated its safety and effectiveness, Avastin™ was approved by the Food and Drug Administration (FDA) for the treatment of metastatic colorectal cancer. Once a device or medication is approved by the FDA, physicians may use it “off-label” for other purposes if they are well-informed about the product, base its use on firm scientific method and sound medical evidence, and maintain records of its use and effects. Ophthalmologists are using Avastin™ “off-label” to treat AMD and similar conditions since research indicates that VEGF is one of the causes for the growth of the abnormal vessels that cause these conditions. Some patients treated with Avastin™ had less fluid and more normal-appearing maculas, and their vision improved. Avastin™ is also used, therefore, to treat macular edema, or swelling of the macula. Recently, a medication similar in function and designed for intravitreal administration was approved by the FDA for the treatment of AMD." },
    { text: "Possible Limitations", style: "sectionHeader" },
    { text: "The goal of treatment is to prevent further loss of vision. Although some patients have regained vision, the medication may not restore vision that has already been lost, and may not ultimately prevent further loss of vision caused by the disease." },
    { text: "Alternatives", style: "sectionHeader" },
    { text: "You do not have to receive treatment for your condition, although without treatment, these diseases can lead to further vision loss and blindness, sometimes very quickly. Other forms of treatment are available. At present, there are three FDA-approved treatments for neovascular age-related macular degeneration. Photodynamic therapy with a drug called Visudyne™ and injection into the eye of a drug called Macugen™. Lucentis™ is similar to Avastin™. In addition to the FDA-approved medications, some ophthalmologists use intravitreal triamcinolone — “off-label” — to treat eye conditions like yours." },
    { text: "Complications when Avastin™ is given to patients with cancer", style: "sectionHeader" },
    { text: "When Avastin™ is given to patients with metastatic colorectal cancer, some patients experienced gastrointestinal perforations or wound healing complications, hemorrhage, arterial thromboembolic events (such as stroke or heart attack), hypertension, proteinuria, and congestive heart failure. Patients who experienced these complications not only had metastatic colon cancer, but were also given 400 times the dose you will be given, at more frequent intervals, and in a way (through an intravenous infusion) that spread the drug throughout their bodies." },
    { text: "Risk when Avastin™ is given to treat patients with eye conditions", style: "sectionHeader" },
    { text: "The risk of these complications for patients with eye conditions is low. Patients receiving Avastin™ for eye conditions are healthier than the cancer patients, and receive a significantly small dose, delivered only to the cavity of their eye. While there are no FDA-approved studies about the use of Avastin™ in the eye that prove it is safe and effective, Lucentis™, a similar drug, was recently approved for AMD. In published reports of patients who received Avastin™ injections and followed with an intravenous infusion reportedly and no adverse safety issues were observed. Another study of patients treated like you will be with intravitreal Avastin™ did not have these deaths or other serious problems seen in the metastatic cancer patients. However, the benefits and risks of intravitreal Avastin™ for eye conditions are not yet fully known. In addition, whenever a medication is used in a large number of patients, a small number of coincidental life-threatening problems may occur that have no relationship to the treatment. For example, patients with diabetes are already at increased risk for heart attacks and strokes. If one of these patients being treated with Avastin™ suffers a heart attack or stroke, it may be caused by the diabetes and not the Avastin™ treatment." },
    { text: "Known risks of intravitreal eye injections", style: "sectionHeader" },
    { text: "Your condition may not get better or may become worse. Any or all of these complications may cause decreased vision and/or have a possibility of causing blindness. Additional procedures may be needed to treat these complications. Possible complications and side effects of the procedure and administration of Avastin™ include but are not limited to:", ul: ["Retinal detachment", "Cataract formation", "Glaucoma", "Hypotony (reduced eye pressure)", "Infection (endophthalmitis)"], margin: [0, 5, 0, 5] },
    { text: "Any of these rare complications may lead to severe, permanent loss of vision." },
    { text: "Patient Responsibilities", style: "sectionHeader" },
    { ul: [
        "I will immediately contact my doctor if any of the following signs of infection or other complications develop: pain, blurry or decreased vision, sensitivity to light, redness of the eye, or discharge from the eye.",
        "I will keep all post-injection appointments so my doctor can check for complications.",
        "Although the likelihood of serious complications affecting other organs of my body is low, I will immediately contact my physician if I experience abdominal pain associated with constipation & vomiting, abnormal bleeding, chest pain, severe headache, slurred speech, or weakness on one side of the body. As soon as possible, I will also notify the treating ophthalmologist of these problems.",
        "I will inform any other surgeon that I am on a medication that needs to be stopped before I can have surgery.",
      ], margin: [0, 5, 0, 5] },
    { text: "Patient Consent", style: "sectionHeader" },
    { text: "The above explanation has been read by/to me. The nature of my eye condition has been explained to me and the proposed treatment has been described. The risks, benefits, alternatives, and limitations of the treatment have been discussed with me. All my questions have been answered. I understand that Avastin™ was approved by the FDA for the treatment of metastatic colorectal cancer, and has not been approved for the treatment of eye conditions. Nevertheless, I wish to be treated with Avastin™, and I am willing to accept the potential risks that my physician has discussed with me. I hereby authorize the treating eye-surgeon to administer the intravitreal Avastin™ in my affected eye as needed. This consent will be valid until I revoke it or my condition changes to the point that the risks and benefits of this medication for me are significantly different." },
    ...footer(),
         { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}

function iridotomyBody(data) {
  return [
    commonHeader("CONSENT FOR LASER IRIDOTOMY"),
    infoTable(data),
    { text: "Laser iridotomy is a procedure used for patients with narrow angle glaucoma in which a laser is used to make a small hole in the iris (colored part of the eye) to allow free movement of fluid from posterior to anterior chamber of the eye which might help to control the intraocular pressure and hopefully prevent scar formation between the iris and cornea which can check progression of the glaucoma." },
    { text: "\n" },
    { text: "Risks associated with this procedure include transient blurring of vision, post laser IOP spike, anterior uveitis, pupillary distortion, corneal epithelial defects and corneal burns, bleeding/hyphaema, cataract, diplopia, late iridotomy closure, retinal/macular burns, malignant glaucoma, sterile hypopyon, cystoid macular edema and pupillary pseudomembrane. Additional medical or surgical intervention might be required for these complications." },
    { text: "\n" },
    { text: "The procedure may require more than one sitting for completion in some cases. Some individuals respond only partially or not at all to the procedure and may require additional medication/surgical intervention to check progression of glaucoma." },
    { text: "\n" },
    { text: "Post procedure topical medication including glaucoma medication might have to be continued/changed." },
    { text: "\n" },
    { text: ["I, ", { text: data.patientName || "____________________", bold: true }, " have been fully explained in the best understood language (", { text: data.language || "____________________", bold: true }, ") that I have RE/LE ", { text: data.eyeCondition || "____________________", bold: true }, " and have to undergo right/left eye laser iridotomy for the same."] },
    { text: "\n" },
    { text: "The details of the procedure, alternatives and their risks and benefits have been explained to my satisfaction. I hereby give my full, free and voluntary informed consent for right/left eye laser iridotomy." },
    ...footer(),
    { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}

function pterygiumBody(data) {
  return [
    commonHeader("CONSENT FOR PTERYGIUM SURGERY"),
    infoTable(data),

    { text: "Explanation", style: "sectionHeader" },
    { text: [
        "I have been explained in the language that I understand that I have a fold of conjunctiva encroaching upon the cornea in my ",
        (typeof b === "function" ? b(data.eye, "R/L") : { text: data.eye || "R/L", bold: true }),
        " eye, which is to be surgically removed. The following has been explained to me:"
      ]},

    { text: "Outcomes & Risks", style: "sectionHeader" },
    { ul: [
        "Corneal opacity would persist after surgery.",
        "Risk of recurrence of the fold and need for repeat surgery.",
        "Visual prognosis remains guarded in view of persisting astigmatism; vision may or may not improve after removal of the lesion.",
        "A conjunctival autograft from the same/other eye may be required to prevent recurrence.",
        "If Mitomycin-C is applied after excision to decrease recurrence, there is a risk of scleral thinning.",
        "Redness, irritation and watering may persist for a few days after surgery.",
        "In case of autograft, sutures will be applied and may cause irritation; risk of graft infection has been explained.",
        "Additional laser procedure may be required for removal of corneal opacity after surgery.",
        "Surgery will be done under local infiltration / anaesthetic drops."
      ]},

    { text: "Consent", style: "sectionHeader" },
    { text: [
        "After knowing all this, I give my free and voluntary consent to undergo ",
        { text: "pterygium excision", bold: true },
        " (removal of conjunctival fold) from my eye."
      ]},
    ...footer(),
     { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}
function syringingBody(data) {
  return [
    commonHeader("CONSENT FOR SYRINGING AND PROBING"),
    infoTable(data),
    { text: "Explanation", style: "sectionHeader" },
    { text: "I have been explained in the language that I understand that I / my son / daughter has a block in the passage which is responsible for drainage of tears from eyes to nose. An attempt will be made to open the passage whereby a fine metal probe will be inserted so as to overcome the blockage. The procedure will be done under General Anaesthesia." },
    { text: "\n" },
    { ul: [
        "Syringing and Probing is successful in 95% of cases of nasolacrimal duct blockage that are caused by a simple duct blockage.",
        "The procedure needs to be repeated sometimes if the blockage is not relieved.",
        "The tear duct may have a complicated type of obstruction or the tear duct might not have developed completely. These complications may be noticed at the time of surgery during probing. Further surgery may be required consequently.",
        "Bleeding from the nose can occur for up to three days after surgery.",
        "Lid swelling can occur due to false passage and extravasation of saline.",
      ]},
    { text: "\n" },
    { text: "Knowing the above mentioned facts, I give my consent for my / my son’s / daughter’s surgery." },
    ...footer(),
     { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}

function trabeculectomyBody(data) {
  return [
    commonHeader("CONSENT FOR TRABECULECTOMY OR NPGS OR AB-INTERNO GLAUCOMA-Sx"),
    infoTable(data),
    { text: "Indications, Benefits, and Alternatives", style: "sectionHeader" },
    { text: "I have been informed by my treating doctor that I have been diagnosed with glaucoma and if it is left untreated, it is very likely that I will experience loss of vision which could end up in blindness. Glaucoma means rise in pressure of the eye which can sometimes be treated successfully with medications, or if medications are not effective, laser and other surgical procedures may be of value in controlling the pressure and preventing further vision loss.\n\nMy doctor has informed me that an operation called trabeculectomy is necessary to help control the pressure in my eye(s) because prolonged rise of this pressure can damage my optic nerve leading to loss of vision and eventual blindness. When successful, this procedure will lower the pressure in my eye, minimizing the risk of further vision loss from glaucoma.\n\nThe purpose of the operation is to control the pressure and preserve my vision; any vision lost to glaucoma cannot be restored." },
    { text: "Complications", style: "sectionHeader" },
    { text: "As with any surgical procedure, there are risks associated with glaucoma drainage surgery. For example, there is always the possibility that the surgery cannot control my eye pressure, for which medications or more procedures may be needed after surgery. Not every possible complication can be covered in this form but the following are examples of risk encountered with glaucoma drainage surgery.\n\nThese complications can occur days, weeks, months, or years later. They can result in loss of vision or blindness. So frequent follow-up is mandatory after surgery.\n\nAfter complete healing also, regular eye examination is necessary to monitor eye pressure and to look for other problems." },
    { text: "Complications of the surgery", style: "sectionHeader" },
    { ul: [
      "Failure to control eye pressure, with the need for another operation (early or late)",
      "Generally vision might decrease for 2 months or so. There may be development of cataract which can reduce vision but it can be treated with cataract surgery",
      "There might be too high or too low pressure after glaucoma surgery for which other necessary treatment or operation might be needed.",
      "Bleeding in the eye",
      "Prolonged redness and mild pain resulting in chronic inflammation",
      "Irritation or discomfort in the eye that may persist",
      "In spite of surgery, vision could become worse from continuing degenerative changes in the eye",
      "Infection resulting in pain, redness and decrease in vision which can occur early or much later",
      "In rare cases, there could be total loss of vision",
      "Operation will be done under local or general anesthesia which also includes complications of anesthesia."
    ]},
    { text: "Complications of anesthesia injections around the eye", style: "sectionHeader" },
    { ul: [
      "Perforation of eyeball",
      "Needle damage to the optic nerve, which could destroy vision",
      "Extensive hemorrhage circulation of the retina",
      "Possible drooping of eyelid",
      "Systemic effects with the potential for life-threatening complications and death"
    ]},
    { text: "Patient Consent", style: "sectionHeader" },
    { text: "There may arise unwanted situation during surgery. In that situation I give my full authority to my treating doctor to take any necessary decision. In spite of the risks noted above, I understand that there is more risk to my vision if I do not have the operation than if I do.\n\nI have read and understood the consent form, and all my queries have been answered, and I authorize my surgeon to proceed with the operation on my ........................................ (indicate “right” or “left” eye)." },
    ...footer(),
    { text: "\n" },
    ...doctorDeclaration(data),
    ...witness()
  ];
}

function vitreoretinalBody(data) {
  return [
    commonHeader("CONSENT FOR VITREO-RETINAL SURGERY"),
    infoTable(data),
    
    { text: "Proposed Treatment", style: "sectionHeader" },
    { text: `The doctor has explained that I, (name of patient ..................................), have ............................................. in my ............................. Eye and that ............................................................ is proposed.` },

    { text: "Risks", style: "sectionHeader" },
    { text: "These are the commoner risks. There may be other unusual risks that have not been listed here.\n\nI understand there are risks associated with any anesthetic agent.\n\nI may have side effects from any of the drugs used. The commoner side effects include light-headedness, nausea, skin rash and constipation.\n\nI understand the procedure has the following specific risks and limitations:" },
    {
      ul: [
        "Failure to accomplish intent of surgery",
        "Retinal detachments that may require additional surgery or may be inoperable",
        "Depending upon the surgery, Silicone Oil or Gas may be required for tamponade",
        "In case of Silicone Oil or Gas injection, I have to maintain position depending upon the surgery",
        "If Gas is injected, I have to restrict air travel until gas is absorbed",
        "If Silicone oil is injected then resurgery will be required to remove the oil",
        "It may take up to 18 months before the final outcome of the surgery is known",
        "In a few cases, the underlying condition cannot be treated and blindness cannot be prevented",
        "It may not be possible to predict before the operation which cases will do well",
        "There is a chance I may develop further retina detachments in future in the same eye or in the opposite eye",
        "In some cases, more than one operation may be required",
        "Though rare I may develop complications like vitreous hemorrhage, infection, elevated eye pressure (glaucoma), poorly healing or non-healing corneal defects, corneal clouding and scarring, cataract, which might require eventual or immediate removal of lens, double vision, eyelid droop, and loss of circulation to vital tissues in the eye, resulting in decrease or loss of vision.",
        "There is an extremely small risk (1:17,000 cases) that the opposite eye to the one having surgery may become inflamed, especially if complications occur after the operation. This is called sympathetic ophthalmia. Although this can be treated, in some cases, eyesight may be lost."
      ],
      margin: [0, 5, 0, 5]
    },
    { text: "I understand some of the above risks are more likely if I smoke, am overweight, diabetic, have high blood pressure or have had previous heart disease." },

    { text: "Individual Risks", style: "sectionHeader" },
    { text: "I understand the following are possible significant risks and complications specific to my individual circumstances, that I have considered in deciding to have this operation:\n........................................................................................................................................................................................................................................................................................................................." },

    { text: "Declaration by Patient", style: "sectionHeader" },
    { text: "I acknowledge doctors from the ophthalmic team have informed me about the procedure, alternative treatments and answered my specific queries and concerns about this matter.\n\nI acknowledge that I have discussed with the surgical team any significant risks and complications specific to my individual circumstances that I have considered in deciding to have this operation.\n\nI agree to any other additional procedures considered necessary in the judgment of my surgeon during this operation.\n\nI agree to the disposal by the hospital authorities of any tissues that may be removed during the procedure. I understand that some tissues or samples may be kept as part of my hospital records.\n\nI have received no guarantee the operation will be successful.\n\nI have received a copy of this form to take home with me.\n\nIf a needle stick/sharps injury occurs to staff during any operation I give my permission for blood to be taken and tested for HIV and other blood borne disorders.\n\nI understand I will be advised and counselled as soon as practicable after the operation if this has been necessary." },

    ...footer(),
    { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}

function yagCapsulotomyBody(data) {
  return [
    commonHeader("CONSENT FOR YAG CAPSULOTOMY"),
    infoTable(data),

    { text: "Posterior capsular opacification (PCO) is a condition which develops due to clouding of back membrane of the lens left behind following modern cataract surgery to support the intraocular lens. Such a membrane causes blurring and diminution of vision and occasionally streaks or haloes around light." },
    { text: "\n" },
    { text: "Laser capsulotomy involves using Nd-Yag laser to make a central hole within the PCO when it is causing significant complaints to the patient thereby providing a clear central visual axis to the patient." },
    { text: "\n" },
    { text: "Complications of the procedure include: Damage to IOL optic, IOL pitting, IOL subluxation, IOL dislocation, postoperative intraocular pressure elevation, new floaters/spots, cystoid macular edema, retinal swelling, retinal detachment and exacerbation of localized endophthalmitis. Additional medical/surgical intervention may be required for these." },
    { text: "\n" },
    { text: "Alternative treatment options include surgical posterior capsulotomy whereby eye has to be opened to remove opacified posterior capsule." },
{ text: "\n" },
    { text: `I, ................................................................................. have been fully explained in the best understood language (..................................................) that I have RE/LE posterior capsular opacification and have to undergo right/left eye Yag laser posterior capsulotomy for the same.` },
{ text: "\n" },
    { text: "The details of the procedure and alternate treatments and their risks and benefits have been explained to my satisfaction. I hereby give my full, free and voluntary informed consent for a posterior capsulotomy in my right/left eye with the YAG laser." },

    ...footer(),
         { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}


function injectionProcedureBody(data) {
  return [
    commonHeader("INFORMED CONSENT FOR INJECTION PROCEDURE"),
    infoTable(data),

    { text: "Condition: The doctor above has explained to me that the following condition(s) exist in my case:", bold: true },
    {
      columns: [
        {
          width: "*",
          ul: [
            "Choroidal Neovascularization",
            "Retinal Detachment",
            "Endophthalmitis/Retinitis",
            "Uveitis",
          ],
        },
        {
          width: "*",
          ul: [
            "Macular Edema",
            "Proliferative Retinopathy/Vitreous Hemorrhage",
            "Vein Occlusion",
            "Vitreomacular Adhesion/Traction",
          ],
        },
      ],
      margin: [0, 4, 0, 10],
    },

    { text: "Proposed Procedure(s):", bold: true },
    { text: "I understand that the procedure(s) proposed for evaluating and treating my condition is/are:", margin: [0, 0, 0, 6] },

    {
      columns: [
        {
          width: "*",
          stack: [
            {
              text: "• Intravitreal Injection of\n  Avastin/Lucentis/Eylea/Beovu",
              bold: true,
            },
            {
              text: "  A procedure to treat wet macular degeneration,\n  diabetic macular edema, cystoid macular edema,\n  proliferative retinopathy, diabetic retinopathy,\n  vitreous hemorrhage and vein occlusion.",
            },
            { text: "\n• Intravitreal Injection of Ceftazidime and Vancomycin", bold: true },
            { text: "  A procedure to treat bacterial infections." },
          ],
        },
        {
          width: "*",
          stack: [
            { text: "• Intravitreal Injection of Acyclovir/Foscarnet", bold: true },
            { text: "  A procedure to treat viral infections." },
            {
              text: "• Intravitreal Injection of\n  Triamcinolone/Ozurdex/Iluvien/Yutiq",
              bold: true,
            },
            { text: "  A procedure to treat macular edema, or uveitis." },
            { text: "• Subtenons Injection of Triamcinolone", bold: true },
            { text: "  A procedure to treat macular edema and uveitis." },
            {
              text: "• Intravitreal Injection of Perfluoropropane (C3F8)",
              bold: true,
            },
            { text: "  A procedure to treat retinal detachment." },
          ],
        },
      ],
    },

    {
      columns: [
   { width: "*", text: "☐ OD (right eye)" },
    { width: "*", text: "" },
    { width: "*", text: "☐ OS (left eye)", alignment: "left" },
  ],
  margin: [0, 8, 0, 0],
    },

    { text: "Risks/Benefits of Proposed Procedure(s):", bold: true },
    {
      ol: [
        "Just as there may be benefits to the procedure(s) proposed, I also understand that medical and surgical procedures involve risks. These risks include allergic reaction, bleeding, blood clots, infections, adverse side effects of drugs, blindness, and even loss of bodily function or life, as well as risks of transfusion reactions and the transmission of infectious disease, including Hepatitis and Acquired Immune Deficiency Syndrome, from the administration of blood and/or blood components.",
        "I also realize that there are particular risks associated with the procedure(s) proposed for me and that these risks include, but are not limited to: Pain, Inflammation, Infection, Elevated Intraocular Pressure, Retinal Tears/Holes/Detachments, Loss of Vision, and Loss of Eye.",
      ],
      margin: [0, 6, 0, 6],
    },

    { text: "Complications; Unforeseen Conditions; Results:", bold: true },
    {
      text: "I am aware that in the practice of medicine, other unexpected risks or complications not discussed may occur. I also understand that during the course of the proposed procedure(s) unforeseen conditions may be revealed requiring the performance of additional procedures, and I authorize such procedures to be performed. I further acknowledge that no guarantees or promises have been made to me concerning the results of any procedure or treatment.",
      margin: [0, 2, 0, 6],
    },

    { text: "Acknowledgments:", bold: true },
    {
      text:
        "The available alternatives, some of which include: no treatment, laser procedures, intra/periocular injections, or incisional surgery, the potential benefits and risks of the proposed procedure(s), and the likely result without such treatment: loss of vision, have been explained to me. I understand what has been discussed with me as well as the contents of this consent form, and have been given the opportunity to ask questions and have received satisfactory answers.",
      margin: [0, 2, 0, 6],
    },

    { text: "Consent to Procedure(s) and Treatment:", bold: true },
    {
      text:
        "Having read this form and talked with the physicians, my signature below acknowledges that: I voluntarily give my authorization and consent to the performance of the procedure(s) described above (including the administration of blood and disposal of tissue) by my physician and/or his/her associates assisted by hospital personnel and other trained persons as well as the presence of observers.",
    },

    ...footer(),
         { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}


function photocoagulationLioBody(data) {
  return [
    commonHeader("LASER PHOTOCOAGULATION FOR DIABETIC RETINOPATHY OR LIO FOR PERIPHERAL OR OTHER RETINAL PATHOLOGIES"),
    infoTable(data),
    { text: "Indications for Laser Photocoagulation for Diabetic Retinopathy", style: "sectionHeader" },
    { text: "The eye functions much like a camera. The front of the eye contains the structures which focus the image and regulate the amount of light that enters the eye, similar to the lens and shutter of a camera. In the back of the eye is the retina, which functions like the film in the camera. Without film, a camera cannot take a picture, and without a functioning retina, the eye cannot see." },
    { text: "Laser photocoagulation uses the heat from a laser to seal or destroy abnormal, leaking blood vessels in the retina. One of two approaches may be used when treating diabetic retinopathy:" },
    { ul: [
        "Focal photocoagulation. Focal treatment is used to seal specific leaking blood vessels in a small area of the retina, usually near the macula. The ophthalmologist identifies individual blood vessels for treatment and makes a limited number of laser burns to seal them off.",
        "Scatter (pan-retinal) photocoagulation. Scatter treatment is used to slow the growth of new abnormal blood vessels that have developed over a wide area of the retina. The ophthalmologist may make hundreds of laser burns on the retina to stop the blood vessels from growing. The person may need two or more treatment sessions.",
    ]},
    { text: "Laser photocoagulation is not painful. The injection of anesthetic may be uncomfortable, and you may feel a slight stinging sensation or see brief flashes of light when the laser is applied to your eye." },

    { text: "Possible Benefits of Laser Photocoagulation for Diabetic Retinopathy", style: "sectionHeader" },
    { text: "Laser treatment may not restore vision that has already been lost. But when performed in a timely manner:" },
    { ul: [
        "Focal photocoagulation, which targets specific blood vessels, is effective in reducing the risk of vision loss in people with macular edema. It lowers the risk of moderate vision loss by 50% in people who have mild to moderate non-proliferative retinopathy. It may also help prevent progression to more severe retinopathy.",
        "Scatter (pan-retinal) photocoagulation, which treats a wide area of the retina, reduces the risk for severe vision loss by 50% to 60% over 6 years in people with a high risk of vision loss. It reduces the risk of serious bleeding and progression of severe proliferative retinopathy and the need for surgery (vitrectomy) by 50% in people with type 2 diabetes aged 40 and older with type 1 diabetes who already have severe non-proliferative or mild proliferative retinopathy. Studies suggest that up to 90% of cases of legal blindness caused by proliferative retinopathy could be prevented by prompt scatter photocoagulation.",
    ]},

    { text: "Indications for Laser Indirect Ophthalmoscopy", style: "sectionHeader" },
    { text: "The eye functions much like a camera. The front of the eye contains the structures which focus the image and regulate the amount of light that enters the eye, similar to the lens and shutter of a camera. In the back of the eye is the retina, which functions like the film in the camera. Without film, a camera cannot take a picture, and without a functioning retina, the eye cannot see." },
    { text: "LIOs done to laser the peripheral retina. It is used to treat peripheral retinal lesions like lattice degeneration or a retinal break, which may predispose your eyes to retinal detachment. LIO is also done to delimit peripheral detached retina to prevent its further progression. LIO can also be used for pan-retinal photocoagulation where the peripheral retina cannot be lasered by using a slit lamp machine." },

    { text: "Possible Benefits of Laser Indirect Ophthalmoscopy", style: "sectionHeader" },
    { text: "Laser indirect ophthalmoscopy or LIO uses a laser to treat the peripheral retina so that it will form a strong adhesion of the retina with underlying epithelium, preventing the retina from detaching, and avoiding a potentially blinding condition." },
    { text: "To perform the procedure, the doctor will give you a mild sedative and anesthetic eye drops. The laser is aimed at the peripheral part through the pupil with the help of an indirect ophthalmoscope. Since the laser treats the peripheral retina, some peripheral vision or side vision may be lost, and this may cause reduced night vision. This usually does not present a problem for most of the cases." },

    { text: "Risks and complications of laser photocoagulation", style: "sectionHeader" },
    { ul: [
        "Failure to achieve the goal of surgery: even with treatment, retinal detachment may develop in few cases.",
        "Bleeding in the eye (vitreous hemorrhage).",
        "New vessels to reappear (glaucoma).",
        "Decreased eye pressure (hypotony).",
    ]},

    { text: "Risks and Complications of Laser Photocoagulation for Diabetic Retinopathy", style: "sectionHeader" },
    { text: "Laser photocoagulation burns and destroys part of the retina and often results in some permanent vision loss. This is usually unavoidable. Treatment may cause mild loss of central vision, reduced night vision, and decreased ability to focus. Some people may lose some of their side (peripheral) vision. However, the vision loss caused by laser treatment is mild compared with the vision loss that may be caused by untreated retinopathy." },
    { text: "Rare complications of laser photocoagulation may cause severe vision loss. These include:", ul: [
        "Bleeding in the eye (vitreous hemorrhage)",
        "Traction retinal detachment",
    ]},

    { text: "Consent for laser photocoagulation", style: "sectionHeader" },
    { text: "The ophthalmologist has explained to me the problem with my eyes, and the risks, benefits, and alternatives to laser photocoagulation. Although it is impossible for the doctor to inform me of every possible complication that may occur, the doctor has answered all my questions to my satisfaction." },
    { text: "I understand that there is no guarantee that the laser will prevent blindness in my eye, and that the laser may need to be repeated to effectively treat my condition." },
    { text: "In signing this informed consent for laser photocoagulation, I am stating that I have been offered a copy and I fully understand the possible risks, benefits, and complications of the laser surgery." },

    ...footer(),
         { text: "\n" },
    ...doctorDeclaration(data),
    ...witness(),
  ];
}



/* ========================
   Certificates / Letters
   ======================== */
// Right-aligned header without logo
const brandedHeader = (d = {}) => ([
  {
    columns: [
      { width: "*", text: "" }, // empty spacer (left side)
      {
        width: "auto",
        alignment: "right",
        stack: [
          { text: d.hospitalName || "Visicare Eye Centre", style: "brandTitleRight" },
          d.hospitalTagline ? { text: d.hospitalTagline, style: "brandSubRight" } : null,
          {
            text: [
              d.hospitalAddress ||
                "Chabbal Road, near Mahindra Enclave, Bypass, Tarn Taran Sahib, Punjab 143401",
              d.hospitalPhone ? `  •  ${d.hospitalPhone}` : ""
            ].filter(Boolean).join(""),
            style: "brandMiniRight"
          },
        ].filter(Boolean),
      },
    ],
    margin: [0, 0, 0, 6],
  },
  {
    canvas: [
      { type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.2, lineColor: "#0B5ED7" },
    ],
    margin: [0, 4, 0, 12],
  },
]);

// Styles for right-aligned header
Object.assign(styles, {
  brandTitleRight: { fontSize: 20, bold: true, color: "#0B5ED7", alignment: "right" },
  brandSubRight:   { fontSize: 10, color: "#555", italics: true, alignment: "right" },
  brandMiniRight:  { fontSize: 9, color: "#666", alignment: "right" },
});



/* ========= Certificates with Branding ========= */

function attendantCertificateBody(data) {
  const hospName = data.hospitalName || "VisiCare Eye Centre";
  return [
    ...brandedHeader(data),
    commonHeader("ATTENDANT CERTIFICATE"),

    // Subheading
    { text: "TO WHOM IT MAY CONCERN", bold: true, alignment: "center", margin: [0, 2, 0, 10] },

    // Body
    {
      text:
        `This is to certify that Mr./Mrs./Miss ${data.attendantName || "________________"}, ` +
        `s/o / d/o / w/o ${data.attendantRelationLine || "________________"}, ` +
        `r/o ${data.attendantAddress || data.address || "________________"}, ` +
        `is attendant of the patient ${data.patientName || "________________"} bearing OPD/Reg. No. ${data.patientId || "________"}. ` +
        `The attendant needs to be present with the patient on regular follow‑up dates. It would be helpful if the employer can grant leave on the follow‑up days.`,
      style: "small",
      margin: [0, 0, 0, 12],
    },

    // Info stripe
    {
      layout: "noBorders",
      table: {
        widths: ["*", "auto", "auto"],
        body: [[
          { text: `Patient: ${data.patientName || "________________"}`, style: "small" },
          { text: `Reg: ${data.patientId || "________"}`, style: "small", alignment: "right" },
          { text: `Date: ${data.date || "________"}`, style: "small", alignment: "right" },
        ]],
      },
      fillColor: "#F7FAFF",
      margin: [0, 0, 0, 16],
    },

    // Sign-off
    {
      columns: [
        { width: "*", text: "" },
        {
          width: "auto",
          stack: [
            { text: `For ${hospName}`, bold: true, margin: [0, 0, 0, 10] },
            { text: "Dr. Rashim Mannan", style: "small" },
            { text: "Dr. Archna Mannan", style: "small" },
          ],
          alignment: "right",
        },
      ],
    },

    ...footerArea(data),
  ];
}

function fitnessCertificateBody(data) {
  const hospName = data.hospitalName || "VisiCare Eye Centre";
  return [
    ...brandedHeader(data),
    commonHeader("FITNESS CERTIFICATE"),

    { text: "TO WHOM IT MAY CONCERN", bold: true, alignment: "center", margin: [0, 2, 0, 10] },

    {
      text:
        `This is to certify that Mr./Mrs. ${data.patientName || "________________"}, ` +
        `d/o / s/o / w/o ${data.guardian || "________________"}, r/o ${data.address || "________________"}, ` +
        `bearing Reg. No. ${data.patientId || "________"} has been under treatment since ${data.treatmentSince || "________"}. ` +
        `Following review on ${data.reviewDate || "________"}, he/she is now considered fit to resume daily duties.`,
      style: "small",
      margin: [0, 0, 0, 12],
    },

    {
      layout: "noBorders",
      table: {
        widths: ["*", "auto", "auto"],
        body: [[
          { text: `Patient: ${data.patientName || "________________"}`, style: "small" },
          { text: `Reg: ${data.patientId || "________"}`, style: "small", alignment: "right" },
          { text: `Date: ${data.date || "________"}`, style: "small", alignment: "right" },
        ]],
      },
      fillColor: "#F7FAFF",
      margin: [0, 0, 0, 16],
    },

    {
      columns: [
        { width: "*", text: "" },
        {
          width: "auto",
          stack: [
            { text: `For ${hospName}`, bold: true, margin: [0, 0, 0, 10] },
            { text: "Dr. Rashim Mannan", style: "small" },
            { text: "Dr. Archna Mannan", style: "small" },
          ],
          alignment: "right",
        },
      ],
    },

    ...footerArea(data),
  ];
}

function leaveCertificateBody(data) {
  const hospName = data.hospitalName || "VisiCare Eye Centre";
  return [
    ...brandedHeader(data),
    commonHeader("LEAVE CERTIFICATE"),

    { text: "TO WHOM IT MAY CONCERN", bold: true, alignment: "center", margin: [0, 2, 0, 10] },

    {
      text:
        `This is to certify that Mr./Mrs. ${data.patientName || "________________"}, ` +
        `d/o / s/o / w/o ${data.guardian || "________________"}, r/o ${data.address || "________________"}, ` +
        `bearing Reg. No. ${data.patientId || "________"} has been under treatment since ${data.treatmentSince || "________"}, ` +
        `and is advised rest for a minimum of ${data.restDays || "____"} days, after which review will be done by the treating surgeon.`,
      style: "small",
      margin: [0, 0, 0, 12],
    },

    {
      layout: "noBorders",
      table: {
        widths: ["*", "auto", "auto"],
        body: [[
          { text: `Patient: ${data.patientName || "________________"}`, style: "small" },
          { text: `Reg: ${data.patientId || "________"}`, style: "small", alignment: "right" },
          { text: `Date: ${data.date || "________"}`, style: "small", alignment: "right" },
        ]],
      },
      fillColor: "#F7FAFF",
      margin: [0, 0, 0, 16],
    },

    {
      columns: [
        { width: "*", text: "" },
        {
          width: "auto",
          stack: [
            { text: `For ${hospName}`, bold: true, margin: [0, 0, 0, 10] },
            { text: "Dr. Rashim Mannan", style: "small" },
            { text: "Dr. Archna Mannan", style: "small" },
          ],
          alignment: "right",
        },
      ],
    },

    ...footerArea(data),
  ];
}

// "Final" variant same as above (you can change wording later)
const leaveCertificateFinalBody = leaveCertificateBody;

function detailOfChargesBody(data) {
  const hospName = data.hospitalName || "VisiCare Eye Centre";
  const lines = [
    ["Admission Fees", data.chgAdmission || ""],
    ["IOL Power Calculations", data.chgIolPower || ""],
    ["Surgical Charges", data.chgSurgical || ""],
    ["OT Charges", data.chgOt || ""],
    ["Nursing/Assistant Charges", data.chgNursing || ""],
    ["Anesthesia Charges", data.chgAnesthesia || ""],
    ["Surgeon Charges", data.chgSurgeon || ""],
    ["Bed Charges", data.chgBed || ""],
  ];

  return [
    ...brandedHeader(data),
    commonHeader("DETAIL OF CHARGES"),

    {
      layout: "noBorders",
      table: {
        widths: ["*", "auto"],
        body: [
          [
            { text: `Patient: ${data.patientName || "________________"}`, style: "small" },
            { text: `Reg. No.: ${data.patientId || "________"}`, style: "small", alignment: "right" },
          ],
          [
            { text: `Age/Sex: ${data.ageSex || "—"}`, style: "small" },
            { text: `Date: ${data.date || "________"}`, style: "small", alignment: "right" },
          ],
          [
            { text: `Address: ${data.address || "—"}`, style: "small", colSpan: 2 }, {}
          ],
        ],
      },
      fillColor: "#F7FAFF",
      margin: [0, 0, 0, 12],
    },

    { text: `Diagnosis: ${data.diagnosis || ""}`, margin: [0, 0, 0, 2], style: "small" },
    { text: `Procedure: ${data.procedure || ""}`, margin: [0, 0, 0, 8], style: "small" },

    {
      layout: "lightHorizontalLines",
      table: {
        widths: ["*", "auto"],
        body: [
          [{ text: "Detail of Charges", bold: true }, { text: "Amount (Rs.)", bold: true, alignment: "right" }],
          ...lines.map(row => [row[0], { text: row[1], alignment: "right" }]),
          [{ text: "Total Charges", bold: true }, { text: data.chgTotal || "", bold: true, alignment: "right" }],
        ],
      },
      margin: [0, 0, 0, 8],
    },

    { text: `In words: Rs. ${data.chgInWords || ""}`, margin: [0, 4, 0, 0], style: "small" },

    {
      columns: [
        { width: "*", text: "" },
        {
          width: "auto",
          stack: [
            { text: `For ${hospName}`, bold: true, margin: [0, 12, 0, 8] },
            { text: "Dr. Rashim Mannan", style: "small" },
            { text: "Dr. Archna Mannan", style: "small" },
          ],
          alignment: "right",
        },
      ],
      margin: [0, 8, 0, 0],
    },

    ...footerArea(data),
  ];
}


/* ========================
   Builder + Exports
   ======================== */
export function buildDocDefinition(formType, data) {
  const map = {
    // Existing
    cataract: cataractBody,
    avastin: avastinBody,
    iridotomy: iridotomyBody,
    pterygium: pterygiumBody,
    syringing: syringingBody,
    // New (consents)
    trabeculectomy: trabeculectomyBody,
    vitreoretinal: vitreoretinalBody,
    yag_capsulotomy: yagCapsulotomyBody,
    injection_procedure: injectionProcedureBody,
    photocoagulation_lio: photocoagulationLioBody,
    // Letters / Certificates
    attendant_certificate: attendantCertificateBody,
    fitness_certificate: fitnessCertificateBody,
    leave_certificate: leaveCertificateBody,
    leave_certificate_final: leaveCertificateFinalBody,
    detail_of_charges: detailOfChargesBody,
  };
  const fn = map[formType];
  if (!fn) return { content: [{ text: "Unknown form type", color: "red" }] };
  return { pageSize: "A4", pageMargins: [40,40,40,60], content: fn(data), styles, defaultStyle: { fontSize: 11 } };
}

export const CONSENT_TYPES = [
  // Existing
 { value: "cataract", label: "Cataract Surgery", category: 'Consent' },
  { value: "avastin", label: "Intravitreal Avastin", category: 'Consent' },
  { value: "iridotomy", label: "Laser Iridotomy", category: 'Consent' },
  { value: "pterygium", label: "Pterygium Surgery", category: 'Consent' },
  { value: "syringing", label: "Syringing & Probing", category: 'Consent' },
  { value: "trabeculectomy", label: "Glaucoma Surgery...", category: 'Consent' },
  { value: "vitreoretinal", label: "Vitreo-Retinal Surgery", category: 'Consent' },
  { value: "yag_capsulotomy", label: "YAG Capsulotomy", category: 'Consent' },
  { value: "injection_procedure", label: "Injection Procedure", category: 'Consent' },
  { value: "photocoagulation_lio", label: "Laser Photocoagulation / LIO", category: 'Consent' },

  // Certificates
  { value: "attendant_certificate", label: "Attendant Certificate", category: 'Certificate' },
  { value: "fitness_certificate", label: "Fitness Certificate", category: 'Certificate' },
  { value: "leave_certificate", label: "Leave Certificate", category: 'Certificate' },
  { value: "leave_certificate_final", label: "Leave Certificate (Final)", category: 'Certificate' },
  { value: "detail_of_charges", label: "Detail of Charges", category: 'Certificate' },
];

export const DEFAULT_FIELDS = [
  // Core patient info (shown for most forms)
  { name: "patientName", label: "Patient Name", required: true },
  { name: "ageSex", label: "Age/Sex", required: false },
  { name: "patientId", label: "Patient ID", required: false },
  { name: "date", label: "Date", required: true },
  { name: "guardian", label: "S/D/W of", required: false },
  { name: "address", label: "Address", required: false },
  { name: "phone", label: "Phone", required: false },
  { name: "doctorName", label: "Doctor Name", required: false },
  { name: "eye", label: "Eye (Left/Right)", required: false },
  { name: "language", label: "Language (for explanation)", required: false },
  { name: "eyeCondition", label: "Eye Condition (if any)", required: false },

  // Injection‑specific
  { name: "drug", label: "Drug (for Injection)", required: false },

  // Certificates
  { name: "treatmentSince", label: "Treatment Since (date)", required: false },
  { name: "reviewDate", label: "Review Date", required: false },
  { name: "restDays", label: "Rest Days (minimum)", required: false },

  // Attendant certificate fields
  { name: "attendantName", label: "Attendant Name", required: false },
  { name: "attendantRelationLine", label: "Relation line (s/d/w of)", required: false },
  { name: "attendantAddress", label: "Attendant Address", required: false },

  // Detail of charges
  { name: "diagnosis", label: "Diagnosis", required: false },
  { name: "procedure", label: "Procedure", required: false },
  { name: "chgAdmission", label: "Admission Fees (Rs.)", required: false },
  { name: "chgIolPower", label: "IOL Power Calculations (Rs.)", required: false },
  { name: "chgSurgical", label: "Surgical Charges (Rs.)", required: false },
  { name: "chgOt", label: "OT Charges (Rs.)", required: false },
  { name: "chgNursing", label: "Nursing/Assistant Charges (Rs.)", required: false },
  { name: "chgAnesthesia", label: "Anesthesia Charges (Rs.)", required: false },
  { name: "chgSurgeon", label: "Surgeon Charges (Rs.)", required: false },
  { name: "chgBed", label: "Bed Charges (Rs.)", required: false },
  { name: "chgTotal", label: "Total Charges (Rs.)", required: false },
  { name: "chgInWords", label: "Total (in words)", required: false },
];

// --- add near the bottom of consentTemplates.js ---

export const FIELDS_BY_FORM = {
  // Consents
  cataract: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName","eye","language","eyeCondition"],
  avastin: ["patientName","ageSex","patientId","date","guardian","address","phone","drug"],
  iridotomy: ["patientName","ageSex","patientId","date","guardian","address","phone","eye"],
  pterygium: ["patientName","ageSex","patientId","date","guardian","address","phone"],
  syringing: ["patientName","ageSex","patientId","date","guardian","address","phone"],
  trabeculectomy: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName","eye"],
  vitreoretinal: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName"],
  yag_capsulotomy: ["patientName","ageSex","patientId","date","guardian","address","phone","eye"],
  injection_procedure: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName","drug","eye"],
  photocoagulation_lio: ["patientName","ageSex","patientId","date","guardian","address","phone","doctorName"],

  // Certificates / Letters
  attendant_certificate: ["patientName","patientId","attendantName","attendantRelationLine","attendantAddress","address"],
  fitness_certificate: ["patientName","guardian","address","patientId","treatmentSince","reviewDate"],
  leave_certificate: ["patientName","guardian","address","patientId","treatmentSince","restDays"],
  leave_certificate_final: ["patientName","guardian","address","patientId","treatmentSince","restDays"],
  detail_of_charges: [
    "patientName","patientId","ageSex","address",
    "diagnosis","procedure",
    "chgAdmission","chgIolPower","chgSurgical","chgOt","chgNursing","chgAnesthesia","chgSurgeon","chgBed","chgTotal","chgInWords"
  ],
};

export function getFieldsFor(formType) {
  const names = FIELDS_BY_FORM[formType] || DEFAULT_FIELDS.map(f => f.name);
  const set = new Set(names);
  return DEFAULT_FIELDS.filter(f => set.has(f.name));
}

// Optional: use these in a dropdown
export const DOCTOR_OPTIONS = ["Dr. Rashim Mannan", "Dr. Archna Mannan"];

