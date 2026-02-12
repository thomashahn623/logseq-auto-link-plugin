import '@logseq/libs';
import { PageCache } from './pageCache';
import { processBlock } from './blockProcessor';

let pageCache: PageCache;
let debounceTimers = new Map<string, NodeJS.Timeout>();

async function main() {
  console.log('🔗 Auto Link Plugin loaded');

  // Initialize settings schema
  logseq.useSettingsSchema([
    {
      key: 'enabled',
      type: 'boolean',
      title: 'Enable Auto-Linking',
      description: 'Automatically add page links when pressing Enter',
      default: true,
    },
    {
      key: 'minWordLength',
      type: 'number',
      title: 'Minimum Word Length',
      description: 'Minimum length for words to be considered for linking',
      default: 3,
    },
    {
      key: 'showNotifications',
      type: 'boolean',
      title: 'Show Notifications',
      description: 'Show a notification when links are added',
      default: false,
    },
  ]);

  // Initialize page cache
  pageCache = new PageCache();
  await pageCache.initialize();

  // Listen for block changes (triggered after Enter)
  logseq.DB.onChanged(async (event) => {
    // Check if plugin is enabled
    const settings = logseq.settings;
    if (!settings?.enabled) {
      return;
    }

    // Filter by operation type - only process when blocks are saved or inserted
    const outlinerOp = event.txMeta?.outlinerOp;
    
    // Only process on save-block (user finished editing) or insert-blocks (Enter pressed)
    if (outlinerOp !== 'save-block' && outlinerOp !== 'insert-blocks') {
      return;
    }

    // Process blocks that were inserted or updated
    if (event.blocks) {
      for (const block of event.blocks) {
        if (block.uuid) {
          let blockToProcess = block.uuid;
          
          // If this is insert-blocks (new block created), process the PREVIOUS block instead
          if (outlinerOp === 'insert-blocks') {
            try {
              const currentBlock = await logseq.Editor.getBlock(block.uuid, { includeChildren: false });
              
              // Try to get previous sibling by ID
              if (currentBlock?.left?.id) {
                const prevBlock = await logseq.Editor.getBlock(currentBlock.left.id);
                if (prevBlock?.uuid) {
                  blockToProcess = prevBlock.uuid;
                }
              } else if (currentBlock?.parent?.id) {
                // No previous sibling, try parent
                const parentBlock = await logseq.Editor.getBlock(currentBlock.parent.id);
                if (parentBlock && parentBlock.uuid && !parentBlock.page) {
                  // Parent is a block (not a page), process it
                  blockToProcess = parentBlock.uuid;
                } else {
                  // New block has no previous sibling and parent is page - skip
                  continue;
                }
              } else {
                // No previous block found - skip
                continue;
              }
            } catch (error) {
              console.error('Error finding previous block:', error);
              continue;
            }
          }
          
          // Debounce: wait 300ms after last change before processing
          const existingTimer = debounceTimers.get(blockToProcess);
          if (existingTimer) {
            clearTimeout(existingTimer);
          }

          const timer = setTimeout(async () => {
            try {
              await processBlock(blockToProcess, pageCache, settings);
            } catch (error) {
              console.error('Error processing block:', error);
            }
            debounceTimers.delete(blockToProcess);
          }, 300);

          debounceTimers.set(blockToProcess, timer);
        }
      }
    }
  });

  console.log('✅ Auto Link Plugin ready');
}

// Bootstrap
logseq.ready(main).catch(console.error);
