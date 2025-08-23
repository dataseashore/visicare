// /src/utils/pdfjsLoader.js
// Vite-friendly loader for pdfjs-dist that sets the worker URL exactly once,
// supports pdfjs v3+ (mjs) and older builds (js), and avoids SSR issues.

let __pdfjs_cached = null;
let __pdfjs_worker_set = false;

/**
 * Resolve the first available worker URL among likely candidates.
 * Works in dev and build, min and non-min, mjs and js.
 */
async function resolveWorkerUrl() {
  const candidates = [
    'pdfjs-dist/build/pdf.worker.min.mjs?url',
    'pdfjs-dist/build/pdf.worker.mjs?url',
    'pdfjs-dist/build/pdf.worker.min.js?url',
    'pdfjs-dist/build/pdf.worker.js?url',
  ];

  for (const spec of candidates) {
    try {
      const mod = await import(/* @vite-ignore */ spec);
      if (mod?.default) return mod.default; // URL string
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    "[pdfjsLoader] Could not resolve a PDF.js worker asset. " +
    "Ensure 'pdfjs-dist' is installed and your version includes a worker build."
  );
}

/**
 * Load pdfjs-lib and set the workerSrc once (browser only).
 * Returns the pdfjs module (with getDocument, GlobalWorkerOptions, etc.)
 */
export async function getPdfJsForVite() {
  if (!__pdfjs_cached) {
    // ESM entry that exposes getDocument, GlobalWorkerOptions, etc.
    __pdfjs_cached = await import('pdfjs-dist');
  }

  // Skip worker setup during SSR
  if (typeof window === 'undefined' || import.meta.env?.SSR) {
    return __pdfjs_cached;
  }

  // Set the worker URL only once
  if (!__pdfjs_worker_set) {
    const { GlobalWorkerOptions } = __pdfjs_cached;
    GlobalWorkerOptions.workerSrc = await resolveWorkerUrl();
    __pdfjs_worker_set = true;
  }

  return __pdfjs_cached;
}

/**
 * Convenience wrapper: returns a PDFDocumentLoadingTask promise like pdfjs.getDocument(opts).promise
 * Usage:
 *   const pdf = await getPdfDocument({ data: arrayBuffer });
 */
export async function getPdfDocument(getDocumentOptions) {
  const pdfjs = await getPdfJsForVite();
  return pdfjs.getDocument(getDocumentOptions).promise;
}
