/**
 * PDF text extraction using pdf.js
 */

import * as pdfjsLib from 'pdfjs-dist';

// Set up the worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

/**
 * Extract text content from a PDF file
 * @param {File} file - PDF file to extract text from
 * @returns {Promise<{text: string, pageCount: number}>}
 */
export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  let fullText = '';
  const pageCount = pdf.numPages;

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    const pageText = textContent.items
      .map(item => item.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (pageText) {
      fullText += pageText + ' ';
    }
  }

  return {
    text: fullText.trim(),
    pageCount
  };
}

/**
 * Check if a PDF has extractable text
 * @param {File} file - PDF file to check
 * @returns {Promise<boolean>}
 */
export async function isPDFReadable(file) {
  try {
    const result = await extractTextFromPDF(file);
    // Consider readable if we got at least some words
    return result.text.split(' ').length > 10;
  } catch {
    return false;
  }
}
