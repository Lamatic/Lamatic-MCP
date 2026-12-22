# Lamatic MCP

[Connect your assistant](https://lamatic.ai/docs/mcp/lamatic-mcp) · [npm](https://www.npmjs.com/package/@lamatic/mcp) · [Tool reference](https://lamatic.ai/docs/mcp/lamatic-mcp#tools)

Directory-listing manifests, plugins, rules, skills, and setup docs for the hosted Lamatic MCP server (`https://mcp.lamatic.ai/mcp`) and `@lamatic/mcp`.

## What your assistant can do on your behalf

After you sign in, your assistant can act on your behalf in the projects you authorize. The permissions you grant determine which actions it can take.

- Create, rename, edit or replace flows. Replacing a flow deletes omitted steps and connections. Deploying publishes selected flows. An empty or missing selection republishes every flow in the project.
- Run code or individual steps, and test, run or retry flows. Even tests can send data to connected services, send messages, write records or delete files. Flow runs, tests and retries incur charges. A retry can repeat an action.
- Create database tables, add, change or delete rows, create vector collections and update records. Deleting a table or collection permanently deletes all its data.
- Turn logging on or off after the next deployment. Create a draft model credential or request a link to add or replace a project secret. You enter keys and secret values in Lamatic Studio.
- Revoke this connection’s access and ask you to sign in again to switch organizations.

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
| Claude Code | Streamable HTTP (OAuth 2.1) | `claude mcp add --transport http lamatic https://mcp.lamatic.ai/mcp`, then use `/mcp` for account access |
| Cursor | Streamable HTTP (OAuth 2.1) | [One-click install](https://cursor.com/en-US/install-mcp?name=lamatic&config=eyJ1cmwiOiJodHRwczovL21jcC5sYW1hdGljLmFpL21jcCJ9) or install this repository as a plugin (`.cursor-plugin/plugin.json` + `.mcp.json`) |
| VS Code | Streamable HTTP (OAuth 2.1) | [One-click install](https://insiders.vscode.dev/redirect/mcp/install?name=lamatic&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.lamatic.ai%2Fmcp%22%7D) |
| Gemini CLI | Streamable HTTP (OAuth 2.1) | `gemini extensions install https://github.com/Lamatic/Lamatic-MCP` (uses `gemini-extension.json`) |
| Cline | Streamable HTTP (OAuth 2.1) | Add `https://mcp.lamatic.ai/mcp` with `"type": "streamableHttp"` (see [llms-install.md](llms-install.md)) |
| ChatGPT / Codex | Streamable HTTP (OAuth 2.1) | Package under `plugins/chatgpt/` or connect `https://mcp.lamatic.ai/mcp` |
| Any MCP client | Streamable HTTP / stdio | Remote: `https://mcp.lamatic.ai/mcp` (OAuth 2.1) - Local: `npx -y @lamatic/mcp` with `LAMATIC_PAT` |

## Connect the hosted server

In Claude Code, run the following command. You can search documentation, browse AgentKit and read guides without signing in.

```sh
claude mcp add --transport http lamatic https://mcp.lamatic.ai/mcp
```

In Claude Desktop, use **Settings → Connectors → Add custom connector**. In Cursor or VS Code, add an HTTP server with the same URL. [See client-specific instructions](https://lamatic.ai/docs/mcp/lamatic-mcp#connect).

For account tools, sign in through your browser when prompted. Pick an organization and all or selected projects. Review permissions and optionally set an expiry. Use `auth_status` to see which actions the connection allows.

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

## Directory plugins

The [Claude plugin](plugins/claude/) and [ChatGPT plugin](plugins/chatgpt/) use the same hosted URL. These candidates expect individual tools for node and flow lookup, runs, tests, retries and database queries. Check the [expected catalog](listing/COPY.md) against the deployed server before submitting. The published 4.2.0 npm package still uses grouped tool names.

## Privacy Policy

Account access uses OAuth 2.1 with PKCE via `https://auth.lamatic.ai` and forwards only the permissions you grant for the selected organization and projects. Review the [Lamatic Privacy Policy](https://lamatic.ai/docs/legal/privacy-policy) (also at `https://lamatic.ai/privacy`) and [Terms of Service](https://lamatic.ai/docs/legal/terms-of-service).
