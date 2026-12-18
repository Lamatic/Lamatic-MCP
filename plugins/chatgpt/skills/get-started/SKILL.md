---
name: get-started
description: Help users explore public Lamatic documentation and starter kits, then connect an account for project tools when needed.
---

# Get Started with Lamatic MCP

Follow these steps when helping a user get started with the Lamatic plugin:

1. **Start with the user's goal**:
   - For documentation, templates and guides, use `docs`, `kits` and `get_guide` without sign-in. Skip the account steps and do not call `auth_status` for these requests.
   - If the user has no specific goal yet, offer a public example such as "Search the Lamatic docs for how the RAG node works."
   - For account access, call `auth_status` to check authentication and scopes.
   - If the connection is not signed in or returns an authentication error, guide the user through the browser OAuth 2.1 sign-in prompt and explain that each connection selects one Lamatic organization, all or selected projects, and approved scopes.
2. **Summarize what the connection can access**:
   - Report the connected **Organization ID**, **Role**, **Granted** scopes/tools, and **NOT granted** scopes/tools returned by `auth_status`.
   - Mention that `projects(action: "list")` lists accessible projects and `switch_organization` starts a new sign-in for a different organization.
3. **Suggest one prompt per available scope group**:
   - **Learn (`docs`, `kits`)**: "Search the Lamatic docs for how the RAG node works and list matching AgentKit templates."
   - **Read flows (`flows:read`)**: "List my active flows in Lamatic and show their input schemas."
   - **Run flows (`flows:run`)**: "Run my support triage flow with sample ticket text and show the output."
   - **Build and deploy (`flows:write`, `deployments:write`)**: "Build a flow that receives a webhook payload, summarizes it with an LLM, and deploys after my approval."
   - **Logs and debugging (`logs:read`)**: "Show the last 5 runs for my flow and trace any failed run to find the failing node."
   - **Models and secrets (`models:read`, `models:write`, `secrets:read`)**: "List configured model credentials or generate a Studio setup link for a new provider."
   - **Data (`d1:read`, `d1:query`, `vectordb:read`)**: "List my project's D1 tables and VectorDB collections."
4. **Explain the project API key requirement for flow runs**:
   - Tell the user never to paste API keys or secrets into chat.
   - Explain that the hosted MCP server resolves project API keys server-side, so keys never pass through the conversation, **and** the target Lamatic project must have an active project API key configured in Lamatic Studio (plus at least one deployment) for `run_flow` to execute. If a run fails due to a missing project API key, direct the user to open that project in Lamatic Studio (`https://studio.lamatic.ai`) to ensure an active API key exists, and use `create_model_credential` or `setup_secret` for model credentials and project secrets.
