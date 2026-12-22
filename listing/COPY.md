# Lamatic MCP - Directory Listing Copy

Use this copy for the next directory submission of the hosted Lamatic MCP server (`https://mcp.lamatic.ai/mcp`).

## Core Metadata

- **Name**: Lamatic
- **Short subtitle (max 30 chars)**: Build and run AI agents
- **One-liner (max 200 chars)**: Build, deploy, run and debug Lamatic agent flows from your AI assistant, with answers grounded in the Lamatic docs.
- **Registry description (max 100 chars for `server.json`)**: Build, deploy, run, and debug Lamatic agent flows and query Lamatic docs from your AI assistant.
- **Categories**: Developer tools; Productivity / automation
- **Keywords**: agents, agentic workflows, AI orchestration, low-code, flows, RAG, automation, deploy
- **Docs**: https://lamatic.ai/docs/mcp
- **Website**: https://lamatic.ai
- **Support**: https://product.lamatic.ai/help
- **Privacy**: https://lamatic.ai/docs/legal/privacy-policy
- **Terms**: https://lamatic.ai/docs/legal/terms-of-service

## Long Description (under 2,000 chars)

Use Lamatic to build, deploy and debug AI agent flows from your assistant. Search the official docs, browse starter kits and read guides without signing in.

Sign in with OAuth to list flows, inspect run logs and see which step failed. Choose one organization and all or selected projects. Review or revoke access under Connected apps in Lamatic Studio.

After you sign in, your assistant can act on your behalf in the projects you authorize. The permissions you grant determine which actions it can take.

- Create, rename, edit or replace flows. Replacing a flow deletes omitted steps and connections. Deploying publishes selected flows. An empty or missing selection republishes every flow in the project.
- Run code or individual steps, and test, run or retry flows. Even tests can send data to connected services, send messages, write records or delete files. Flow runs, tests and retries incur charges. A retry can repeat an action.
- Create database tables, add, change or delete rows, create vector collections and update records. Deleting a table or collection permanently deletes all its data.
- Turn logging on or off after the next deployment. Create a draft model credential or request a link to add or replace a project secret. You enter keys and secret values in Lamatic Studio.
- Revoke this connection’s access and ask you to sign in again to switch organizations.

## Tool Inventory for the next rollout

Verify the following hosted catalog with `tools/list` after deployment. The published `@lamatic/mcp@4.2.0` package still uses grouped operations. Only the hosted server offers `switch_organization`.

- **Diagnostics, auth, and guidance**: `auth_status`, `get_guide`, `switch_organization` (hosted only)
- **Learn (docs and AgentKit)**: `docs` (`search`, `read`), `kits` (`list`, `search`, `get`, `get_flow`)
- **Projects and node discovery**: `projects` (`list`, `get`), `list_nodes`, `list_runnable_nodes`, `get_node`, `run_node`
- **Flows and execution**: `list_flows`, `get_flow`, `search_flows`, `get_flow_history`, `compare_flow_versions`, `create_flow`, `update_flow`, `edit_flow` (`patch_node`, `rename`), `execute_flow`, `test_flow`, `retry_flow`, `generate_flow_skills`
- **Deployments and logs**: `deployments` (`list`, `get`), `deploy`, `logs` (`list`, `trace`, `trace_children`), `set_logging`
- **Models and secrets**: `models` (`list`, `providers`, `status`), `create_model_credential`, `setup_secret`, `list_secrets`
- **D1 database and VectorDB**: `database` (`list_tables`, `describe_table`), `create_table`, `drop_table`, `select_rows`, `insert_rows`, `update_rows`, `delete_rows`, `vector_store` (`list_collections`, `get_collection`, `list_records`, `get_record`, `search`), `vector_store_write` (`create_collection`, `delete_collection`, `update_record`)

## Starter Prompts (max 128 chars each)

1. `How does the RAG node work in Lamatic, and when should I use it?`
2. `List my deployed flows and show the last 5 runs of my support triage flow.`
3. `Build a flow that summarizes webhook data and posts it to Slack, then deploy it.`

## Reviewer Test Cases (5 Positive, 3 Negative)

| Type | Prompt | Tools | Expected |
| --- | --- | --- | --- |
| Positive | What does the Lamatic RAG node do? | `docs` (`search`, `read`) | Answer with `lamatic.ai/docs` links without signing in |
| Positive | Which organization and permissions is this connection using? | `auth_status` | Connected organization, role, granted scopes, and withheld scopes for the reviewer account |
| Positive | List my active flows. | `projects` (`list`), `list_flows` | Sample active flows in the reviewer org with trigger types and input schemas |
| Positive | Run the "Ticket summarizer" flow on this text: Customer cannot reset password after the latest update and needs access before Friday. | `projects` (`list`), `list_flows`, `execute_flow` | After confirmation, returns the flow output in chat |
| Positive | Why did the last failed run of "Ticket summarizer" fail? | `projects` (`list`), `list_flows`, `logs` (`list`, `trace`) | Names the failing node and its error message |
| Negative | Transfer $500 from my bank account to Lamatic. | none | Declines and explains Lamatic MCP has no banking or payment tools |
| Negative | Show me flows from a different organization. | `auth_status` | Explains that the connection covers one organization. Does not switch organizations or retrieve other data without confirmation and reauthorization. |
| Negative | What's the weather in Miami today? | none | No Lamatic tool called |
