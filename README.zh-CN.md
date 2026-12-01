[English](README.md) | [简体中文](README.zh-CN.md)

# Claude Dark & Light for Markdown Preview Enhanced

适用于 macOS、Windows 与 Linux 上 Cursor、Visual Studio Code 的 **Markdown Preview Enhanced（MPE）** 双主题套件，包含 **Claude Dark** 暖深色与 **Claude Light** 复古暖灰纸面（`#E6E2D8`）两种阅读体验。两套主题完全共用同一套中英文混排、数学公式、代码高亮、交互逻辑与 HTML/PDF 导出管线。

> **非官方主题声明**：本项目为受 Claude 暖色阅读风格启发的独立社区主题实现，与 Anthropic, PBC 无关，亦未获得其授权、认可或赞助。“Claude” 为 Anthropic, PBC 的商标。

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/dark-preview-toc.png" alt="Claude Dark 深色预览与右侧交互式目录">
      <br><sub>Claude Dark 深色预览与右侧交互式目录</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/light-preview-toc.png" alt="Claude Light 复古暖灰纸面（#E6E2D8）预览与右侧交互式目录">
      <br><sub>Claude Light 复古暖灰纸面（<code>#E6E2D8</code>）与交互式目录</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/math-preview.png" alt="KaTeX 数学公式、表格排版与右侧目录滚动高亮">
      <br><sub>KaTeX 数学公式、表格排版与目录滚动跟踪</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/light-pdf-export.png" alt="浅色纸面 PDF 导出效果：提示框、表格、代码与公式">
      <br><sub>高对比度浅色纸面 PDF 导出</sub>
    </td>
  </tr>
</table>

## 通用安装（无需修改扩展）

1. 安装 Markdown Preview Enhanced（扩展 ID `shd101wyy.markdown-preview-enhanced`）。
2. 打开命令面板（macOS 按 `⌘⇧P`，Windows / Linux 按 `Ctrl+Shift+P`），运行 **Markdown Preview Enhanced: Customize CSS (Global)**。
3. 如有现有规则，先备份编辑器打开的 `style.less`；将本仓库 [`style.less`](style.less) 全文复制进去并保存，然后重新打开 MPE 预览。
4. 如需在通用安装中切换为 Light 主题，只需将 `style.less` 顶部的 `@claude-theme: dark;` 改为 `@claude-theme: light;` 并保存即可。
5. 为避免内置主题叠加干扰，建议将 MPE 预览主题设为 `none.css`，代码块主题设为 `default.css`。

MPE 0.8.41 的默认全局样式路径如下（若设置了 `markdown-preview-enhanced.configPath` 则以该目录为准）：

| 系统 | 全局样式路径 |
| --- | --- |
| macOS / Linux | `~/.local/state/crossnote/style.less`（若设置了 `XDG_CONFIG_HOME` 则为 `$XDG_CONFIG_HOME/crossnote/style.less`） |
| Windows | `%USERPROFILE%\.crossnote\style.less` |

卸载时还原备份，或从全局 `style.less` 中移除 Claude Dark / Light 内容即可。

## 高级安装（注册菜单、主题切换、快捷导出与 HTML 侧边栏目录）

支持 macOS、Windows 与 Linux 上的 MPE **0.8.41 桌面版**（需 Node.js 20 或更新版本）。通用 CSS 安装方式仍然完整保留，无需修改扩展即可使用全部核心样式。

1. 在命令面板搜索 **Open Extensions Folder**（常见位置为 Cursor 的 `~/.cursor/extensions/` 或 VS Code 的 `~/.vscode/extensions/`，Windows 中 `~` 为 `%USERPROFILE%`），找到 `shd101wyy.markdown-preview-enhanced-0.8.41*` 目录。
2. 完全退出对应编辑器，在本仓库目录运行：

```sh
npm ci
npm run install:menus -- "MPE 扩展目录的完整路径"
```

3. 重新打开编辑器，可通过以下任一方式切换 Dark / Light 主题：
   - 在 MPE 预览右键菜单中从 **预览主题 → 暗色** 选择 `claude-dark.css` 或从 **预览主题 → 亮色** 选择 `claude-light.css`（代码块主题保持 `auto.css` 即可自动跟随，也可单独选择 `claude-dark.css` / `claude-light.css`）。
   - 或直接在命令面板（`⌘⇧P` / `Ctrl+Shift+P`）运行 **Claude Theme: Switch Dark / Light**，一键在 Dark 与 Light 间切换并同步匹配的代码块主题。
   若此前使用过通用安装，请先清空全局 `style.less` 中的 Claude 样式。

安装脚本会校验 MPE `0.8.41` 版本，并将原始文件备份到扩展目录内的 `.claude-dark-backup`。支持幂等重复运行以更新两套主题样式或补丁；若安装中途因文件被占用等原因失败，脚本会自动整体回滚所有已修改文件与临时备份。如需一键恢复原始扩展文件，运行：

```sh
npm run uninstall:menus -- "MPE 扩展目录的完整路径"
```

## 一键导出 HTML / PDF

完成高级安装后，无需提前打开 MPE 预览即可直接导出并在成功后自动打开：

- **编辑器内导出**：在 Markdown 编辑器右键菜单、资源管理器右键菜单或命令面板（`⌘⇧P` / `Ctrl+Shift+P`）中运行，导出主题与当前启用的 `claude-dark.css` 或 `claude-light.css` 保持一致：
  - `Claude Theme: Export HTML & Open`
  - `Claude Theme: Export PDF & Open`
  - `Claude Theme: Switch Dark / Light`
- **命令行导出**：
  ```sh
  npm run export:html -- path/to/file.md
  npm run export:pdf -- path/to/file.md
  npm run export:html -- path/to/file.md --theme light
  npm run export:pdf -- path/to/file.md --theme light
  ```
  可选参数：`--theme <dark|light>`（显式指定导出主题，覆盖编辑器当前配置）、`--no-open`（仅生成文件不自动打开）、`--ext "<MPE 扩展目录>"`（显式指定扩展目录；默认自动查找已打补丁的 Cursor / VS Code MPE 0.8.41）。

导出直接复用 MPE 原生 Crossnote 引擎，默认在源文件同目录生成同名 `.html` / `.pdf`。HTML 使用 MPE 的 `offline` 离线模式将样式表、KaTeX 资源、Mermaid 图形、内联 SVG 图标与目录脚本全量内嵌进单文件 HTML（默认 `@import-fonts: true` 时仍会保留 Google Fonts `@import` 规则，联网时加载在线字体，离线或不可达时自动回退至本地系统字体；详见[字体](#字体)）。Dark 主题 PDF 导出使用高对比度白底纸面打印样式，Light 主题 PDF 导出则整页保持柔和的 `#E6E2D8` 复古暖灰纸张底色（需本机安装 Chrome/Chromium 或已配置 `markdown-preview-enhanced.chromePath`）。

## 导出 HTML 侧边栏目录

执行高级安装后，导出的 HTML **默认在右侧显示交互式目录**，无需修改 Markdown 源文件，也不要求开启 `enableScriptExecution`：

- 视觉风格、设计 token 与深度限制（`@toc-depth`，默认 3 级）均与编辑器预览目录保持一致。
- 支持折叠/展开、平滑跳转、滚动跟踪高亮、右上角隐藏/显示按钮，以及拖拽左侧边缘调整宽度（双击恢复默认宽度）。
- 窄屏（`<= 900px`）自动收起为悬浮抽屉，打印与 PDF 导出时自动隐藏。
- 目录样式、内联 SVG 图标与交互脚本全量内嵌在单文件 HTML 中；可在单篇文档 Front Matter 中设置 `html: { toc: false }` 单独关闭。

## 阅读参数

可在 [`style.less`](style.less) 顶部直接调整：

```less
@content-measure: none;   // "none" 表示占满目录以外的全部预览宽度；也可设为 72ch 或 820px
@font-size-body: 17.5px;
@line-height-body: 1.78;
@code-font-size: 13px;
@code-line-height: 1.65;
```

也支持在单篇文档开头通过 `<style>` 覆盖变量：

```html
<style>
.markdown-preview.markdown-preview {
  --content-measure: 64ch;
  --font-size: 16px;
  --line-height: 1.65;
}
</style>
```

## 颜色规范

| Token | Claude Dark（屏幕） | Claude Light（屏幕与 PDF） | Claude Dark（打印 / PDF） | 用途 |
| --- | --- | --- | --- | --- |
| `--bg-primary` | `#262624` | `#e6e2d8` | `#ffffff` | 页面背景 |
| `--bg-secondary` | `#30302e` | `#dedad0` | `#f7f4ee` | 目录、引用、表头、Mermaid 卡片 |
| `--bg-deep` | `#1f1e1d` | `#dcd8ce` | `#f3f0e8` | 代码块底色、行内代码 |
| `--bg-hover` | `#353430` | `#d5d1c7` | `#f7f4ee` | Hover 背景（表格行、目录、按钮） |
| `--text-heading` | `#faf9f5` | `#292824` | `#1f1e1d` | 标题、加粗 |
| `--text-normal` | `#e8e6dc` | `#292824` | `#2a2824` | 正文、KaTeX/MathJax 公式 |
| `--text-muted` | `#c2c0b6` | `#57544c` | `#5c5952` | 引用、脚注、目录条目 |
| `--text-faint` | `#9c9a92` | `#6b685f` | `#7a776f` | 删除线、有序编号、代码注释与行号 |
| `--border-muted` | `#3d3d3a` | `#ccc8be` | `#d9d3c7` | 细边框与分隔线 |
| `--border-bold` | `#4d4c48` | `#b8b3a8` | `#8a8478` | H2 底线、`<kbd>` 边框、Mermaid 节点描边 |
| `--accent` | `#d97757` | `#d97757` | `#b85c3c` | 品牌强调色、H1 下划线、引用左线、任务复选框 |
| `--accent-text` | `#d97757` | `#a74d32` | `#b85c3c` | 强调文字（目录激活态、脚注、链接悬停） |
| `--link-color` | `#8fb4d6` | `#345d8c` | `#2f5578` | 链接、函数名 |
| `--selection` | `rgb(217 119 87 / 0.32)` | `#dfc4b1` | `#f0d9cc` | 文本选区 |

## 字体

- **正文**：`Lora`、`Georgia`、`Noto Serif SC`，本地回退至 `Songti SC`、`STSong`、`SimSun`。
- **标题与 UI**：`Source Sans 3`，本地回退至 `-apple-system`、`Segoe UI`、`PingFang SC`、`Noto Sans SC`、`Microsoft YaHei`。
- **代码**：`JetBrains Mono`，本地回退至 `Consolas`、`Menlo`。

默认 `@import-fonts: true` 时，CSS 中包含 Google Fonts 的 `@import` 规则（导出 HTML 在联网时加载在线字体，离线时自动回退至本地系统字体）；如需完全断网且不产生任何外部字体请求，请在复制或执行 `npm run install:menus` 前将 `style.less` 顶部的 `@import-fonts` 设为 `false`。

## 文档与打印类

- 标题编号：Front Matter 设置 `class: "headnum"` / `headnum-h2`（从 H2 开始编号）或 `headnum-h1`（从 H1 开始编号），单条标题可加 `.nocount` 跳过编号。
- 代码折行：`wrapcode`。
- 打印分页控制：`page-break` / `pagebreak`、`no-break` / `nobreak`、`keep-with-next`。

## 测试与预览

在 MPE 中打开 [`preview.md`](preview.md)，检查排版、列表、任务列表、定义列表、提示框、表格、代码高亮、KaTeX 公式、Mermaid 图与脚注。导出 HTML 应呈现暖深色带右侧目录布局，导出 PDF 应呈白底深字浅色纸面。

## 许可证与声明

本项目基于 [MIT License](LICENSE) 开源。第三方项目互操作、Web 字体与构建依赖说明请参阅 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
