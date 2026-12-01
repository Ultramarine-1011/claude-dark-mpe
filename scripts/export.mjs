import { existsSync, readdirSync, readFileSync } from 'node:fs';
import Module, { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const supportedPrefix = 'shd101wyy.markdown-preview-enhanced-0.8.41';

function parseArgs(argv) {
  const positionals = [];
  let open = true;
  let extDir = process.env.CLAUDE_DARK_MPE_DIR || '';
  let theme = '';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--no-open') {
      open = false;
    } else if (arg === '--open') {
      open = true;
    } else if (arg === '--theme') {
      theme = (argv[++i] || '').toLowerCase();
      if (!theme) throw new Error('--theme 缺少主题参数（dark 或 light）。');
    } else if (arg.startsWith('--theme=')) {
      theme = arg.slice('--theme='.length).toLowerCase();
    } else if (arg === '--ext') {
      extDir = argv[++i] || '';
      if (!extDir) throw new Error('--ext 缺少目录参数。');
    } else if (arg.startsWith('--ext=')) {
      extDir = arg.slice('--ext='.length);
    } else if (arg.startsWith('-')) {
      throw new Error(`未知参数: ${arg}`);
    } else {
      positionals.push(arg);
    }
  }

  if (theme && !['dark', 'light'].includes(theme)) {
    throw new Error(`不支持的主题: ${theme}（请使用 dark 或 light）`);
  }

  const [format, filePath, ...extra] = positionals;
  if (!format || !filePath || extra.length || !['html', 'pdf'].includes(format)) {
    throw new Error(
      '用法：node scripts/export.mjs <html|pdf> <markdown-file> [--theme <dark|light>] [--no-open] [--ext "<MPE 扩展目录>"]',
    );
  }
  return { format, filePath: resolve(filePath), open, extDir, theme };
}

function findExtensionDirs() {
  const home = homedir();
  const roots = [join(home, '.cursor', 'extensions'), join(home, '.vscode', 'extensions')];
  const found = [];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith(supportedPrefix)) {
        found.push(join(root, entry.name));
      }
    }
  }
  return found;
}

function resolveExtensionDir(explicitDir) {
  if (explicitDir) {
    const abs = resolve(explicitDir);
    if (!existsSync(join(abs, 'package.json'))) {
      throw new Error(`无效的 MPE 扩展目录：${abs}`);
    }
    return abs;
  }

  const candidates = findExtensionDirs();
  if (!candidates.length) {
    throw new Error('未找到 MPE 0.8.41 扩展目录，请使用 --ext "<MPE 扩展目录>" 指定。');
  }

  const patched = candidates.find((dir) => {
    const extJs = join(dir, 'out', 'native', 'extension.js');
    return existsSync(extJs) && readFileSync(extJs, 'utf8').includes('claudeDarkExport');
  });
  if (patched) return patched;

  throw new Error(
    `检测到 MPE 0.8.41（${candidates[0]}），但尚未安装 Claude Dark 导出补丁。请先运行：\n  npm run install:menus -- "${candidates[0]}"`,
  );
}

function stripJsonComments(text) {
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
      i++;
      continue;
    }
    out += ch;
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

function readUserMpeConfig() {
  const candidates = [];
  if (process.platform === 'win32' && process.env.APPDATA) {
    candidates.push(join(process.env.APPDATA, 'Cursor', 'User', 'settings.json'));
    candidates.push(join(process.env.APPDATA, 'Code', 'User', 'settings.json'));
  } else if (process.platform === 'darwin') {
    const home = homedir();
    candidates.push(join(home, 'Library', 'Application Support', 'Cursor', 'User', 'settings.json'));
    candidates.push(join(home, 'Library', 'Application Support', 'Code', 'User', 'settings.json'));
  } else {
    const configRoot = process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
    candidates.push(join(configRoot, 'Cursor', 'User', 'settings.json'));
    candidates.push(join(configRoot, 'Code', 'User', 'settings.json'));
  }

  const keys = [
    'previewTheme',
    'codeBlockTheme',
    'chromePath',
    'printBackground',
    'mermaidTheme',
    'mathRenderingOption',
    'puppeteerArgs',
    'puppeteerWaitForTimeout',
    'breakOnSingleNewLine',
    'enableTypographer',
    'enableLinkify',
  ];

  const merged = {};
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    try {
      const parsed = JSON.parse(stripJsonComments(readFileSync(file, 'utf8')));
      for (const key of keys) {
        if (merged[key] === undefined && parsed[`markdown-preview-enhanced.${key}`] !== undefined) {
          merged[key] = parsed[`markdown-preview-enhanced.${key}`];
        }
      }
    } catch {
      // Ignore malformed user settings files.
    }
  }
  if (!['claude-dark.css', 'claude-light.css'].includes(merged.previewTheme)) {
    delete merged.previewTheme;
    delete merged.codeBlockTheme;
  } else if (!['claude-dark.css', 'claude-light.css', 'auto.css'].includes(merged.codeBlockTheme)) {
    delete merged.codeBlockTheme;
  }
  return merged;
}

function loadMpeModule(extDir) {
  const extJs = join(extDir, 'out', 'native', 'extension.js');
  const req = createRequire(import.meta.url);
  const origLoad = Module._load;
  Module._load = function patchedLoad(request, parent, isMain) {
    if (request === 'vscode') {
      return {
        Uri: {
          file: (p) => ({ fsPath: p, path: p, scheme: 'file', toString: () => `file://${p}` }),
          joinPath: (base, ...parts) => {
            const p = join(base.fsPath || base.path, ...parts);
            return { fsPath: p, path: p, scheme: 'file', toString: () => `file://${p}` };
          },
          parse: (s) => ({ fsPath: s, path: s, scheme: 'file', toString: () => s }),
        },
        workspace: {
          getConfiguration: () => ({ get: () => undefined }),
          workspaceFolders: [],
          fs: {},
        },
        window: {
          activeColorTheme: { kind: 2 },
          showErrorMessage: console.error,
          showWarningMessage: console.warn,
          showInformationMessage: console.log,
        },
        ColorThemeKind: { Light: 1, Dark: 2, HighContrast: 3, HighContrastLight: 4 },
        ViewColumn: { Active: -1, Beside: -2, One: 1 },
        UIKind: { Desktop: 1, Web: 2 },
        env: { uiKind: 1, language: 'en' },
        l10n: { t: (s) => s },
      };
    }
    return origLoad.apply(this, arguments);
  };
  try {
    return req(extJs);
  } finally {
    Module._load = origLoad;
  }
}

async function main() {
  const { format, filePath, open, extDir, theme } = parseArgs(process.argv.slice(2));
  if (!existsSync(filePath)) {
    throw new Error(`找不到 Markdown 文件：${filePath}`);
  }
  const resolvedExtDir = resolveExtensionDir(extDir);
  const mod = loadMpeModule(resolvedExtDir);
  if (typeof mod.claudeDarkExport !== 'function') {
    throw new Error(`扩展 ${resolvedExtDir} 尚未安装 claudeDarkExport，请运行 npm run install:menus -- "${resolvedExtDir}"`);
  }
  const userConfig = readUserMpeConfig();
  const outPath = await mod.claudeDarkExport({
    filePath,
    format,
    open,
    theme,
    config: userConfig,
  });
  console.log(outPath);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
