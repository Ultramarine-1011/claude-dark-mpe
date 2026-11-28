[English](README.md) | [简体中文](README.zh-CN.md)

# Claude Dark for Markdown Preview Enhanced

A warm, low-saturation dark reading theme for **Markdown Preview Enhanced (MPE)** on macOS and Windows (Cursor & Visual Studio Code), paired with a high-contrast light paper style for printing and PDF export, syntax highlighting, CJK/Latin typography, and an interactive right-side table of contents for exported HTML.

> **Unofficial Community Theme**: This project is an independent, unofficial theme inspired by Claude's warm dark reading palette. It is not affiliated with, endorsed by, or sponsored by Anthropic, PBC. "Claude" is a trademark of Anthropic, PBC.

![Claude Dark screen preview with interactive right-side table of contents](docs/screenshots/dark-preview-toc.png)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/math-preview.png" alt="KaTeX math formulas, tables, CJK typography, and active TOC scroll-spy">
      <br><sub>KaTeX math formulas, tables &amp; active TOC scroll-spy</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/light-pdf-export.png" alt="Light paper PDF export with callouts, tables, code, and KaTeX">
      <br><sub>High-contrast light paper PDF export</sub>
    </td>
  </tr>
</table>

## Universal Installation (No Extension Patch)

1. Install **Markdown Preview Enhanced** (`shd101wyy.markdown-preview-enhanced`).
2. Open the Command Palette (`⌘⇧P` on macOS, `Ctrl+Shift+P` on Windows) and run **Markdown Preview Enhanced: Customize CSS (Global)**.
3. Back up any existing rules in the opened `style.less`, copy the entire contents of [`style.less`](style.less) into it, save, and reopen the MPE preview.
4. To avoid style bleed from built-in themes, set MPE's preview theme to `none.css` and code block theme to `default.css`.

Default global stylesheet paths in MPE 0.8.41 (overridden if `markdown-preview-enhanced.configPath` is set):

| OS | Global Stylesheet Path |
| --- | --- |
| macOS | `~/.local/state/crossnote/style.less` (or `$XDG_CONFIG_HOME/crossnote/style.less`) |
| Windows | `%USERPROFILE%\.crossnote\style.less` |

To uninstall, restore your backup or remove the Claude Dark rules from the global `style.less`.

## Advanced Installation (Menu Registration, One-Click Export & HTML Sidebar TOC)

Supports MPE **0.8.41 desktop** with Node.js 20+ on both macOS and Windows. The universal CSS installation remains fully functional without patching the extension.

1. Run **Open Extensions Folder** from the Command Palette (typically `~/.cursor/extensions/` or `~/.vscode/extensions/`, where `~` is `%USERPROFILE%` on Windows) and locate `shd101wyy.markdown-preview-enhanced-0.8.41*`.
2. Quit Cursor / VS Code, then run:

```sh
npm ci
npm run install:menus -- "/path/to/shd101wyy.markdown-preview-enhanced-0.8.41"
```

3. Reopen your editor, right-click inside the MPE preview, and select `claude-dark.css` under **Preview Theme → Dark** and **Code Block Theme → Dark** (or keep code block theme on `auto.css` to follow Claude Dark automatically). If you previously used universal installation, clear Claude Dark from global `style.less` first.

The installer verifies version `0.8.41`, backs up original extension files into `.claude-dark-backup`, automatically rolls back all modified files and partial backups if installation fails partway (e.g., if the editor still holds a file lock), and is idempotent—re-running `install:menus` updates the compiled CSS and patches cleanly. To restore the extension to its exact original state:

```sh
npm run uninstall:menus -- "/path/to/shd101wyy.markdown-preview-enhanced-0.8.41"
```

## One-Click HTML & PDF Export

After running `install:menus`, you can export and automatically open the result without opening an MPE preview first:

- **Inside the Editor**: From the Markdown editor context menu, Explorer context menu, or Command Palette (`⌘⇧P` / `Ctrl+Shift+P`):
  - `Claude Dark: Export HTML & Open`
  - `Claude Dark: Export PDF & Open`
- **From the CLI**:
  ```sh
  npm run export:html -- path/to/file.md
  npm run export:pdf -- path/to/file.md
  ```
  Optional flags: `--no-open` (skip opening the output file) and `--ext "<MPE extension dir>"` (auto-detects patched Cursor / VS Code MPE 0.8.41 by default).

Exports use MPE's native Crossnote engine and write `.html` / `.pdf` next to the source Markdown file. HTML exports run in MPE's `offline` mode—inlining stylesheets, KaTeX assets, Mermaid output, inline SVG icons, and the TOC script into a single self-contained file (with `@import-fonts: true` by default, Google Fonts web fonts still load when online and fall back to local system fonts when offline; see [Typography](#typography)). PDF exports use the light paper print theme (requires Chrome/Chromium or `markdown-preview-enhanced.chromePath`).

## Embedded Right-Side TOC in Exported HTML

When installed via `install:menus`, exported HTML files display an interactive right-side table of contents by default—no Markdown front-matter edits or `enableScriptExecution` required:

- Shares tokens, typography, and depth limit (`@toc-depth`, default `3`) with the editor preview TOC.
- Supports collapsible sections, smooth jump links, scroll-spy active highlighting, top-right toggle button, and a draggable left resize edge (double-click to reset width).
- Automatically collapses into a floating drawer at `<= 900px` and hides when printing.
- All TOC styles, inline SVG icons, and runtime JS are embedded directly in the HTML file; disable per document via Front Matter `html: { toc: false }`.

## Reading Parameters

Adjustable at the top of [`style.less`](style.less):

```less
@content-measure: none;   // "none" fills the pane beside TOC, or set e.g. 72ch / 820px
@font-size-body: 17.5px;
@line-height-body: 1.78;
@code-font-size: 13px;
@code-line-height: 1.65;
```

You can also override these per document by prepending a `<style>` block:

```html
<style>
.markdown-preview.markdown-preview {
  --content-measure: 64ch;
  --font-size: 16px;
  --line-height: 1.65;
}
</style>
```

## Color Palette

| Token | Screen (Dark) | Print / PDF (Light) | Role |
| --- | --- | --- | --- |
| `--bg-primary` | `#262624` | `#ffffff` | Page background |
| `--bg-secondary` | `#30302e` | `#f7f4ee` | TOC, blockquotes, table header (screen), Mermaid card |
| `--bg-deep` | `#1f1e1d` | `#f3f0e8` | Code blocks (screen), inline code, table header (print) |
| `--text-heading` | `#faf9f5` | `#1f1e1d` | Headings, strong emphasis |
| `--text-normal` | `#e8e6dc` | `#2a2824` | Body text, KaTeX math |
| `--text-muted` | `#c2c0b6` | `#5c5952` | Blockquotes, footnotes, TOC links |
| `--text-faint` | `#9c9a92` | `#7a776f` | Strikethrough, ordered markers, code comments/gutter |
| `--border-muted` | `#3d3d3a` | `#d9d3c7` | Subtle borders and dividers |
| `--border-bold` | `#4d4c48` | `#8a8478` | H2 divider (screen), `<kbd>` borders |
| `--accent` | `#d97757` | `#b85c3c` | H1 underline, quote edge, footnotes, active TOC, hover links |
| `--accent-blue` | `#6a9bcc` | `#2f5578` | Links, functions, info/note callouts |
| `--accent-green` | `#788c5d` | `#4f6840` | Strings, tip/success callouts |

## Typography

- **Body**: `Lora`, `Georgia`, `Noto Serif SC`, falling back to `Songti SC`, `STSong`, and `SimSun`.
- **Headings**: `Source Sans 3`, falling back to `-apple-system`, `Segoe UI`, `PingFang SC`, `Noto Sans SC`, and `Microsoft YaHei`.
- **Code**: `JetBrains Mono`, falling back to `Consolas` and `Menlo`.

Set `@import-fonts: false` in `style.less` before copying or running `npm run install:menus` if you require strictly air-gapped HTML/CSS with zero external Google Fonts `@import` requests (by default `@import-fonts: true` loads web fonts when online and falls back to local system fonts when offline).

## Document Front-Matter & Print Classes

- `headnum` / `headnum-h2` (number H2–H4), `headnum-h1` (number H1–H3), and `.nocount` on individual headings.
- `wrapcode` (wrap long lines in code blocks).
- Print utilities: `page-break` / `pagebreak`, `no-break` / `nobreak`, `keep-with-next`.

## Preview Verification

Open [`preview.md`](preview.md) in MPE to inspect typography, lists, tasks, definition lists, callouts, tables, syntax highlighting, KaTeX formulas, Mermaid diagrams, and footnotes. Export to HTML for the dark interactive layout and to PDF for the light paper print layout.

## License & Notices

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for interoperability, web font, and build dependency notices.
