/**
 * Represents a match found in the block content
 */
export interface Match {
  text: string;        // The matched text in the original content
  start: number;       // Start position in the content
  end: number;         // End position in the content
  pageName: string;    // The page name to link to (with original case)
}

/**
 * Find unlinked page names in block content.
 * Uses greedy matching algorithm (longest matches first) to avoid overlaps.
 * 
 * @param blockContent - The raw content of the block
 * @param availablePages - All page names, sorted by length (longest first)
 * @param minWordLength - Minimum word length to consider for linking
 * @returns Array of matches to be linked
 */
export function findUnlinkedPages(
  blockContent: string,
  availablePages: string[],
  minWordLength: number = 3
): Match[] {
  const matches: Match[] = [];
  
  // Track which positions are already matched to avoid overlaps
  const matchedPositions = new Set<number>();

  // Iterate through pages (already sorted by length, longest first)
  for (const pageName of availablePages) {
    // Skip if page name is too short
    if (pageName.length < minWordLength) {
      continue;
    }

    // Create regex for case-insensitive whole-word matching
    // Escape special regex characters in page name
    const escapedPageName = pageName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pageRegex = new RegExp(`\\b${escapedPageName}\\b`, 'gi');

    let match: RegExpExecArray | null;
    while ((match = pageRegex.exec(blockContent)) !== null) {
      const matchStart = match.index;
      const matchEnd = matchStart + match[0].length;

      // Check if this position overlaps with existing matches
      let hasOverlap = false;
      for (let i = matchStart; i < matchEnd; i++) {
        if (matchedPositions.has(i)) {
          hasOverlap = true;
          break;
        }
      }

      if (!hasOverlap) {
        // Check if already linked (look for [[ before and ]] after)
        const beforeMatch = blockContent.substring(Math.max(0, matchStart - 2), matchStart);
        const afterMatch = blockContent.substring(matchEnd, Math.min(blockContent.length, matchEnd + 2));
        
        // Skip if already part of a link
        const isAlreadyLinked = beforeMatch.includes('[[') || afterMatch.includes(']]');
        
        // Also check if we're inside a link by looking backwards
        const textBeforeMatch = blockContent.substring(0, matchStart);
        const lastOpenBracket = textBeforeMatch.lastIndexOf('[[');
        const lastCloseBracket = textBeforeMatch.lastIndexOf(']]');
        const isInsideLink = lastOpenBracket > lastCloseBracket;

        if (!isAlreadyLinked && !isInsideLink) {
          matches.push({
            text: match[0],
            start: matchStart,
            end: matchEnd,
            pageName: pageName, // Use original case for the link
          });

          // Mark these positions as matched
          for (let i = matchStart; i < matchEnd; i++) {
            matchedPositions.add(i);
          }
        }
      }
    }
  }

  // Sort matches by position (for easier processing)
  return matches.sort((a, b) => a.start - b.start);
}
