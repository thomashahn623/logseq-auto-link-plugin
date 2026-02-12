import '@logseq/libs';

/**
 * Cache for all page names in the graph.
 * Automatically refreshes when the database changes.
 */
export class PageCache {
  private pages: string[] = [];
  private pagesByLength: string[] = [];
  private lastRefresh: number = 0;
  private readonly THROTTLE_MS = 5000; // Max 1 refresh per 5 seconds
  private isRefreshing: boolean = false;

  async initialize(): Promise<void> {
    await this.refreshCache();

    // Listen for database changes to keep cache up to date
    logseq.DB.onChanged(async () => {
      await this.refreshCache();
    });
  }

  /**
   * Load all pages from Logseq and sort them by length (longest first)
   */
  async refreshCache(): Promise<void> {
    const now = Date.now();
    
    // Throttle: prevent too frequent refreshes
    if (this.isRefreshing || now - this.lastRefresh < this.THROTTLE_MS) {
      return;
    }

    this.isRefreshing = true;
    this.lastRefresh = now;

    try {
      const allPages = await logseq.Editor.getAllPages();
      
      if (allPages) {
        // Extract page names (original names)
        this.pages = allPages
          .map(page => page.originalName || page.name)
          .filter(name => name && name.trim().length > 0);

        // Sort by length (longest first) for greedy matching
        this.pagesByLength = [...this.pages].sort((a, b) => b.length - a.length);
      }
    } catch (error) {
      console.error('Error refreshing page cache:', error);
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * Get all pages sorted by length (longest first)
   */
  getPagesByLength(): string[] {
    return this.pagesByLength;
  }

  /**
   * Get all pages
   */
  getAllPages(): string[] {
    return this.pages;
  }

  /**
   * Check if a page exists (case-insensitive)
   */
  hasPage(pageName: string): boolean {
    const lowerName = pageName.toLowerCase();
    return this.pages.some(p => p.toLowerCase() === lowerName);
  }
}
