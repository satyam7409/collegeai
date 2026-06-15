// utils/parser.js

/**
 * Parse onboarding input from user message
 * Example inputs it can handle:
 *  - "Year 2 Sem 3 CSE"
 *  - "I'm in 2nd year semester 3, branch CSE"
 *  - "Y2 S3 IT"
 */
export function parseOnboardingInput(message) {
  const lower = message.toLowerCase();

  // Extract year
  let yearMatch =
    lower.match(/year\s*(\d)/) ||
    lower.match(/(\d)(st|nd|rd|th)\s*year/) ||
    lower.match(/\by(\d)\b/);
  let year = yearMatch ? parseInt(yearMatch[1], 10) : null;

  // Extract semester
  let semMatch =
    lower.match(/sem\s*(\d)/) ||
    lower.match(/semester\s*(\d)/) ||
    lower.match(/\bs(\d)\b/);
  let sem = semMatch ? parseInt(semMatch[1], 10) : null;

  // Extract branch
  let branchMatch = lower.match(
    /\b(cse|ece|eee|me|civil|it|cs|ai|ml)\b/
  );
  let branch = branchMatch ? branchMatch[1].toUpperCase() : null;

  if (year || sem || branch) {
    return { year, sem, branch };
  }

  return null;
}
