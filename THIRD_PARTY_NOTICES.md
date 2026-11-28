# Third-Party Notices

This repository (`claude-dark-mpe`) is an independent implementation authored under the MIT License (`Copyright (c) 2026 Ultramarine-1011`, see [LICENSE](LICENSE)). All stylesheet rules, inline SVG icon geometries, menu installer logic, HTML TOC runtime, and CLI export helpers in this repository are independently implemented for this project without copying third-party stylesheet code.

## Unofficial Theme & Trademark Notice

This is an independent, unofficial community theme inspired by Claude's warm dark palette. It is not affiliated with, endorsed by, or sponsored by Anthropic, PBC. "Claude" is a trademark of Anthropic, PBC.

## Community Conventions Reference

Optional document front-matter and print utility class names (`headnum` / `headnum-h1` / `headnum-h2`, `nocount`, `wrapcode`, `page-break` / `pagebreak`, `no-break` / `nobreak`, `keep-with-next`) follow common Markdown Preview Enhanced community conventions (popularized in themes such as `midvok/markdown-preview-theme`). All CSS/Less rules in `style.less` are independently written against MPE's DOM structure and standard CSS specifications.

## Host Extension Interoperability

- **Markdown Preview Enhanced** (`shd101wyy/markdown-preview-enhanced`, v0.8.41)
  - License: University of Illinois/NCSA Open Source License
  - Source: <https://github.com/shd101wyy/markdown-preview-enhanced>
  - Relationship: Not bundled or redistributed. When the user opts in via `npm run install:menus`, the installer registers `claude-dark.css` and export commands in the user's local MPE installation after backing up original files to `.claude-dark-backup`, automatically rolls back partial edits if installation fails, and preserves `.claude-dark-backup` if rollback itself encounters an error so the user can recover MPE. Original files can be restored at any time with `npm run uninstall:menus`.

## Optional External Web Fonts

By default (`@import-fonts: true` in `style.less`), the compiled CSS includes a Google Fonts `@import` rule requesting the following open-source font families (none are bundled in this repository):

- **Lora** — SIL Open Font License 1.1
- **Noto Serif SC** — SIL Open Font License 1.1
- **Source Sans 3** — SIL Open Font License 1.1
- **JetBrains Mono** — SIL Open Font License 1.1

When exported HTML files are opened offline (or where Google Fonts is unavailable), the browser falls back gracefully to local system fonts. Set `@import-fonts: false` in `style.less` before compiling or installing if you need strictly zero external network requests.

## Development Dependencies

The following npm package (and its transitive dependencies recorded in `package-lock.json`) is used solely at build/install time to compile `style.less` and is not bundled into the repository:

- **less** (`4.9.1`) — Apache-2.0
  - Transitive dependencies (all permissive licenses: `MIT`, `BSD-3-Clause`, `BlueOak-1.0.0`): `copy-anything`, `debug`, `errno`, `graceful-fs`, `iconv-lite`, `is-what`, `lodash.merge`, `make-dir`, `mime`, `ms`, `needle`, `parse-node-version`, `probe-image-size`, `prr`, `safer-buffer`, `sax`, `source-map`.
