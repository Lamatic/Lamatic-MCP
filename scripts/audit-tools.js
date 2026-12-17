#!/usr/bin/env node
/**
 * Audit MCP tool definitions returned by tools/list against directory requirements:
 * - tool name is 64 characters or fewer
 * - annotations.title is present and non-empty
 * - exactly one of annotations.readOnlyHint or annotations.destructiveHint is true
 */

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

function validateTool(tool) {
  const issues = [];
  const name = typeof tool.name === 'string' ? tool.name : '';
  const annotations = tool.annotations || {};

  if (!name) {
    issues.push('missing tool name');
  } else if (name.length > 64) {
    issues.push(`name length ${name.length} exceeds 64 characters`);
  }

  if (typeof annotations.title !== 'string' || !annotations.title.trim()) {
    issues.push('missing annotations.title');
  }

  const isReadOnly = annotations.readOnlyHint === true;
  const isDestructive = annotations.destructiveHint === true;
  if (!isReadOnly && !isDestructive) {
    issues.push('must set either readOnlyHint: true or destructiveHint: true');
  } else if (isReadOnly && isDestructive) {
    issues.push('cannot set both readOnlyHint: true and destructiveHint: true');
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

    let readOnlyCount = 0;
    let destructiveCount = 0;
    let maxNameLength = 0;
    const failures = [];

    for (const tool of tools) {
      if (typeof tool.name === 'string' && tool.name.length > maxNameLength) {
        maxNameLength = tool.name.length;
      }
      if (tool.annotations?.readOnlyHint === true) readOnlyCount += 1;
      if (tool.annotations?.destructiveHint === true) destructiveCount += 1;

      const issues = validateTool(tool);
      if (issues.length > 0) {
        failures.push({
          name: tool.name,
          annotations: tool.annotations || null,
          issues,
        });
      }
    }

    console.log(`Target: ${targetLabel}`);
    console.log(`Tools audited: ${tools.length}`);
    console.log(`Read-only: ${readOnlyCount}, Destructive: ${destructiveCount}, Max name length: ${maxNameLength}`);

    if (tools.length === 0) {
      console.error('FAIL: server returned 0 tools.');
      process.exitCode = 1;
      return;
    }

    if (failures.length > 0) {
      console.error(`FAIL: ${failures.length} tool(s) failed directory annotation checks:`);
      for (const failure of failures) {
        console.error(
          `- ${failure.name}: ${failure.issues.join('; ')} (annotations=${JSON.stringify(failure.annotations)})`
        );
      }
      process.exitCode = 1;
      return;
    }

    console.log('PASS: all tools have valid names, titles, and read/destructive hints.');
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

main();
