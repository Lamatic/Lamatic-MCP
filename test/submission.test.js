const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { validateTool } = require('../scripts/audit-tools');

const root = path.resolve(__dirname, '..');
const additive = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
const tool = { name: 'create_flow', title: 'Create a flow', annotations: additive };

test('an additive write passes OpenAI annotation format but triggers the Claude check', () => {
  assert.deepEqual(validateTool(tool, 'openai'), []);
  assert.match(validateTool(tool, 'claude').join(), /destructiveHint/);
  assert.match(validateTool({ ...tool, annotations: { ...additive, openWorldHint: undefined } }, 'openai').join(), /openWorldHint/);
  assert.match(validateTool({ ...tool, title: '' }, 'claude').join(), /title/);
  assert.match(validateTool({ ...tool, name: 'a'.repeat(65) }, 'claude').join(), /64/);
});

test('both directories accept reads and destructive writes and reject contradictory hints', () => {
  for (const directory of ['openai', 'claude']) {
    for (const hint of ['readOnlyHint', 'destructiveHint']) {
      assert.deepEqual(validateTool({ ...tool, annotations: { ...additive, [hint]: true } }, directory), []);
    }
    const annotations = { ...additive, readOnlyHint: true, destructiveHint: true };
    assert.match(validateTool({ ...tool, annotations }, directory).join(), /cannot set both/);
  }
});

test('the directory icons have the expected dimensions and file sizes', () => {
  const cursor = require('../.cursor-plugin/plugin.json');
  assert.match(fs.readFileSync(path.join(root, cursor.logo), 'utf8'), /<svg\b/);
  const icons = ['logo', 'logo-dark', 'icon', 'icon-dark'].map((name) => [`plugins/chatgpt/assets/${name}.png`, 512]);
  for (const [name, size] of [...icons, ['assets/cline.png', 400]]) {
    const image = fs.readFileSync(path.join(root, name));
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(image.readUInt32BE(16), size);
    assert.equal(image.readUInt32BE(20), size);
    assert.ok(image.length <= 5 * 1024 * 1024);
  }
});

test('the plugin ZIP contains only declared files and rejects symlinks and placeholders', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lamatic-plugin-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const plugin = path.join(dir, 'plugins/chatgpt');
  const script = 'scripts/build-chatgpt-plugin.js';
  fs.mkdirSync(path.join(dir, 'scripts'));
  fs.copyFileSync(path.join(root, script), path.join(dir, script));
  fs.cpSync(path.join(root, 'plugins/chatgpt'), plugin, { recursive: true });
  fs.writeFileSync(path.join(plugin, 'notes.txt'), 'local file');
  const build = () => execFileSync(process.execPath, [script], { cwd: dir, stdio: 'pipe' });
  build();
  const entries = execFileSync('unzip', ['-Z1', 'dist/lamatic-chatgpt-plugin.zip'], { cwd: dir, encoding: 'utf8' });
  assert.deepEqual(entries.trim().split('\n').sort(), [
    'assets/icon-dark.png', 'assets/icon.png', 'assets/logo-dark.png', 'assets/logo.png',
    'mcp.json', 'plugin.json', 'skills/get-started/SKILL.md',
  ]);
  const skill = path.join(plugin, 'skills/get-started/SKILL.md');
  fs.appendFileSync(skill, 'TODO(lamatic)');
  assert.throws(build, /placeholder/);
  assert.equal(fs.existsSync(path.join(dir, 'dist/lamatic-chatgpt-plugin.zip')), false);
  fs.unlinkSync(skill);
  fs.symlinkSync(path.join(plugin, 'notes.txt'), skill);
  assert.throws(build, /symlinks/);
});

test('the root LICENSE file matches the MIT license declared in manifests', () => {
  const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  assert.match(license, /^MIT License\b/);
  assert.match(license, /Permission is hereby granted, free of charge/);
  for (const manifest of ['package.json', '.cursor-plugin/plugin.json', 'plugins/chatgpt/plugin.json']) {
    assert.equal(require(path.join(root, manifest)).license, 'MIT');
  }
});
