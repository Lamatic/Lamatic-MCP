# Lamatic MCP

[Connect your assistant](https://lamatic.ai/docs/mcp/lamatic-mcp) · [npm](https://www.npmjs.com/package/@lamatic/mcp) · [Tool reference](https://lamatic.ai/docs/mcp/lamatic-mcp#tools)

**This repository contains the legacy 1.x implementation.** For the current server, connect to Lamatic or install the published npm package. Cloning this repository gives you the older implementation.

## Install

[![Install MCP Server in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en-US/install-mcp?name=lamatic&config=eyJ1cmwiOiJodHRwczovL21jcC5sYW1hdGljLmFpL21jcCJ9)

- [Install in VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=lamatic&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.lamatic.ai%2Fmcp%22%7D)
- [Add custom connector in Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Lamatic&connectorUrl=https%3A%2F%2Fmcp.lamatic.ai%2Fmcp)

```sh
# Claude Code
claude mcp add --transport http lamatic https://mcp.lamatic.ai/mcp

# Gemini CLI
gemini extensions install https://github.com/Lamatic/Lamatic-MCP
```

| Client | Transport | Install / Setup |
| --- | --- | --- |
| Claude (claude.ai / Desktop) | Streamable HTTP (OAuth 2.1) | [Add custom connector](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Lamatic&connectorUrl=https%3A%2F%2Fmcp.lamatic.ai%2Fmcp) or Settings -> Connectors -> Add custom connector with `https://mcp.lamatic.ai/mcp` |
| Claude Code | Streamable HTTP (OAuth 2.1) | `claude mcp add --transport http lamatic https://mcp.lamatic.ai/mcp`, then run `/mcp` and authenticate |
| Cursor | Streamable HTTP (OAuth 2.1) | [One-click install](https://cursor.com/en-US/install-mcp?name=lamatic&config=eyJ1cmwiOiJodHRwczovL21jcC5sYW1hdGljLmFpL21jcCJ9) or install this repository as a plugin (`.cursor-plugin/plugin.json` + `.mcp.json`) |
| VS Code | Streamable HTTP (OAuth 2.1) | [One-click install](https://insiders.vscode.dev/redirect/mcp/install?name=lamatic&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.lamatic.ai%2Fmcp%22%7D) |
| Gemini CLI | Streamable HTTP (OAuth 2.1) | `gemini extensions install https://github.com/Lamatic/Lamatic-MCP` (uses `gemini-extension.json`) |
| Cline | Streamable HTTP (OAuth 2.1) | Add `https://mcp.lamatic.ai/mcp` with `"type": "streamableHttp"` (see [llms-install.md](llms-install.md)) |
| ChatGPT / Codex | Streamable HTTP (OAuth 2.1) | Package under `plugins/chatgpt/` or connect `https://mcp.lamatic.ai/mcp` |
| Any MCP client | Streamable HTTP / stdio | Remote: `https://mcp.lamatic.ai/mcp` (OAuth 2.1) - Local: `npx -y @lamatic/mcp` with `LAMATIC_PAT` |

## Connect the hosted server

In Claude Code, run the following command. Then open `/mcp`, select **lamatic** and authenticate.

```sh
claude mcp add --transport http lamatic https://mcp.lamatic.ai/mcp
```

In Claude Desktop, use **Settings → Connectors → Add custom connector**. In Cursor or VS Code, add an HTTP server with the same URL. [See client-specific instructions](https://lamatic.ai/docs/mcp/lamatic-mcp#connect).

Pick an organization and all or selected projects. Review permissions and optionally set an expiry. Use `auth_status` to see which actions the connection allows.

## Run locally

Create a [personal access token](https://studio.lamatic.ai/pat/new) for one project. Use the configuration Studio generates for your client. The local server reads `LAMATIC_PAT`. Keep the value out of chat and source control.

```sh
npx -y @lamatic/mcp
```

If an existing installation resolves to 1.x, use `npx -y @lamatic/mcp@4.2.0`. Remove legacy `graph_auth_login` and `dev_auth_login` instructions and old org or project API keys from your MCP configuration.

## What's new in 4.2.0

- Compare GitHub revisions with `flows` actions `history` and `diff`. Connect GitHub under **Settings → Integrations** in Studio.
- Request a one-time Studio link with `setup_secret`. Provide only the secret name to the assistant.
- Pass `sessionId` and `userId` to a deployed run and filter `logs` by those IDs.
- Retry a failed run with `run_flow` and `retry`. Confirm the mode first. Retries are billed and a full retry can repeat side effects.

The hosted server offers 26 tools. Local clients have 25 because the token already identifies a single project. For documentation and starter kits without an account, see [Docs MCP](https://lamatic.ai/docs/mcp/docs-mcp).

## Privacy Policy

Connecting to Lamatic MCP uses OAuth 2.1 with PKCE via `https://auth.lamatic.ai` and forwards only the permissions you grant for the selected organization and projects. Review the [Lamatic Privacy Policy](https://lamatic.ai/docs/legal/privacy-policy) (also at `https://lamatic.ai/privacy`) and [Terms of Service](https://lamatic.ai/docs/legal/terms-of-service).
