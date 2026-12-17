---
name: build-lamatic-flow
description: Build, deploy, test, and debug a Lamatic agent flow end-to-end using the Lamatic MCP server. Use when the user asks to create, wire up, deploy, or fix a Lamatic flow.
---

# Build a Lamatic Flow

Follow this workflow when building or updating a Lamatic flow:

1. **Confirm the goal**: Clarify the trigger type (chat, webhook, API/GraphQL, search, or schedule), expected inputs and outputs, integrations, and target project.
2. **Check permissions and resolve the project**:
   - Call `auth_status` to confirm the connected organization, role, and granted scopes. Verify `flows:read`, `flows:write`, `flows:run`, `deployments:read`, `deployments:write`, `nodes:read`, `models:read`, and `logs:read` are granted.
   - Call `projects(action: "list")` to resolve `projectId`. If multiple projects match, ask the user which one to target.
3. **Check Lamatic docs, guides, and starter kits**:
   - Call `get_guide(topic: "conventions")` and `get_guide(topic: "flow-template-chat")` before assembling nodes and edges.
   - Call `docs(action: "search")` and `docs(action: "read")` for any unfamiliar node, trigger, or integration.
   - Optionally call `kits(action: "search")` to check if an existing AgentKit template already covers the pattern.
4. **Look up node schemas, models, and secrets**:
   - Call `nodes(action: "list")` and `nodes(action: "get", definitionKey: ...)` for every node you plan to include. Copy each `node_template` and use the bare `node_type` in `data.nodeId` (never a suffixed `definitionKey`).
   - Call `models(action: "list")` and ask the user which configured model and `credentialId` to use. If none is configured, inspect `models(action: "providers")` and call `create_model_credential` so the user can add the key in Lamatic Studio.
   - Call `list_secrets` before referencing `{{secrets.project.<NAME>}}` or `{{secrets.organization.<NAME>}}`. Use `setup_secret` for missing project secrets. Never ask for raw keys or secrets in chat.
5. **Create or update the flow**:
   - Call `create_flow` (for a new flow) or `update_flow` / `edit_flow` (for an existing flow, reading the current graph with `flows(action: "get")` first).
6. **Review the node list before deploying**:
   - Present the flow name, `flowId`, trigger type, and node list (including model/integration credentials) to the user and ask for confirmation before deploying.
7. **Deploy on approval**:
   - Call `deploy` with `name`, `description`, and `flowIds: [flowId]`.
   - Poll `deployments(action: "get", deploymentId: ...)` until `status` is `"success"` or `"failed"`, inspecting `webhooks_step`, `jobs_step`, and `deployment_step`.
8. **Test the flow**:
   - Call `run_flow(action: "test", projectId: ..., flowId: ..., payload: ...)` (or `run_flow(action: "execute", ...)` after deploy) with safe test inputs matching the trigger schema.
9. **Fix errors from logs**:
   - If the run fails, call `logs(action: "list", projectId: ..., flowId: ...)` and `logs(action: "trace", projectId: ..., requestId: ...)`.
   - Report the failing node and exact error message first, fix the flow with `edit_flow` or `update_flow`, re-test, and re-deploy if needed.
10. **Report the final result**:
    - Summarize the flow name, `flowId`, deployment status, and an example `run_flow(action: "execute", ...)` call with its input payload keys.
