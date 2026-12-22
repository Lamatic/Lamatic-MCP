const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function readJson(relPath) {
  return JSON.parse(readText(relPath));
}

test('README install links match server.json URL encodings', () => {
  const serverManifest = readJson('server.json');
  const serverUrl = serverManifest.remotes[0].url;
  const readme = readText('README.md');

  const cursorConfig = Buffer.from(JSON.stringify({ url: serverUrl })).toString('base64');
  const expectedCursorUrl = `https://cursor.com/en-US/install-mcp?name=lamatic&config=${cursorConfig}`;
  const expectedCursorIcon = 'https://cursor.com/deeplink/mcp-install-dark.svg';

  const vscodeConfig = encodeURIComponent(JSON.stringify({ type: 'http', url: serverUrl }));
  const expectedVscodeUrl = `https://insiders.vscode.dev/redirect/mcp/install?name=lamatic&config=${vscodeConfig}`;

  const claudeUrlParam = encodeURIComponent(serverUrl);
  const expectedClaudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Lamatic&connectorUrl=${claudeUrlParam}`;

  const expectedClaudeCodeCmd = `claude mcp add --transport http lamatic ${serverUrl}`;
  const expectedGeminiCmd = 'gemini extensions install https://github.com/Lamatic/Lamatic-MCP';

  assert.ok(readme.includes(expectedCursorUrl), `README missing expected Cursor install URL: ${expectedCursorUrl}`);
  assert.ok(readme.includes(expectedCursorIcon), `README missing Cursor install icon URL: ${expectedCursorIcon}`);
  assert.ok(readme.includes(expectedVscodeUrl), `README missing expected VS Code install URL: ${expectedVscodeUrl}`);
  assert.ok(readme.includes(expectedClaudeUrl), `README missing expected Claude install URL: ${expectedClaudeUrl}`);
  assert.ok(readme.includes(expectedClaudeCodeCmd), `README missing expected Claude Code command: ${expectedClaudeCodeCmd}`);
  assert.ok(readme.includes(expectedGeminiCmd), `README missing expected Gemini CLI command: ${expectedGeminiCmd}`);
  assert.ok(readme.includes('## Privacy Policy'), 'README missing Privacy Policy section');
  assert.ok(readme.includes('https://lamatic.ai/docs/legal/privacy-policy'), 'README missing Privacy Policy URL');
});

test('Directory manifests agree on hosted URL, package name, and version', () => {
  const pkg = readJson('package.json');
  const serverJson = readJson('server.json');
  const mcpJson = readJson('.mcp.json');
  const cursorPlugin = readJson('.cursor-plugin/plugin.json');
  const geminiExt = readJson('gemini-extension.json');
  const chatgptMcp = readJson('plugins/chatgpt/mcp.json');
  const chatgptPlugin = readJson('plugins/chatgpt/plugin.json');

  const expectedUrl = 'https://mcp.lamatic.ai/mcp';
  const expectedVersion = '4.2.0';

  assert.equal(pkg.mcpName, 'ai.lamatic/mcp');
  assert.equal(pkg.version, expectedVersion);
  assert.equal(pkg.private, true);
  assert.equal(serverJson.name, 'ai.lamatic/mcp');
  assert.equal(serverJson.version, expectedVersion);
  assert.equal(serverJson.remotes[0].url, expectedUrl);
  assert.equal(serverJson.packages[0].identifier, '@lamatic/mcp');
  assert.equal(serverJson.packages[0].version, expectedVersion);

  assert.equal(mcpJson.mcpServers.lamatic.url, expectedUrl);
  assert.equal(cursorPlugin.version, expectedVersion);
  assert.equal(geminiExt.version, expectedVersion);
  assert.equal(geminiExt.mcpServers.lamatic.httpUrl, expectedUrl);

  assert.equal(chatgptMcp.mcpServers.lamatic.url, expectedUrl);
  assert.equal(chatgptMcp.mcpServers.lamatic.type, 'streamable-http');
  assert.deepEqual(chatgptMcp.mcpServers.lamatic.extensions['com.openai'].auth, {
    type: 'mixed',
    authorizationUrl: 'https://auth.lamatic.ai/oauth/authorize',
    tokenUrl: 'https://auth.lamatic.ai/oauth/token',
    registrationUrl: 'https://auth.lamatic.ai/oauth/register',
    client: { mode: 'dcr' },
  });
  const claudePlugin = readJson('plugins/claude/.claude-plugin/plugin.json');
  assert.equal(chatgptPlugin.version, '4.2.1');
  assert.equal(claudePlugin.version, chatgptPlugin.version);
  assert.equal(claudePlugin.name, chatgptPlugin.name);
  assert.deepEqual(readJson('plugins/claude/.mcp.json'), mcpJson);
  const skill = 'skills/build-lamatic-flow/SKILL.md';
  assert.equal(readText('plugins/claude/' + skill), readText(skill));
});

test('Directory metadata meets character, test-case, and formatting constraints', () => {
  const serverJson = readJson('server.json');
  const chatgptPlugin = readJson('plugins/chatgpt/plugin.json');
  const openai = chatgptPlugin.extensions['com.openai'];
  const iface = openai.interface;

  assert.ok(serverJson.description.length <= 100, `server.json description length ${serverJson.description.length} > 100`);
  assert.ok(iface.displayName.length <= 30, `displayName length ${iface.displayName.length} > 30`);
  assert.ok(iface.shortDescription.length <= 30, `shortDescription length ${iface.shortDescription.length} > 30`);
  assert.ok(iface.longDescription.length < 2000, `longDescription length ${iface.longDescription.length} >= 2000`);
  assert.equal(iface.defaultPrompt.length, 3, 'Expected 3 defaultPrompt entries');
  for (const prompt of iface.defaultPrompt) {
    assert.ok(prompt.length <= 128, `Starter prompt exceeds 128 chars (${prompt.length}): ${prompt}`);
  }

  assert.equal(openai.review.test_cases.positive.length, 5, 'Expected 5 positive test cases');
  assert.equal(openai.review.test_cases.negative.length, 3, 'Expected 3 negative test cases');

  const proseFiles = [
    'README.md',
    'package.json',
    'listing/COPY.md',
    'server.json',
    '.cursor-plugin/plugin.json',
    '.mcp.json',
    'rules/lamatic.mdc',
    'skills/build-lamatic-flow/SKILL.md',
    'plugins/chatgpt/plugin.json',
    'plugins/chatgpt/mcp.json',
    'plugins/chatgpt/skills/get-started/SKILL.md',
    'plugins/chatgpt/assets/README.md',
    'gemini-extension.json',
    'llms-install.md',
    '.github/workflows/publish-mcp-registry.yml',
  ];

  for (const relPath of proseFiles) {
    const text = readText(relPath);
    assert.equal(text.includes('\u2014'), false, `${relPath} contains an em dash (U+2014)`);
  }
});

test('Both directories disclose write actions and use the reviewed flow operations', () => {
  const openai = readJson('plugins/chatgpt/plugin.json').extensions['com.openai'];
  const copy = readText('listing/COPY.md');
  const description = openai.interface.longDescription;
  const disclosure = description.slice(description.indexOf('After you sign in,'));
  assert.ok(disclosure.includes('send messages'));
  assert.ok(disclosure.includes('delete files'));
  assert.ok(disclosure.includes('republishes every flow'));
  assert.ok(disclosure.includes('incur charges'));
  assert.ok(copy.includes(description));
  for (const file of ['README.md', 'plugins/claude/README.md']) {
    assert.ok(readText(file).includes(disclosure), file);
  }
  const tools = openai.review.test_cases.positive.map(c => c.tools_triggered);
  assert.deepEqual(tools, [
    'docs', 'auth_status', 'projects, list_flows',
    'projects, list_flows, execute_flow', 'projects, list_flows, logs',
  ]);
});

test('Legacy 1.x server files are removed', () => {
  for (const legacyPath of ['server.js', 'tools', 'utils']) {
    assert.equal(
      fs.existsSync(path.join(ROOT, legacyPath)),
      false,
      `Expected legacy path ${legacyPath} to be removed`
    );
  }
});
