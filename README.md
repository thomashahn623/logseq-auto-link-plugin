# 🔗 Logseq Auto Link Plugin

Automatically add missing page links to your Logseq blocks after pressing Enter. This plugin intelligently detects existing page names in your text and converts them to proper `[[page links]]` without any manual effort.

## ✨ Features

- **Automatic Link Detection**: Finds existing page names in your blocks and auto-links them
- **Smart Matching**: Uses greedy algorithm to prefer longer, more specific matches (e.g., "JavaScript" over "Java")
- **Case-Insensitive**: Detects page names regardless of case
- **Performance Optimized**: Cached page list with throttled refresh
- **Non-Intrusive**: Only processes blocks after you press Enter
- **Configurable**: Adjustable minimum word length and optional notifications

## 📦 Installation

### Option 1: Manual Installation

1. Download the latest release from the [Releases page](https://github.com/your-username/logseq-auto-link-plugin/releases)
2. Unzip the file
3. Open Logseq → Settings → Plugins → Load unpacked plugin
4. Select the unzipped folder

### Option 2: From Logseq Marketplace

*(Coming soon)*

Search for "Auto Link Plugin" in the Logseq Marketplace and click Install.

## 🚀 Usage

1. **Write your content** as usual in Logseq
2. **Press Enter** to create a new block
3. The plugin automatically detects unlinked page names and adds `[[brackets]]`

### Example

**Before** (you type and press Enter):
```
Need to review the JavaScript documentation for the new project
```

**After** (automatic):
```
Need to review the [[JavaScript]] documentation for the new [[project]]
```

*(Assuming pages "JavaScript" and "project" exist in your graph)*

## ⚙️ Configuration

Access settings via: **Settings → Plugins → Auto Link Plugin**

### Available Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| **Enable Auto-Linking** | Boolean | `true` | Master toggle for the plugin |
| **Minimum Word Length** | Number | `3` | Only link words with at least this many characters |
| **Show Notifications** | Boolean | `false` | Display a notification when links are added |

## 🔧 Development

### Prerequisites

- Node.js 16+ and npm
- Logseq installed

### Setup

```bash
# Clone the repository
git clone https://github.com/your-username/logseq-auto-link-plugin.git
cd logseq-auto-link-plugin

# Install dependencies
npm install

# Build the plugin
npm run build

# Or watch for changes during development
npm run build:watch
```

### GitHub Release (Logseq)

Beim Push eines Tags im Format `v*` wird automatisch ein GitHub Release erzeugt.
Dabei wird ein ZIP gebaut, das `dist/`, `package.json`, `README.md` und `LICENSE` enthält.

Wichtig für Pull Requests mit Änderungen:
- Bitte immer die Version in `package.json` erhöhen.
- Anschließend nach dem Merge ein neues Tag im Format `vX.Y.Z` pushen, damit das Release automatisch erstellt wird.

Beispiel:

```bash
git tag v1.0.1
git push origin v1.0.1
```

### Loading in Logseq

1. Open Logseq → Settings → Plugins
2. Enable "Developer mode"
3. Click "Load unpacked plugin"
4. Select the plugin directory

### Project Structure

```
logseq-auto-link-plugin/
├── src/
│   ├── main.ts              # Plugin entry point
│   ├── pageCache.ts         # Page caching system
│   ├── linkMatcher.ts       # Link detection algorithm
│   ├── contentModifier.ts   # Content replacement logic
│   └── blockProcessor.ts    # Block processing pipeline
├── dist/                    # Build output
├── package.json
├── tsconfig.json
├── esbuild.config.js
└── README.md
```

## 🧠 How It Works

1. **Cache Building**: On startup, the plugin loads all page names from your graph
2. **Event Listening**: Monitors block changes (triggered after you press Enter)
3. **Smart Matching**: Uses a greedy algorithm that:
   - Prioritizes longer page names (e.g., "JavaScript" before "Java")
   - Matches whole words only (case-insensitive)
   - Avoids overlapping matches
   - Skips already-linked text
4. **Link Application**: Wraps detected page names in `[[double brackets]]`
5. **Cache Updates**: Automatically refreshes when new pages are created

## 🎯 Technical Details

- **Debouncing**: 300ms delay after block changes to avoid performance issues
- **Performance Guard**: Skips blocks longer than 10,000 characters
- **Cache Throttling**: Maximum one cache refresh per 5 seconds
- **Regex-based**: Efficient whole-word boundary matching
- **Position Tracking**: Prevents overlapping matches

## 🐛 Troubleshooting

### Links aren't being added

1. **Check if plugin is enabled**: Settings → Plugins → Auto Link Plugin
2. **Verify pages exist**: The plugin only links to existing pages
3. **Check minimum word length**: Words shorter than the setting are ignored
4. **Try refreshing**: Reload Logseq to rebuild the page cache

### Performance issues

1. **Large graphs**: The plugin is optimized but may have slight delay on graphs with 10,000+ pages
2. **Disable notifications**: Turn off "Show Notifications" in settings
3. **Increase minimum word length**: Higher values = fewer matches = faster processing

### False positives

If common words are being linked unintentionally:
- Increase "Minimum Word Length" setting
- Consider renaming pages with overly generic names

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- Built with [Logseq Plugin SDK](https://github.com/logseq/logseq-plugin-sdk)
- Inspired by the Logseq community's need for better linking workflows

## 📧 Support

For issues, questions, or suggestions:
- Open an [issue on GitHub](https://github.com/your-username/logseq-auto-link-plugin/issues)
- Discuss in the [Logseq Discord](https://discord.gg/logseq)

---

Made with ❤️ for the Logseq community
