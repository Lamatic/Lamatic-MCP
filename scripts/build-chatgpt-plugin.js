#!/usr/bin/env node
/**
 * Package plugins/chatgpt/ into dist/lamatic-chatgpt-plugin.zip.
 * Fails if any TODO(lamatic) marker remains in packaged files or any referenced asset is missing.
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const PLUGIN_DIR = path.join(ROOT_DIR, 'plugins', 'chatgpt');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const OUTPUT_ZIP = path.join(DIST_DIR, 'lamatic-chatgpt-plugin.zip');
const EXCLUDED_REL_PATHS = new Set(['assets/README.md']);

function walkFiles(dir, baseDir = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === '.DS_Store') continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      files.push({ fullPath, relPath });
    }
  }
  return files;
}

function findTodoMarkers(files) {
  const matches = [];
  for (const { fullPath, relPath } of files) {
    if (EXCLUDED_REL_PATHS.has(relPath)) continue;
    const content = fs.readFileSync(fullPath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (line.includes('TODO(lamatic)')) {
        matches.push(`${relPath}:${index + 1}: ${line.trim()}`);
      }
    });
  }
  return matches;
}

function collectReferencedPaths(pluginManifest) {
  const openaiExt = pluginManifest?.extensions?.['com.openai'] || {};
  const iface = openaiExt.interface || {};
  const candidates = [
    ['extensions["com.openai"].interface.logo', iface.logo],
    ['extensions["com.openai"].interface.logoDark', iface.logoDark],
    ['extensions["com.openai"].interface.composerIcon', iface.composerIcon],
    ['extensions["com.openai"].interface.composerIconDark', iface.composerIconDark],
    ['extensions["com.openai"].onboardingSkill', openaiExt.onboardingSkill],
  ];
  return candidates.filter(([, value]) => typeof value === 'string' && value.length > 0);
}

function main() {
  const errors = [];

  const pluginJsonPath = path.join(PLUGIN_DIR, 'plugin.json');
  const mcpJsonPath = path.join(PLUGIN_DIR, 'mcp.json');

  if (!fs.existsSync(pluginJsonPath)) {
    errors.push('Missing plugins/chatgpt/plugin.json');
  }
  if (!fs.existsSync(mcpJsonPath)) {
    errors.push('Missing plugins/chatgpt/mcp.json');
  }

  let pluginManifest = null;
  if (fs.existsSync(pluginJsonPath)) {
    try {
      pluginManifest = JSON.parse(fs.readFileSync(pluginJsonPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in plugins/chatgpt/plugin.json: ${err.message}`);
    }
  }

  if (fs.existsSync(mcpJsonPath)) {
    try {
      JSON.parse(fs.readFileSync(mcpJsonPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in plugins/chatgpt/mcp.json: ${err.message}`);
    }
  }

  const allFiles = walkFiles(PLUGIN_DIR);
  const todoMatches = findTodoMarkers(allFiles);
  for (const match of todoMatches) {
    errors.push(`Unresolved placeholder in ${match}`);
  }

  if (pluginManifest) {
    const referenced = collectReferencedPaths(pluginManifest);
    for (const [field, relRef] of referenced) {
      const resolved = path.resolve(PLUGIN_DIR, relRef);
      const relFromPlugin = path.relative(PLUGIN_DIR, resolved);
      if (relFromPlugin.startsWith('..') || path.isAbsolute(relFromPlugin)) {
        errors.push(`${field} escapes plugins/chatgpt/: ${relRef}`);
        continue;
      }
      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        errors.push(`Missing referenced asset for ${field}: ${relRef}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error('Cannot build ChatGPT plugin archive:');
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  if (fs.existsSync(OUTPUT_ZIP)) {
    fs.unlinkSync(OUTPUT_ZIP);
  }

  execFileSync(
    'zip',
    ['-r', '-q', OUTPUT_ZIP, '.', '-x', 'assets/README.md', '-x', '**/.DS_Store'],
    { cwd: PLUGIN_DIR, stdio: 'inherit' }
  );

  console.log(`Built ${path.relative(ROOT_DIR, OUTPUT_ZIP)}`);
}

main();
