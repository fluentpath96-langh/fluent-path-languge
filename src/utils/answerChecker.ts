/**
 * Utility for flexible, learner-friendly answer checking.
 * - Case-insensitive
 * - Trims whitespace and collapses multiple spaces
 * - Treats ae/oe/ue/ss as valid alternatives to ä/ö/ü/ß
 * - Strips common end punctuation (. ! ?)
 * - Checks against primary answer and acceptable alternatives
 */

/**
 * Standardize text: lowercases, trims whitespace, removes trailing punctuation.
 */
export function cleanString(str: string): string {
  if (!str) return '';
  return str
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '')
    .toLowerCase();
}

/**
 * Normalizes German special characters to standard digraph equivalents.
 * ä -> ae, ö -> oe, ü -> ue, ß -> ss
 */
export function normalizeGermanDigraphs(str: string): string {
  return cleanString(str)
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');
}

export interface CheckResult {
  isCorrect: boolean;
  userCleaned: string;
  matchedAnswer?: string;
}

/**
 * Checks if a user's answer matches the target answer or any of the acceptable alternatives.
 */
export function checkAnswer(
  userInput: string,
  targetAnswer: string,
  acceptable: string[] = []
): CheckResult {
  const userCleaned = cleanString(userInput);
  const userNormalized = normalizeGermanDigraphs(userInput);

  if (!userCleaned) {
    return { isCorrect: false, userCleaned };
  }

  // All valid answers to test against
  const candidates = [targetAnswer, ...acceptable].filter(Boolean);

  for (const candidate of candidates) {
    const candidateCleaned = cleanString(candidate);
    const candidateNormalized = normalizeGermanDigraphs(candidate);

    // Direct match (case-insensitive, trimmed)
    if (userCleaned === candidateCleaned) {
      return { isCorrect: true, userCleaned, matchedAnswer: candidate };
    }

    // Digraph / Umlaut alternative match (e.g. "tschuss" / "tschuess" == "tschüss", "gross" == "groß")
    if (userNormalized === candidateNormalized) {
      return { isCorrect: true, userCleaned, matchedAnswer: candidate };
    }
  }

  return { isCorrect: false, userCleaned };
}
