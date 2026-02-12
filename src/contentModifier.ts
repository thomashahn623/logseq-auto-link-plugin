import { Match } from './linkMatcher';

/**
 * Apply page links to block content based on matches.
 * Processes matches in reverse order (end to start) to preserve positions.
 * 
 * @param content - The original block content
 * @param matches - Array of matches to apply
 * @returns Modified content with links added
 */
export function applyLinks(content: string, matches: Match[]): string {
  if (matches.length === 0) {
    return content;
  }

  let result = content;

  // Process matches in reverse order to maintain correct positions
  const sortedMatches = [...matches].sort((a, b) => b.start - a.start);

  for (const match of sortedMatches) {
    // Extract parts: before match, matched text, after match
    const before = result.substring(0, match.start);
    const after = result.substring(match.end);

    // Create link with original page name case
    const link = `[[${match.pageName}]]`;

    // Reconstruct content
    result = before + link + after;
  }

  return result;
}

/**
 * Check if two strings are effectively the same (for comparison after linking)
 */
export function contentHasChanged(original: string, modified: string): boolean {
  return original !== modified;
}
