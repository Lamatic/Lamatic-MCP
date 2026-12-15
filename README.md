# Lamatic MCP

[Connect your assistant](https://lamatic.ai/docs/mcp/lamatic-mcp) · [npm](https://www.npmjs.com/package/@lamatic/mcp) · [Tool reference](https://lamatic.ai/docs/mcp/lamatic-mcp#tools)

**This repository contains the legacy 1.x implementation.** For the current server, connect to Lamatic or install the published npm package. Cloning this repository gives you the older implementation.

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
