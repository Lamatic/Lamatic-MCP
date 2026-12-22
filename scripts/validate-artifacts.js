#!/usr/bin/env node
/**
 * Parse and validate all directory-listing JSON artifacts against their declared schemas,
 * then execute the repository unit tests.
 */

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const AjvDraft07 = require('ajv');
const Ajv2020 = require('ajv/dist/2020');
const addFormats = require('ajv-formats');

const ROOT = path.resolve(__dirname, '..');

const JSON_FILES = [
  'package.json',
  'server.json',
  '.mcp.json',
  '.cursor-plugin/plugin.json',
  'gemini-extension.json',
  'plugins/claude/.claude-plugin/plugin.json',
  'plugins/claude/.mcp.json',
  'plugins/chatgpt/mcp.json',
  'plugins/chatgpt/plugin.json',
];

const schemaCache = new Map();

async function fetchJson(url) {
  if (schemaCache.has(url)) {
    return schemaCache.get(url);
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch schema ${url}: HTTP ${response.status}`);
  }
  const json = await response.json();
  schemaCache.set(url, json);
  return json;
}

function createValidator(schema) {
  const is2020 = typeof schema.$schema === 'string' && schema.$schema.includes('2020-12');
  const AjvClass = is2020 ? Ajv2020 : AjvDraft07;
  const ajv = new AjvClass({ allErrors: true, strict: false });
  addFormats(ajv);
  return ajv.compile(schema);
}

function formatErrors(errors) {
  return (errors || [])
    .map((err) => `${err.instancePath || '/'} ${err.message}`)
    .join('; ');
}

function validateOpenAiMcpExtension(mcpManifest) {
  const lamatic = mcpManifest?.mcpServers?.lamatic;
  assert.ok(lamatic, 'plugins/chatgpt/mcp.json missing mcpServers.lamatic');
  assert.equal(lamatic.headers, undefined, 'plugins/chatgpt/mcp.json must not include headers');
  const auth = lamatic.extensions?.['com.openai']?.auth;
  assert.ok(auth, 'plugins/chatgpt/mcp.json missing extensions["com.openai"].auth');
  assert.equal(auth.type, 'mixed');
  for (const field of ['authorizationUrl', 'tokenUrl', 'registrationUrl']) {
    assert.ok(
      typeof auth[field] === 'string' && auth[field].startsWith('https://'),
      `auth.${field} must be an HTTPS URL`
    );
  }
  assert.deepEqual(auth.client, { mode: 'dcr' });
}

async function main() {
  const parsed = {};

  for (const relPath of JSON_FILES) {
    const absPath = path.join(ROOT, relPath);
    const raw = fs.readFileSync(absPath, 'utf8');
    parsed[relPath] = JSON.parse(raw);
    console.log(`JSON parse OK: ${relPath}`);
  }

  for (const relPath of ['server.json', 'plugins/chatgpt/plugin.json']) {
    const doc = parsed[relPath];
    const schemaUrl = doc.$schema;
    const schema = await fetchJson(schemaUrl);
    const validate = createValidator(schema);
    if (!validate(doc)) {
      throw new Error(`Schema validation failed for ${relPath}: ${formatErrors(validate.errors)}`);
    }
    console.log(`Schema OK: ${relPath} (${schemaUrl})`);
  }

  // Upstream https://agent-plugins.org/schemas/1.0.0/mcp.schema.json sets
  // additionalProperties: false on streamableHttpServer without declaring `extensions`,
  // while OpenAI's submission docs require `extensions["com.openai"].auth` on the server entry.
  // Validate both the base Agent Plugins fields (without `extensions`) and the OpenAI auth extension.
  const mcpDoc = structuredClone(parsed['plugins/chatgpt/mcp.json']);
  const mcpSchemaUrl = mcpDoc.$schema;
  const mcpSchema = await fetchJson(mcpSchemaUrl);
  const validateMcp = createValidator(mcpSchema);
  for (const server of Object.values(mcpDoc.mcpServers || {})) {
    delete server.extensions;
  }
  if (!validateMcp(mcpDoc)) {
    throw new Error(
      `Schema validation failed for plugins/chatgpt/mcp.json (base server shape): ${formatErrors(validateMcp.errors)}`
    );
  }
  validateOpenAiMcpExtension(parsed['plugins/chatgpt/mcp.json']);
  console.log(
    `Schema OK: plugins/chatgpt/mcp.json (base validated against ${mcpSchemaUrl}; extensions["com.openai"].auth verified separately)`
  );

  const tests = fs.readdirSync(path.join(ROOT, 'test')).filter((name) => name.endsWith('.test.js'));
  execFileSync(process.execPath, ['--test', ...tests.map((name) => path.join(ROOT, 'test', name))], {
    stdio: 'inherit',
  });
}

main().catch((err) => {
  console.error(`FAIL: ${err.message}`);
  process.exit(1);
});
