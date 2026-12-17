# Installing Lamatic MCP

Lamatic MCP is a hosted Streamable HTTP server at `https://mcp.lamatic.ai/mcp`. There is nothing to clone, compile, or build locally.

## Instructions for Coding Agents and MCP Clients

1. Register a remote MCP server named `lamatic` using Streamable HTTP transport pointing to `https://mcp.lamatic.ai/mcp` with no custom headers and no API keys.
2. On first use, sign in via the browser OAuth 2.1 PKCE prompt to select your Lamatic organization, projects, and permissions. (Today `https://mcp.lamatic.ai/mcp` requires OAuth sign-in on connect; for unauthenticated documentation and AgentKit templates, use Lamatic Docs MCP at `https://docmcp.lamatic.ai/api/mcp` or run `@lamatic/mcp` locally over stdio without `LAMATIC_PAT`.)
3. After connecting, call `auth_status` to confirm the active organization ID, role, and granted scopes before running or editing flows.

## Standard `mcpServers` JSON (Cursor / Generic Clients)

```json
{
  "mcpServers": {
    "lamatic": {
      "type": "http",
      "url": "https://mcp.lamatic.ai/mcp"
    }
  }
}
```

## Cline Configuration (`cline_mcp_settings.json`)

```json
{
  "mcpServers": {
    "lamatic": {
      "type": "streamableHttp",
      "url": "https://mcp.lamatic.ai/mcp",
      "disabled": false
    }
  }
}
```
