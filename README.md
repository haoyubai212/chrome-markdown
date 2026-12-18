# Chrome Markdown

[English](README.md) | [简体中文](README.zh-CN.md)

Open a local Markdown or JSON file in Chrome and browse nearby files in the same tab. Chrome Markdown renders documents, turns lists of records into sortable tables, and lets you explore nested JSON. It works offline and never changes your files.

![Chrome Markdown](design/browser-final.png)

## Install or update

1. Download `chrome-markdown-1.1.2.zip` from the [v1.1.2 release](https://github.com/haoyubai212/chrome-markdown/releases/tag/v1.1.2) and extract it to a folder you plan to keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Open **Details** for Chrome Markdown and turn on **Allow access to file URLs**.
5. Drag a local `.md` or `.json` file into Chrome.

**Updating an existing installation?** Replace the contents of the folder Chrome already loads with the files from the new ZIP. Click **Reload** on the extension card, then refresh any open documents. If you loaded `dist/` from a source checkout, rebuild it before reloading.

## Read JSON

The reader chooses a view based on the file's structure. For compatible arrays, use **Table** and **Tree** to switch views.

- **Table** opens by default for arrays of objects with similar fields. Click a column header to sort, or select a row to see full values in a side panel. The `#` column keeps each record's original array index even after sorting. The toolbar shows the record and field counts.
- **Tree** opens by default for configuration files, nested objects, and mixed arrays. Expand individual branches or the whole tree. Hover over a field to copy its original JSON value or a path such as `$[2].name`.
- **Source** appears only if parsing fails. For syntax errors, the reader highlights the first problem and reports its line and column. You can wrap long lines and copy the original text.

Long integer IDs retain their original digits. Objects with duplicate keys stay in the tree so each entry remains visible. The table and detail panel display paragraph and line break tags as plain-text breaks. JSON strings never run as HTML.

## Read Markdown

Open `.md`, `.markdown`, `.mdown`, `.mkd`, or `.mdx` files. The reader supports GitHub Flavored Markdown, syntax highlighting, KaTeX math, Mermaid diagrams, YAML frontmatter, and local images. It displays MDX as Markdown without running JSX.

Switch to **Outline** to jump to a heading. Relative links to local Markdown and JSON documents open in the reader. Heading links scroll within the page without changing the browser address.

## Browse a folder

Opening a file shows its parent folder in the sidebar. Subfolders load when you expand them. Press `⌘K` or `Ctrl+K` to search file names in the loaded tree. You can resize or hide the sidebar, change text size, switch between light and dark themes, and choose English or Simplified Chinese.

Selecting a file updates the current tab. Chrome's address bar keeps the file you opened first. The reader's path bar shows the file you are reading and lets you copy its full `file://` URL. Automatic refresh picks up changes saved by your editor.

To choose a different folder, click the extension icon in Chrome's toolbar and use **Open folder**.

## Privacy and permissions

- The extension reads files locally. It has no account, backend, telemetry, or remote scripts.
- Direct file access is limited to the opened file's parent folder and its descendants. The folder picker reads the folder you select. Both support Markdown, JSON, and local images.
- Chrome's `storage` permission saves reading preferences. Optional folder handles are stored in IndexedDB.
- The file tree skips `.git`, `.svn`, `.hg`, `node_modules`, `dist`, and `build`. Other hidden entries are hidden by default.
- DOMPurify sanitizes Markdown HTML. Mermaid runs with `securityLevel: strict`.

## Build from source

```bash
npm ci
npm run build
```

Load the generated `dist/` folder using the installation steps above.

```bash
npm run dev       # http://127.0.0.1:5173/reader.html?demo=1
npm run lint
npm test
npm run package   # releases/chrome-markdown-1.1.2.zip
```

## License

[MIT](LICENSE)
