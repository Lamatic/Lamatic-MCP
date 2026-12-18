#!/usr/bin/env node
// Check metadata shape only. Review actual side effects and directory eligibility separately.
// https://claude.com/docs/connectors/building/review-criteria
// https://developers.openai.com/apps-sdk/app-submission-guidelines

const os = require('node:os');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');

const DEFAULT_MCP_URL = 'https://mcp.lamatic.ai/mcp';

function parseTarget(argv) {
  const urlIdx = argv.indexOf('--url');
  if (urlIdx !== -1 && argv[urlIdx + 1]) {
    return { mode: 'http', url: argv[urlIdx + 1] };
  }

  const stdioIdx = argv.indexOf('--stdio');
  if (stdioIdx !== -1) {
    const rest = argv.slice(stdioIdx + 1);
    if (rest.length > 0) {
      return { mode: 'stdio', command: rest[0], args: rest.slice(1) };
    }
    // Run outside the repo root so npx resolves the published @lamatic/mcp package
    // instead of this repository's private listing package.json.
    return { mode: 'stdio', command: 'npx', args: ['-y', '@lamatic/mcp'], cwd: os.tmpdir() };
  }

  if (process.env.MCP_COMMAND) {
    const parts = process.env.MCP_COMMAND.trim().split(/\s+/);
    return { mode: 'stdio', command: parts[0], args: parts.slice(1) };
  }

  return { mode: 'http', url: process.env.MCP_URL || DEFAULT_MCP_URL };
}

async function listAllTools(client) {
  const tools = [];
  let cursor;
  do {
    const response = await client.listTools(cursor ? { cursor } : undefined);
    if (Array.isArray(response?.tools)) {
      tools.push(...response.tools);
    }
    cursor = response?.nextCursor;
  } while (cursor);
  return tools;
}

function validateTool(tool, directory) {
  const issues = [];
  const name = typeof tool.name === 'string' ? tool.name : '';
  const annotations = tool.annotations || {};

  if (!name.trim()) {
    issues.push('missing tool name');
  } else if (directory === 'claude' && name.length > 64) {
    issues.push(`name length ${name.length} exceeds 64 characters`);
  }

  if (directory === 'claude') {
    if (![annotations.title, tool.title].some((title) => typeof title === 'string' && title.trim())) {
      issues.push('missing title');
    }
    if (annotations.readOnlyHint !== true && annotations.destructiveHint !== true) {
      issues.push('Claude expects readOnlyHint or destructiveHint to be true');
    }
  } else {
    // OpenAI explicitly permits false/false for a purely additive write.
    for (const hint of ['readOnlyHint', 'destructiveHint', 'openWorldHint']) {
      if (typeof annotations[hint] !== 'boolean') issues.push(`${hint} must be a boolean`);
    }
  }
  if (annotations.readOnlyHint === true && annotations.destructiveHint === true) {
    issues.push('cannot set both readOnlyHint and destructiveHint to true');
  }

  return issues;
}

async function main() {
  const target = parseTarget(process.argv.slice(2));
  const authToken = process.env.MCP_AUTH_TOKEN || '';
  const client = new Client({ name: 'lamatic-mcp-audit', version: '1.0.0' });

  let transport;
  let stderrBuffer = '';
  let targetLabel;

  if (target.mode === 'http') {
    targetLabel = target.url;
    const options = authToken
      ? { requestInit: { headers: { Authorization: `Bearer ${authToken}` } } }
      : undefined;
    transport = new StreamableHTTPClientTransport(new URL(target.url), options);
  } else {
    targetLabel = `stdio (${[target.command, ...target.args].join(' ')})`;
    transport = new StdioClientTransport({
      command: target.command,
      args: target.args,
      cwd: target.cwd,
      stderr: 'pipe',
    });
    if (transport.stderr) {
      transport.stderr.on('data', (chunk) => {
        stderrBuffer += chunk.toString('utf8');
      });
    }
  }

  try {
    await client.connect(transport);
    const tools = await listAllTools(client);

    console.log(`Target: ${targetLabel}`);
    console.log(`Tools audited: ${tools.length}`);
    if (tools.length === 0) {
      console.error('FAIL: server returned 0 tools.');
      process.exitCode = 1;
      return;
    }

    for (const directory of ['openai', 'claude']) {
      const failures = [];
      const names = new Set();
      for (const tool of tools) {
        const issues = validateTool(tool, directory);
        if (names.has(tool.name)) issues.push('duplicate tool name');
        names.add(tool.name);
        if (issues.length) failures.push(`- ${tool.name}: ${issues.join('; ')}`);
      }
      const label = directory === 'openai' ? 'OpenAI' : 'Claude';
      if (failures.length) {
        console.error(`FAIL: ${label} name and annotation format checks (${failures.length} tools)\n${failures.join('\n')}`);
        process.exitCode = 1;
      } else {
        console.log(`PASS: ${label} name and annotation format checks`);
      }
    }
  } catch (err) {
    const message = err?.message || String(err);
    const isAuthFailure =
      err?.name === 'UnauthorizedError' ||
      /401|unauthorized|authorization required/i.test(message);

    if (target.mode === 'http' && isAuthFailure) {
      console.error(
        `FAIL: ${target.url} rejected unauthenticated requests (OAuth required). ` +
          'Set MCP_AUTH_TOKEN=<bearer_token> to audit the authenticated tool list.'
      );
    } else {
      console.error(`FAIL: unable to audit ${targetLabel}: ${message}`);
      if (stderrBuffer.trim()) {
        console.error(`Server stderr:\n${stderrBuffer.trim()}`);
      }
    }
    process.exitCode = 1;
  } finally {
    await client.close().catch(() => {});
  }
}

if (require.main === module) main();
module.exports = { validateTool };
