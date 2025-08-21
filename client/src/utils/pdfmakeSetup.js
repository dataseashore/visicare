export async function getPdfMake() {
  const pdfMakeMod = await import('pdfmake/build/pdfmake');
  const pdfFontsMod = await import('pdfmake/build/vfs_fonts');
  const pdfMake = pdfMakeMod.default || pdfMakeMod;
  const vfsCandidate = (pdfFontsMod?.pdfMake?.vfs) || pdfFontsMod?.vfs;
  if (!vfsCandidate) {
    const def = pdfFontsMod.default || {};
    pdfMake.vfs = def.pdfMake?.vfs || def.vfs || {};
  } else {
    pdfMake.vfs = vfsCandidate;
  }
  return pdfMake;
}
