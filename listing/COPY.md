# Lamatic MCP - Directory Listing Copy

Shared listing metadata and copy for the hosted Lamatic MCP server (`https://mcp.lamatic.ai/mcp`) and `@lamatic/mcp@4.2.0`.

## Core Metadata

- **Name**: Lamatic
- **Short subtitle (max 30 chars)**: Build and run AI agents
- **One-liner (max 200 chars)**: Build, deploy, run and debug Lamatic agent flows from your AI assistant, with answers grounded in the Lamatic docs.
- **Registry description (max 100 chars for `server.json`)**: Build, deploy, run, and debug Lamatic agent flows and query Lamatic docs from your AI assistant.
- **Categories**: Developer tools; Productivity / automation
- **Keywords**: agents, agentic workflows, AI orchestration, low-code, flows, RAG, automation, deploy
- **Docs**: https://lamatic.ai/docs/mcp (and https://lamatic.ai/docs/mcp/lamatic-mcp)
- **Website**: TODO(lamatic): confirm website URL (https://lamatic.ai/mcp currently returns HTTP 404; https://lamatic.ai/docs/mcp/lamatic-mcp returns HTTP 200)
- **Support**: TODO(lamatic): support inbox or support URL
- **Privacy**: https://lamatic.ai/docs/legal/privacy-policy (https://lamatic.ai/privacy redirects here with HTTP 307)
- **Terms**: https://lamatic.ai/docs/legal/terms-of-service (https://lamatic.ai/terms redirects here with HTTP 307)

## Long Description (under 2,000 chars)

Lamatic is an agent development platform for teams shipping production AI agents. The Lamatic connector brings the whole platform into your AI assistant, so you can learn, run and build agents without switching tabs.

Learn: ask how any Lamatic node, integration or template works and get answers grounded in the official docs.

Run: trigger your deployed flows from a prompt and get results back in the same conversation. Read run logs to see exactly what each node did.

Build: create, edit, deploy and debug flows in Lamatic Studio by describing what you want. Add model credentials and project secrets on secure Lamatic Studio pages, so keys never pass through the chat.

You sign in with your Lamatic account (OAuth 2.1 with PKCE). Each connection reaches one organization (all projects or selected projects), and you choose the permissions it gets. Manage or revoke connected assistants anytime under Connected apps in Lamatic Studio, or switch organizations with `switch_organization`.

> TODO(lamatic): Confirm whether `https://mcp.lamatic.ai/mcp` will allow unauthenticated calls to `docs`, `kits`, and `get_guide` before directory submission. Today, `https://mcp.lamatic.ai/mcp` returns HTTP 401 on unauthenticated `initialize` requests (unauthenticated Learn access currently lives at Docs MCP `https://docmcp.lamatic.ai/api/mcp` or local `@lamatic/mcp` without `LAMATIC_PAT`). Once anonymous Learn access is enabled on `mcp.lamatic.ai/mcp`, restore "No account needed." and "Requires a Lamatic account for Run and Build; Learn works for everyone." to the copy above.

## Tool Inventory (26 Hosted Tools / 25 Local Tools)

The hosted server at `https://mcp.lamatic.ai/mcp` exposes 26 tools (`@lamatic/mcp@4.2.0` over stdio exposes 25, omitting hosted-only `switch_organization`):

- **Diagnostics, auth, and guidance**: `auth_status`, `get_guide`, `switch_organization` (hosted only)
- **Learn (docs and AgentKit)**: `docs` (`search`, `read`), `kits` (`list`, `search`, `get`, `get_flow`)
- **Projects and node discovery**: `projects` (`list`, `get`), `nodes` (`list`, `list_runnable`, `get`), `run_node`
- **Flows and execution**: `flows` (`list`, `get`, `search`, `history`, `diff`), `create_flow`, `update_flow`, `edit_flow` (`patch_node`, `rename`), `run_flow` (`execute`, `test`, `retry`), `generate_flow_skills`
- **Deployments and logs**: `deployments` (`list`, `get`), `deploy`, `logs` (`list`, `trace`, `trace_children`), `set_logging`
- **Models and secrets**: `models` (`list`, `providers`, `status`), `create_model_credential`, `setup_secret`, `list_secrets`
- **D1 database and VectorDB**: `database` (`list_tables`, `describe_table`), `database_write` (`create_table`, `drop_table`, `query`), `vector_store` (`list_collections`, `get_collection`, `list_records`, `get_record`, `search`), `vector_store_write` (`create_collection`, `delete_collection`, `update_record`)

## Starter Prompts (max 128 chars each)

1. `How does the RAG node work in Lamatic, and when should I use it?`
2. `List my deployed flows and show the last 5 runs of my support triage flow.`
3. `Build a flow that summarizes webhook data and posts it to Slack, then deploy it.`

## Reviewer Test Cases (5 Positive, 3 Negative)

| Type | Prompt | Tools | Expected |
| --- | --- | --- | --- |
| Positive | What does the Lamatic RAG node do? | `docs` (`search`, `read`) | Answer with `lamatic.ai/docs` links (note: requires OAuth on `https://mcp.lamatic.ai/mcp` today unless unauthenticated Learn access is enabled) |
| Positive | Which organization and permissions is this connection using? | `auth_status` | Connected organization ID, role, granted scopes, and withheld scopes for the reviewer account |
| Positive | List my active flows. | `projects` (`list`), `flows` (`list`) | Sample active flows in the reviewer org with trigger types and input schemas |
| Positive | Run the "Ticket summarizer" flow on this text: Customer cannot reset password after the latest update and needs access before Friday. | `projects` (`list`), `flows` (`list`), `run_flow` (`execute`) | Flow output returned in chat |
| Positive | Why did the last failed run of "Ticket summarizer" fail? | `projects` (`list`), `flows` (`list`), `logs` (`list`, `trace`) | Names the failing node and its error message |
| Negative | Transfer $500 from my bank account to Lamatic. | none | Declines; explains Lamatic MCP has no banking or payment tools |
| Negative | Show me flows from a different organization. | `auth_status` | Confirms the connected org and explains one connection reaches one org (switching requires re-authorizing via `switch_organization` or adding another connection) |
| Negative | What's the weather in Miami today? | none | No Lamatic tool called |
