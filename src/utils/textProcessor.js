/**
 * Text processing utilities for RSVP reading
 */

/**
 * Punctuation-based pause multipliers for natural reading rhythm.
 * These create pauses at sentence boundaries and clause breaks.
 */
const PAUSE_MULTIPLIERS = {
  // Sentence endings - major comprehension checkpoints
  '.': 2.0,
  '!': 2.0,
  '?': 2.0,

  // Ellipsis - trailing thought, dramatic pause
  '…': 1.8,

  // Colon/semicolon - introduces list or closely related clause
  ':': 1.6,
  ';': 1.6,

  // Dashes - parenthetical or aside
  '—': 1.4,  // em dash
  '–': 1.4,  // en dash

  // Comma - clause boundary, brief mental grouping
  ',': 1.3,

  // Closing quotes and parentheses - end of quote or parenthetical
  '"': 1.2,
  '\u201D': 1.2,  // right double curly quote "
  "'": 1.2,
  '\u2019': 1.2,  // right single curly quote '
  ')': 1.2,
  ']': 1.2,
  '}': 1.2,
};

// Paragraph break multiplier (when detected via double newline in original)
const PARAGRAPH_BREAK_MULTIPLIER = 2.5;

/**
 * Calculate pause multiplier based on trailing punctuation
 * @param {string} word - The word to analyze
 * @param {boolean} isParaEnd - Whether this word ends a paragraph
 * @returns {number} - Multiplier for the word's display duration
 */
export function calculatePauseMultiplier(word, isParaEnd = false) {
  if (isParaEnd) {
    return PARAGRAPH_BREAK_MULTIPLIER;
  }

  // Check for ellipsis first (three dots)
  if (word.endsWith('...') || word.endsWith('…')) {
    return PAUSE_MULTIPLIERS['…'];
  }

  // Get the last character
  const lastChar = word.slice(-1);

  // Check if it's a known punctuation
  if (PAUSE_MULTIPLIERS[lastChar]) {
    return PAUSE_MULTIPLIERS[lastChar];
  }

  // Check second-to-last for cases like: word."
  if (word.length >= 2) {
    const secondLast = word.slice(-2, -1);
    if (PAUSE_MULTIPLIERS[secondLast]) {
      // Use the higher of the two multipliers
      return Math.max(
        PAUSE_MULTIPLIERS[secondLast],
        PAUSE_MULTIPLIERS[lastChar] || 1.0
      );
    }
  }

  return 1.0;
}

/**
 * Calculate the Optimal Recognition Point (ORP) index for a word
 * @param {string} word - The word to analyze
 * @returns {number} - The index of the ORP character
 */
export function calculateORP(word) {
  const length = word.length;

  if (length <= 1) return 0;
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  if (length <= 13) return 3;
  return Math.floor(length / 4);
}

/**
 * Parse text into an array of word objects with ORP information
 * and pause multipliers for natural reading rhythm.
 * @param {string} text - Raw text to process
 * @returns {Array} - Array of word objects
 */
export function parseText(text) {
  // Normalize line endings
  const normalizedText = text.replace(/\r\n/g, '\n');

  // Detect paragraph boundaries (double newlines or more)
  // We'll mark the last word before each paragraph break
  const paragraphs = normalizedText.split(/\n\s*\n+/);

  const result = [];
  let globalIndex = 0;

  paragraphs.forEach((paragraph, paraIndex) => {
    // Clean and split the paragraph into words
    const cleanedPara = paragraph.replace(/\s+/g, ' ').trim();
    if (!cleanedPara) return;

    const words = cleanedPara.split(' ').filter(word => word.length > 0);
    const isLastParagraph = paraIndex === paragraphs.length - 1;

    words.forEach((word, wordIndex) => {
      const orpIndex = calculateORP(word);
      const isLastWordInParagraph = wordIndex === words.length - 1;

      // Apply paragraph break multiplier if this is the last word of a paragraph
      // (but not the very last paragraph)
      const isParaEnd = isLastWordInParagraph && !isLastParagraph;
      const pauseMultiplier = calculatePauseMultiplier(word, isParaEnd);

      result.push({
        word,
        orpIndex,
        preORP: word.slice(0, orpIndex),
        orpChar: word[orpIndex] || '',
        postORP: word.slice(orpIndex + 1),
        index: globalIndex,
        pauseMultiplier
      });

      globalIndex++;
    });
  });

  return result;
}

/**
 * Calculate interval time in milliseconds from WPM
 * @param {number} wpm - Words per minute
 * @returns {number} - Milliseconds per word
 */
export function wpmToMs(wpm) {
  return Math.round(60000 / wpm);
}

/**
 * Format time remaining based on words left and WPM
 * @param {number} wordsLeft - Number of words remaining
 * @param {number} wpm - Current reading speed
 * @returns {string} - Formatted time string
 */
export function formatTimeRemaining(wordsLeft, wpm) {
  const minutes = wordsLeft / wpm;

  if (minutes < 1) {
    const seconds = Math.round(minutes * 60);
    return `${seconds}s`;
  }

  if (minutes < 60) {
    return `${Math.round(minutes)}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Generate a title from text content
 * @param {string} text - The text content
 * @param {number} maxLength - Maximum title length
 * @returns {string} - Generated title
 */
export function generateTitle(text, maxLength = 50) {
  const firstLine = text.split('\n')[0].trim();
  const words = firstLine.split(' ').slice(0, 8).join(' ');

  if (words.length <= maxLength) {
    return words || 'Untitled Document';
  }

  return words.slice(0, maxLength - 3) + '...';
}
