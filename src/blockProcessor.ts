import '@logseq/libs';
import { PageCache } from './pageCache';
import { findUnlinkedPages } from './linkMatcher';
import { applyLinks, contentHasChanged } from './contentModifier';

// Performance guard: skip very long blocks
const MAX_BLOCK_LENGTH = 10000;

/**
 * Process a block: find unlinked pages and add links
 * 
 * @param blockUuid - UUID of the block to process
 * @param pageCache - Page cache instance
 * @param settings - Plugin settings
 */
export async function processBlock(
  blockUuid: string,
  pageCache: PageCache,
  settings: any
): Promise<void> {
  try {
    // Get the block
    const block = await logseq.Editor.getBlock(blockUuid);
    
    if (!block || !block.content) {
      return;
    }

    const content = block.content;

    // Performance guard: skip very long blocks
    if (content.length > MAX_BLOCK_LENGTH) {
      console.warn(`Block too long (${content.length} chars), skipping`);
      return;
    }

    // Skip empty blocks
    if (content.trim().length === 0) {
      return;
    }

    // Get available pages
    const availablePages = pageCache.getPagesByLength();
    
    if (availablePages.length === 0) {
      return;
    }

    // Find unlinked pages
    const minWordLength = settings?.minWordLength || 3;
    const matches = findUnlinkedPages(content, availablePages, minWordLength);

    if (matches.length === 0) {
      return;
    }

    // Apply links
    const newContent = applyLinks(content, matches);

    // Update block if content changed
    if (contentHasChanged(content, newContent)) {
      await logseq.Editor.updateBlock(blockUuid, newContent);

      // Show notification if enabled
      if (settings?.showNotifications) {
        const pageNames = matches.map(m => m.pageName).join(', ');
        logseq.App.showMsg(
          `🔗 Added ${matches.length} link${matches.length > 1 ? 's' : ''}: ${pageNames}`,
          'success',
          { timeout: 3000 }
        );
      }
    }
  } catch (error) {
    console.error(`Error processing block ${blockUuid}:`, error);
    // Don't throw - we don't want to break the plugin for one failed block
  }
}
