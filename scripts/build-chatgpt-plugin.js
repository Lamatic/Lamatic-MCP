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

// Package only the two manifests, four brand assets and onboarding skill.
// Local notes, test data and credentials must never be picked up recursively.
function main() {
  // A failed rebuild must not leave a stale upload under the release name.
  fs.rmSync(OUTPUT_ZIP, { force: true });
  const entries = ['plugin.json', 'mcp.json'];
  const pluginRoot = fs.realpathSync(PLUGIN_DIR);

  function readEntry(name) {
    const file = path.join(pluginRoot, name);
    if (fs.realpathSync(file) !== file || !fs.statSync(file).isFile()) {
      throw new Error(`Expected a regular file without symlinks: ${name}`);
    }
    const content = fs.readFileSync(file);
    if (content.includes('TODO(lamatic)')) throw new Error(`Unresolved placeholder in ${name}`);
    return content;
  }

  const plugin = JSON.parse(readEntry('plugin.json'));
  JSON.parse(readEntry('mcp.json'));
  const openai = plugin.extensions?.['com.openai'];
  const iface = openai?.interface;
  const references = [
    [iface?.logo, 'assets/logo.png'],
    [iface?.logoDark, 'assets/logo-dark.png'],
    [iface?.composerIcon, 'assets/icon.png'],
    [iface?.composerIconDark, 'assets/icon-dark.png'],
    [openai?.onboardingSkill, 'skills/get-started/SKILL.md'],
  ];
  for (const [reference, name] of references) {
    if (reference !== `./${name}`) throw new Error(`Expected plugin.json to reference ./${name}`);
    readEntry(name);
    entries.push(name);
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  execFileSync('zip', ['-q', OUTPUT_ZIP, '--', ...entries], { cwd: PLUGIN_DIR, stdio: 'inherit' });

  console.log(`Built ${path.relative(ROOT_DIR, OUTPUT_ZIP)}`);
}

try {
  main();
} catch (error) {
  fs.rmSync(OUTPUT_ZIP, { force: true });
  console.error(`Cannot build ChatGPT plugin archive: ${error.message}`);
  process.exitCode = 1;
}
