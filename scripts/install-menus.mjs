import { constants } from 'node:fs';
import { access, copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import less from 'less';

const theme = 'claude-dark.css';
const supportedVersion = '0.8.41';
const commandKinds = ['preview-theme', 'code-block-theme'];

const markdownEditorWhen =
  '(resourceExtname =~ /\\.(md|markdown|mdown|mkdn|mkd|rmd|qmd|mdx)$/ || editorLangId =~ /^(markdown|quarto|prompt|instructions|chatagent|skill)$/) && !isWeb';
const markdownExplorerWhen =
  '(resourceExtname =~ /\\.(md|markdown|mdown|mkdn|mkd|rmd|qmd|mdx)$/ || resourceLangId =~ /^(markdown|quarto|prompt|instructions|chatagent|skill)$/) && !isWeb';

const contributedCommands = [
  {
    command: 'claude-dark.exportHtmlAndOpen',
    title: 'Claude Dark: Export HTML & Open',
    enablement: '!isWeb',
  },
  {
    command: 'claude-dark.exportPdfAndOpen',
    title: 'Claude Dark: Export PDF & Open',
    enablement: '!isWeb',
  },
];

const tocAnchor =
  `if(this.notebook.config.enableScriptExecution&&!r.isPresentationMode&&!n.isForPrint&&(!("html"in r)||r.html&&r.html.toc!==!1)&&(ge=\`<div class="md-sidebar-toc">\${this.tocHTML}</div>\`,He='<a id="sidebar-toc-btn">\\u2261</a>',be=\`
<script>
\${r.html&&r.html.toc?"document.body.setAttribute('html-show-sidebar-toc', true)":""}
var sidebarTOCBtn = document.getElementById('sidebar-toc-btn')
sidebarTOCBtn.addEventListener('click', function(event) {
  event.stopPropagation()
  if (document.body.hasAttribute('html-show-sidebar-toc')) {
    document.body.removeAttribute('html-show-sidebar-toc')
  } else {
    document.body.setAttribute('html-show-sidebar-toc', true)
  }
})
</script>
      \`),`;

const commandsAnchor = 'e.subscriptions.push(lr.commands.registerCommand("_crossnote.htmlExport",st)),';
const exportsAnchor = 'var yau={};Mu(yau,{activate:()=>Cau});module.exports=Hi(yau);';

function replaceOnce(source, original, replacement, label) {
  if (source.includes(replacement)) return source;
  const index = source.indexOf(original);
  if (index === -1 || source.indexOf(original, index + original.length) !== -1) {
    throw new Error(`找不到唯一的 MPE ${label} 注册位置，请使用 README 中的通用安装。`);
  }
  return source.replace(original, () => replacement);
}

function upsertMarkedBlock(source, markerName, original, replacementBody, label) {
  const startMarker = `/*CLAUDE_DARK_${markerName}_START*/`;
  const endMarker = `/*CLAUDE_DARK_${markerName}_END*/`;
  const fullBlock = `${startMarker}${replacementBody}${endMarker}`;

  const startIndex = source.indexOf(startMarker);
  const endIndex = source.indexOf(endMarker);
  if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
    return source.slice(0, startIndex) + fullBlock + source.slice(endIndex + endMarker.length);
  }
  return replaceOnce(source, original, fullBlock, label);
}

function upsertArrayEntries(array, entries, keyFn) {
  for (const entry of entries) {
    const key = keyFn(entry);
    const idx = array.findIndex((item) => keyFn(item) === key);
    if (idx === -1) {
      array.push(entry);
    } else {
      array[idx] = entry;
    }
  }
}

function registerSettings(manifest) {
  const properties = manifest.contributes.configuration.properties;
  for (const key of ['previewTheme', 'codeBlockTheme']) {
    const setting = properties[`markdown-preview-enhanced.${key}`];
    if (!setting.enum.includes(theme)) setting.enum.push(theme);
    if (setting.markdownEnumDescriptions?.length === setting.enum.length - 1) {
      setting.markdownEnumDescriptions.splice(setting.enum.indexOf(theme), 0, 'Claude Dark');
    }
  }

  manifest.contributes.commands ??= [];
  upsertArrayEntries(manifest.contributes.commands, contributedCommands, (item) => item.command);

  manifest.contributes.menus ??= {};
  manifest.contributes.menus['editor/context'] ??= [];
  upsertArrayEntries(
    manifest.contributes.menus['editor/context'],
    [
      { command: 'claude-dark.exportHtmlAndOpen', when: markdownEditorWhen, group: 'markdown-preview-enhanced@10' },
      { command: 'claude-dark.exportPdfAndOpen', when: markdownEditorWhen, group: 'markdown-preview-enhanced@11' },
    ],
    (item) => item.command,
  );

  manifest.contributes.menus['explorer/context'] ??= [];
  upsertArrayEntries(
    manifest.contributes.menus['explorer/context'],
    [
      { command: 'claude-dark.exportHtmlAndOpen', when: markdownExplorerWhen, group: 'markdown-preview-enhanced@10' },
      { command: 'claude-dark.exportPdfAndOpen', when: markdownExplorerWhen, group: 'markdown-preview-enhanced@11' },
    ],
    (item) => item.command,
  );
}

function registerMenu(source, kind) {
  const originalId = `select-${kind}-atom-dark`;
  const themeId = `select-${kind}-claude-dark`;
  const command = `case"${originalId}":`;
  const item = source.match(
    new RegExp(`\\w+\\.default\\.createElement\\(\\w+,\\{id:"${originalId}"[^\\n]*?"atom-dark\\.css"\\)\\),`),
  )?.[0];
  if (!item) throw new Error(`找不到 MPE 的 ${kind} 菜单，请使用 README 中的通用安装。`);

  const themeItem = item.replace(originalId, themeId).replaceAll('atom-dark.css', theme);
  source = replaceOnce(source, command, `case"${themeId}":${command}`, kind);
  return replaceOnce(source, item, item + themeItem, kind);
}

function buildTocBlock(tocRuntimeScript) {
  const scriptLiteral = JSON.stringify(tocRuntimeScript);
  return (
    `if(!r.isPresentationMode&&!n.isForPrint&&(typeof r.html!=="object"||r.html===null||r.html.toc!==!1)&&this.tocHTML){` +
    `ge='<div class="md-sidebar-toc"><div class="md-sidebar-toc-resize-handle" title="Drag to resize"></div><div class="md-sidebar-toc-content">'+this.tocHTML+'</div></div>';` +
    `He='<button id="sidebar-toc-btn" type="button" aria-label="Toggle table of contents" title="Toggle table of contents"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 5h14M3 10h14M3 15h14"/></svg></button>';` +
    `be="\\n<script>\\n"+${scriptLiteral}+"\\n</script>\\n";` +
    `}if(`
  );
}

function buildCommandsBlock() {
  const handler = `async function __claudeDarkRunExport(uriArg,format){try{if(F2()){lr.window.showErrorMessage(lr.l10n.t("Not supported in MPE web extension."));return}let ed=lr.window.activeTextEditor;let target=uriArg&&typeof uriArg.fsPath==="string"?uriArg:ed?.document?.uri;if(!target){lr.window.showWarningMessage(lr.l10n.t("Open a markdown file first."));return}if(target.scheme!=="file"){lr.window.showWarningMessage("Claude Dark export only supports local files.");return}let openDoc=ed&&ed.document&&ed.document.uri.toString()===target.toString()?ed.document:lr.workspace.textDocuments.find(d=>d.uri.toString()===target.toString()||d.uri.fsPath===target.fsPath);if(openDoc){if(!Kf(openDoc)){lr.window.showWarningMessage(lr.l10n.t("Open a markdown file first."));return}if(openDoc.isDirty){let saved=await openDoc.save();if(!saved)return}}else{let exts=ki("markdownFileExtensions")??[];let ext=eD.extname(target.fsPath).toLowerCase();if(!exts.includes(ext)){lr.window.showWarningMessage(lr.l10n.t("Open a markdown file first."));return}}await lr.window.withProgress({location:lr.ProgressLocation.Notification,title:format==="pdf"?"Claude Dark: Exporting PDF...":"Claude Dark: Exporting HTML..."},async()=>{let provider=await a(target);let engine=provider.getEngine(target);if(format==="pdf"){let out=await engine.chromeExport({fileType:"pdf",openFileAfterGeneration:!0});lr.window.showInformationMessage(\`File \${i6.basename(out)} was created at path: \${out}\`)}else{let out=await engine.htmlExport({offline:!0});R5e(out);lr.window.showInformationMessage(lr.l10n.t("File {name} was created at path: {path}",{name:i6.basename(out),path:out}))}})}catch(err){lr.window.showErrorMessage(String(err))}}`;
  return (
    commandsAnchor +
    `(()=>{${handler}` +
    `e.subscriptions.push(lr.commands.registerCommand("claude-dark.exportHtmlAndOpen",u=>__claudeDarkRunExport(u,"html")));` +
    `e.subscriptions.push(lr.commands.registerCommand("claude-dark.exportPdfAndOpen",u=>__claudeDarkRunExport(u,"pdf")));` +
    `})(),`
  );
}

function buildCliExportsBlock() {
  return (
    `async function __claudeDarkExport({filePath,format="html",open=!0,config={}}={}){` +
    `const p=require("node:path");` +
    `const abs=p.resolve(filePath);` +
    `let nbDir=p.dirname(abs);` +
    `Pv.setCrossnoteBuildDirectory(p.resolve(__dirname,"../../crossnote"));` +
    `const nb=await dhr.init({notebookPath:nbDir,config:{previewTheme:"${theme}",codeBlockTheme:"${theme}",...config}});` +
    `const engine=nb.getNoteMarkdownEngine(abs);` +
    `if(format==="pdf"){return await engine.chromeExport({fileType:"pdf",openFileAfterGeneration:!!open});}` +
    `const out=await engine.htmlExport({offline:!0});` +
    `if(open)R5e(out);` +
    `return out;` +
    `}` +
    `var yau={};Mu(yau,{activate:()=>Cau,claudeDarkExport:()=>__claudeDarkExport});module.exports=Hi(yau);`
  );
}

async function writeAtomic(path, content) {
  const temporary = `${path}.claude-dark-${process.pid}.tmp`;
  try {
    await writeFile(temporary, content);
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function readManifest(filePath) {
  const text = await readFile(filePath, 'utf8');
  return { text, manifest: JSON.parse(text) };
}

function assertSupportedManifest(manifest) {
  if (
    manifest.publisher !== 'shd101wyy' ||
    manifest.name !== 'markdown-preview-enhanced' ||
    manifest.version !== supportedVersion ||
    manifest.main !== './out/native/extension.js'
  ) {
    throw new Error(`菜单安装支持 MPE ${supportedVersion} 桌面版，请使用 README 中的通用安装。`);
  }
}

async function readBaselineFile(root, backupRoot, relativePath) {
  const backupPath = join(backupRoot, relativePath);
  try {
    return await readFile(backupPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return await readFile(join(root, relativePath), 'utf8');
  }
}

async function pathExists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function readOptionalBuffer(targetPath) {
  try {
    return await readFile(targetPath);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    if (error.code === 'EISDIR') return undefined;
    throw error;
  }
}

async function rollbackChanges({ modifiedFiles, createdBackups, backupRoot, backupRootExisted }) {
  const rollbackErrors = [];

  for (const { path, previousContent } of [...modifiedFiles].reverse()) {
    if (previousContent === undefined) continue;
    try {
      if (previousContent === null) {
        await rm(path, { force: true });
      } else {
        await writeAtomic(path, previousContent);
      }
    } catch (err) {
      rollbackErrors.push(`${path}: ${err.message}`);
    }
  }

  if (rollbackErrors.length === 0) {
    for (const backupPath of createdBackups) {
      try {
        await rm(backupPath, { force: true });
      } catch (err) {
        rollbackErrors.push(`${backupPath}: ${err.message}`);
      }
    }

    if (!backupRootExisted) {
      try {
        await rm(backupRoot, { recursive: true, force: true });
      } catch (err) {
        rollbackErrors.push(`${backupRoot}: ${err.message}`);
      }
    }
  }

  return rollbackErrors;
}

async function install(extensionPath) {
  const root = resolve(extensionPath);
  const manifestPath = 'package.json';
  const previewPath = 'crossnote/webview/preview.js';
  const { manifest: liveManifest } = await readManifest(join(root, manifestPath));
  assertSupportedManifest(liveManifest);

  const mainPath = liveManifest.main.replace(/^\.\//, '');
  const backupRoot = join(root, '.claude-dark-backup');
  const backupRootExisted = await pathExists(backupRoot);

  // When a valid 0.8.41 backup already exists, patch deterministically from the backup baseline.
  const manifestText = await readBaselineFile(root, backupRoot, manifestPath);
  const manifest = JSON.parse(manifestText);
  assertSupportedManifest(manifest);

  const [main, preview, tocRuntimeScript] = await Promise.all([
    readBaselineFile(root, backupRoot, mainPath),
    readBaselineFile(root, backupRoot, previewPath),
    readFile(fileURLToPath(new URL('./html-toc-runtime.js', import.meta.url)), 'utf8'),
  ]);

  if (tocRuntimeScript.includes('</script')) {
    throw new Error('html-toc-runtime.js 不能包含 </script 字样。');
  }

  registerSettings(manifest);
  const menu = commandKinds.reduce(registerMenu, preview);
  let engine = replaceOnce(main, 'Dh.AutoPrismThemeMap={', `Dh.AutoPrismThemeMap={"${theme}":"${theme}",`, '自动代码块主题');
  // Keep Claude Dark loaded for PDF export so its print palette can take effect.
  engine = replaceOnce(
    engine,
    'if(J&&!r.isPresentationMode)V+=',
    `if(J&&!r.isPresentationMode&&this.getPrismTheme(r.isPresentationMode,r)!=="${theme}")V+=`,
    '代码块导出',
  );
  engine = replaceOnce(
    engine,
    'if(J)V+=await this.fs.readFile(Ro.resolve(ZA(),"./styles/preview_theme/github-light.css"))',
    `if(J&&et!=="${theme}")V+=await this.fs.readFile(Ro.resolve(ZA(),"./styles/preview_theme/github-light.css"))`,
    '预览导出',
  );
  engine = upsertMarkedBlock(engine, 'TOC', tocAnchor, buildTocBlock(tocRuntimeScript), 'HTML 导出目录');
  engine = upsertMarkedBlock(engine, 'COMMANDS', commandsAnchor, buildCommandsBlock(), '编辑器导出命令');
  engine = upsertMarkedBlock(engine, 'CLI', exportsAnchor, buildCliExportsBlock(), '命令行导出入口');

  const lessPath = fileURLToPath(new URL('../style.less', import.meta.url));
  const style = await readFile(lessPath, 'utf8');
  const results = await Promise.all([
    less.render(style, { filename: lessPath, modifyVars: { 'claude-variant': 'preview', 'theme-code-colors': 'false' } }),
    less.render(style, { filename: lessPath, modifyVars: { 'claude-variant': 'code' } }),
  ]);

  const previewCssPath = join(root, 'crossnote', 'styles', 'preview_theme', theme);
  const prismCssPath = join(root, 'crossnote', 'styles', 'prism_theme', theme);
  const [prevPreviewCss, prevPrismCss, liveManifestBuf, liveMainBuf, livePreviewBuf] = await Promise.all([
    readOptionalBuffer(previewCssPath),
    readOptionalBuffer(prismCssPath),
    readFile(join(root, manifestPath)),
    readFile(join(root, mainPath)),
    readFile(join(root, previewPath)),
  ]);

  const patchTargets = [
    [manifestPath, liveManifestBuf, Buffer.from(JSON.stringify(manifest, null, '\t') + '\n', 'utf8')],
    [mainPath, liveMainBuf, Buffer.from(engine, 'utf8')],
    [previewPath, livePreviewBuf, Buffer.from(menu, 'utf8')],
  ];

  const createdBackups = [];
  const modifiedFiles = [];

  try {
    for (const [file] of patchTargets) {
      const backup = join(backupRoot, file);
      await mkdir(dirname(backup), { recursive: true });
      try {
        await copyFile(join(root, file), backup, constants.COPYFILE_EXCL);
        createdBackups.push(backup);
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
      }
    }

    const cssWrites = [
      [previewCssPath, prevPreviewCss, Buffer.from(results[0].css, 'utf8')],
      [prismCssPath, prevPrismCss, Buffer.from(results[1].css, 'utf8')],
    ];
    for (const [targetPath, previousContent, nextContent] of cssWrites) {
      if (previousContent instanceof Buffer && previousContent.equals(nextContent)) continue;
      await writeAtomic(targetPath, nextContent);
      modifiedFiles.push({ path: targetPath, previousContent });
    }

    for (const [file, currentBuf, updatedBuf] of patchTargets) {
      if (currentBuf.equals(updatedBuf)) continue;
      const targetPath = join(root, file);
      await writeAtomic(targetPath, updatedBuf);
      modifiedFiles.push({ path: targetPath, previousContent: currentBuf });
    }
  } catch (installError) {
    const rollbackErrors = await rollbackChanges({
      modifiedFiles,
      createdBackups,
      backupRoot,
      backupRootExisted,
    });
    const rollbackDetail = rollbackErrors.length
      ? `回滚时遇到错误（${rollbackErrors.join('; ')}），已保留原始备份目录 ${backupRoot} 以便恢复`
      : '已自动回滚所有已修改文件与临时备份';
    throw new Error(`安装失败：${installError.message}。${rollbackDetail}。`);
  }

  console.log(`Claude Dark 已安装到 ${root}。请重新加载编辑器窗口，再从 MPE 预览菜单或右键菜单使用。`);
}

async function restore(extensionPath) {
  const root = resolve(extensionPath);
  const manifestPath = 'package.json';
  const previewPath = 'crossnote/webview/preview.js';
  const { manifest } = await readManifest(join(root, manifestPath));
  assertSupportedManifest(manifest);

  const mainPath = manifest.main.replace(/^\.\//, '');
  const backupRoot = join(root, '.claude-dark-backup');
  const managedFiles = [manifestPath, mainPath, previewPath];

  const backupEntries = await Promise.all(
    managedFiles.map(async (file) => {
      const backupPath = join(backupRoot, file);
      try {
        const [backupContent, currentContent] = await Promise.all([
          readFile(backupPath),
          readFile(join(root, file)),
        ]);
        return { file, backupContent, currentContent };
      } catch (error) {
        if (error.code === 'ENOENT') {
          throw new Error(`未找到备份文件 ${backupPath}，无法还原。`);
        }
        throw error;
      }
    }),
  );

  const modifiedFiles = [];
  try {
    for (const { file, backupContent, currentContent } of backupEntries) {
      if (currentContent.equals(backupContent)) continue;
      const targetPath = join(root, file);
      await writeAtomic(targetPath, backupContent);
      modifiedFiles.push({ path: targetPath, previousContent: currentContent });
    }
  } catch (restoreError) {
    const rollbackErrors = await rollbackChanges({
      modifiedFiles,
      createdBackups: [],
      backupRoot,
      backupRootExisted: true,
    });
    const rollbackDetail = rollbackErrors.length
      ? `回滚时遇到错误（${rollbackErrors.join('; ')}），原始备份目录 ${backupRoot} 保持完整`
      : '已回滚本次部分写入，原始备份保持完整';
    throw new Error(`还原失败：${restoreError.message}。${rollbackDetail}。`);
  }

  await rm(join(root, 'crossnote', 'styles', 'preview_theme', theme), { force: true });
  await rm(join(root, 'crossnote', 'styles', 'prism_theme', theme), { force: true });
  await rm(backupRoot, { recursive: true, force: true });
  console.log(`已还原 ${root} 的 MPE 原始文件并移除 Claude Dark 扩展补丁。`);
}

try {
  const args = process.argv.slice(2);
  const restoreMode = args.includes('--restore');
  const positional = args.filter((arg) => arg !== '--restore');
  const [extensionPath, ...extra] = positional;
  if (!extensionPath || extra.length) {
    throw new Error('用法：npm run install:menus -- "<MPE 扩展目录>" [--restore]');
  }
  if (restoreMode) {
    await restore(extensionPath);
  } else {
    await install(extensionPath);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
