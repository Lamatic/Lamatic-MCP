---
name: build-lamatic-flow
description: Build, deploy, test and debug a Lamatic flow when the user asks to create, change or troubleshoot one.
---

# Build a Lamatic flow

1. Clarify the trigger, expected inputs, outputs, integrations and target project. For public questions use `docs`, `kits` and `get_guide` without signing in.
2. For project work, check `auth_status` and use `projects(action: "list")` to identify the project. Resolve ambiguity with the user. Request only the permissions needed for this task.
3. Read the conventions with `get_guide`. Use `nodes(action: "list")` and `nodes(action: "get")` to find the right node templates. Use the bare `node_type` in `data.nodeId`. Keep each node's position.
4. Ask which configured model or credential to use. Use `models` and `list_secrets` for names and IDs. With permission, use `create_model_credential` for a draft or `setup_secret` for a setup link. Enter keys and secret values only in Lamatic Studio. Never include them in chat or a flow definition.
5. Confirm the intended changes. Use `create_flow` for a new flow. Read the current graph with `flows(action: "get")` before using `edit_flow` or `update_flow`. Replacing the graph deletes omitted nodes and edges.
6. Before deployment, show the target project, flow and intended effects. On approval, call `deploy` with an explicit nonempty `flowIds` list containing only approved flows. Check the result using `deployments(action: "get")`.
7. Explain costs, inputs and possible external effects before testing or running. Even tests can send messages or delete data. On confirmation, use `run_flow(action: "test")` for the saved definition or `run_flow(action: "execute")` for the deployed version. Use synthetic inputs where possible.
8. Diagnose failures with `logs` and summarize the failing step without revealing sensitive values. A retry can repeat external actions. Confirm the retry mode and get approval before calling `run_flow(action: "retry")` or redeploying changes.
