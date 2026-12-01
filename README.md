[English](README.md) | [简体中文](README.zh-CN.md)

# Claude Dark & Light for Markdown Preview Enhanced

A pair of warm, low-saturation reading themes (**Claude Dark** and **Claude Light**) for **Markdown Preview Enhanced (MPE)** on macOS, Windows, and Linux (Cursor & Visual Studio Code), featuring paper-like contrast, syntax highlighting, CJK/Latin typography, KaTeX/MathJax math, Mermaid styling, one-click HTML/PDF export, and an interactive right-side table of contents for exported HTML.

> **Unofficial Community Theme**: This project is an independent, unofficial theme inspired by Claude's warm reading palette. It is not affiliated with, endorsed by, or sponsored by Anthropic, PBC. "Claude" is a trademark of Anthropic, PBC.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/dark-preview-toc.png" alt="Claude Dark screen preview with interactive right-side table of contents">
      <br><sub>Claude Dark preview &amp; interactive TOC</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/light-preview-toc.png" alt="Claude Light vintage paper (#E6E2D8) preview with interactive right-side table of contents">
      <br><sub>Claude Light vintage paper (<code>#E6E2D8</code>) &amp; interactive TOC</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/math-preview.png" alt="KaTeX math formulas, tables, CJK typography, and active TOC scroll-spy">
      <br><sub>KaTeX math formulas, tables &amp; active TOC scroll-spy</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/light-pdf-export.png" alt="Light paper PDF export with callouts, tables, code, and KaTeX">
      <br><sub>Light paper PDF export</sub>
    </td>
  </tr>
</table>

## Universal Installation (No Extension Patch)

1. Install **Markdown Preview Enhanced** (`shd101wyy.markdown-preview-enhanced`).
2. Open the Command Palette (`⌘⇧P` on macOS, `Ctrl+Shift+P` on Windows/Linux) and run **Markdown Preview Enhanced: Customize CSS (Global)**.
3. Back up any existing rules in the opened `style.less`, copy the entire contents of [`style.less`](style.less) into it, save, and reopen the MPE preview.
4. To switch between Dark and Light in universal installation, change `@claude-theme: dark;` at the top of `style.less` to `@claude-theme: light;` and save.
5. To avoid style bleed from built-in themes, set MPE's preview theme to `none.css` and code block theme to `default.css`.

Default global stylesheet paths in MPE 0.8.41 (overridden if `markdown-preview-enhanced.configPath` is set):

| OS | Global Stylesheet Path |
| --- | --- |
| macOS / Linux | `~/.local/state/crossnote/style.less` (or `$XDG_CONFIG_HOME/crossnote/style.less`) |
| Windows | `%USERPROFILE%\.crossnote\style.less` |

To uninstall, restore your backup or remove the Claude Dark / Light rules from the global `style.less`.

## Advanced Installation (Menu Registration, Theme Switcher, One-Click Export & HTML Sidebar TOC)

Supports MPE **0.8.41 desktop** with Node.js 20+ on macOS, Windows, and Linux. The universal CSS installation remains fully functional without patching the extension.

1. Run **Open Extensions Folder** from the Command Palette (typically `~/.cursor/extensions/` or `~/.vscode/extensions/`, where `~` is `%USERPROFILE%` on Windows) and locate `shd101wyy.markdown-preview-enhanced-0.8.41*`.
2. Quit Cursor / VS Code, then run:

```sh
npm ci
npm run install:menus -- "/path/to/shd101wyy.markdown-preview-enhanced-0.8.41"
```

3. Reopen your editor and choose your theme in either way:
   - Right-click inside the MPE preview: select `claude-dark.css` under **Preview Theme → Dark** (or `claude-light.css` under **Preview Theme → Light**), and keep **Code Block Theme** on `auto.css` (or select `claude-dark.css` / `claude-light.css` directly).
   - Or run **Claude Theme: Switch Dark / Light** from the Command Palette (`⌘⇧P` / `Ctrl+Shift+P`) to toggle both preview and matching code-block themes at once.
   If you previously used universal installation, clear Claude Dark / Light rules from global `style.less` first.

The installer verifies version `0.8.41`, backs up original extension files into `.claude-dark-backup`, automatically rolls back all modified files and partial backups if installation fails partway (e.g., if the editor still holds a file lock), and is idempotent—re-running `install:menus` updates both Dark and Light compiled CSS and patches cleanly. To restore the extension to its exact original state:

```sh
npm run uninstall:menus -- "/path/to/shd101wyy.markdown-preview-enhanced-0.8.41"
```

## One-Click HTML & PDF Export

After running `install:menus`, you can export and automatically open the result without opening an MPE preview first:

- **Inside the Editor**: From the Markdown editor context menu, Explorer context menu, or Command Palette (`⌘⇧P` / `Ctrl+Shift+P`), exports match your active `claude-dark.css` or `claude-light.css` preview theme:
  - `Claude Theme: Export HTML & Open`
  - `Claude Theme: Export PDF & Open`
  - `Claude Theme: Switch Dark / Light`
- **From the CLI**:
  ```sh
  npm run export:html -- path/to/file.md
  npm run export:pdf -- path/to/file.md
  npm run export:html -- path/to/file.md --theme light
  npm run export:pdf -- path/to/file.md --theme light
  ```
  Optional flags: `--theme <dark|light>` (overrides your editor's active Claude theme), `--no-open` (skip opening the output file), and `--ext "<MPE extension dir>"` (auto-detects patched Cursor / VS Code MPE 0.8.41 by default).

Exports use MPE's native Crossnote engine and write `.html` / `.pdf` next to the source Markdown file. HTML exports run in MPE's `offline` mode—inlining stylesheets, KaTeX assets, Mermaid output, inline SVG icons, and the TOC script into a single self-contained file (with `@import-fonts: true` by default, Google Fonts web fonts still load when online and fall back to local system fonts when offline; see [Typography](#typography)). Dark PDF exports switch to a high-contrast white paper print palette, while Light PDF exports preserve the warm vintage paper `#E6E2D8` palette seamlessly across the page (requires Chrome/Chromium or `markdown-preview-enhanced.chromePath`).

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

| Token | Claude Dark (Screen) | Claude Light (Screen & PDF) | Claude Dark (Print / PDF) | Role |
| --- | --- | --- | --- | --- |
| `--bg-primary` | `#262624` | `#e6e2d8` | `#ffffff` | Page background |
| `--bg-secondary` | `#30302e` | `#dedad0` | `#f7f4ee` | TOC, blockquotes, table header, Mermaid card |
| `--bg-deep` | `#1f1e1d` | `#dcd8ce` | `#f3f0e8` | Code blocks, inline code |
| `--bg-hover` | `#353430` | `#d5d1c7` | `#f7f4ee` | Hover background (table rows, TOC, buttons) |
| `--text-heading` | `#faf9f5` | `#292824` | `#1f1e1d` | Headings, strong emphasis |
| `--text-normal` | `#e8e6dc` | `#292824` | `#2a2824` | Body text, KaTeX/MathJax math |
| `--text-muted` | `#c2c0b6` | `#57544c` | `#5c5952` | Blockquotes, footnotes, TOC links |
| `--text-faint` | `#9c9a92` | `#6b685f` | `#7a776f` | Strikethrough, ordered markers, code comments/gutter |
| `--border-muted` | `#3d3d3a` | `#ccc8be` | `#d9d3c7` | Subtle borders and dividers |
| `--border-bold` | `#4d4c48` | `#b8b3a8` | `#8a8478` | H2 divider, `<kbd>` borders, Mermaid node strokes |
| `--accent` | `#d97757` | `#d97757` | `#b85c3c` | Brand accent, H1 underline, quote edge, task checkbox |
| `--accent-text` | `#d97757` | `#a74d32` | `#b85c3c` | Accent text (active TOC, footnotes, link hover) |
| `--link-color` | `#8fb4d6` | `#345d8c` | `#2f5578` | Links, functions |
| `--selection` | `rgb(217 119 87 / 0.32)` | `#dfc4b1` | `#f0d9cc` | Text selection |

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
