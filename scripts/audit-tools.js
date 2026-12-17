#!/usr/bin/env node
/**
 * Audit MCP tool definitions returned by tools/list against directory requirements:
 * - tool name is 64 characters or fewer
 * - annotations.title is present and non-empty
 * - exactly one of annotations.readOnlyHint or annotations.destructiveHint is true
 */

const path = require('node:path');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');

function parseUrlArg(argv) {
  const idx = argv.indexOf('--url');
  if (idx !== -1 && argv[idx + 1]) {
    return argv[idx + 1];
  }
  return process.env.MCP_URL || null;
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
  const mcpUrl = parseUrlArg(process.argv.slice(2));
  const authToken = process.env.MCP_AUTH_TOKEN || '';
  const client = new Client({ name: 'lamatic-mcp-audit', version: '1.0.0' });

  let transport;
  let stderrBuffer = '';

  if (mcpUrl) {
    const options = authToken
      ? { requestInit: { headers: { Authorization: `Bearer ${authToken}` } } }
      : undefined;
    transport = new StreamableHTTPClientTransport(new URL(mcpUrl), options);
  } else {
    const serverPath = path.resolve(__dirname, '..', 'server.js');
    transport = new StdioClientTransport({
      command: process.execPath,
      args: [serverPath],
      stderr: 'pipe',
    });
    if (transport.stderr) {
      transport.stderr.on('data', (chunk) => {
        stderrBuffer += chunk.toString('utf8');
      });
    }
  }

  const targetLabel = mcpUrl || 'local stdio (node server.js)';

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

    if (mcpUrl && isAuthFailure) {
      console.error(
        `FAIL: ${mcpUrl} rejected unauthenticated requests (OAuth required). ` +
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
