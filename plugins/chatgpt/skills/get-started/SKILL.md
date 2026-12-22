---
name: get-started
description: Explore Lamatic documentation and starter kits, then connect an account for project tools when needed.
---

# Get started with Lamatic

For documentation, starter kits and guides, use `docs`, `kits` and `get_guide` without asking the user to sign in.

For account tasks, use `auth_status` to check access. If needed, sign in through the browser with OAuth. Choose one organization, the required projects and only the permissions needed. Summarize the role and relevant granted or missing permissions. Switching organizations revokes this connection and requires a new sign-in.

Use `projects` and `list_flows` to find the intended project and flow. Confirm ambiguous matches. Read the saved graph with `get_flow` before editing. Replacing a graph removes omitted steps. Before deploying, confirm the selected flows and pass only their IDs in a nonempty `flowIds` list.

A deployed run requires an active project API key configured in Studio and a deployment. The server resolves the key. Never request keys or secret values in chat. For model credentials or project secrets, use the secure Studio setup page with the user's approval.

Explain costs and external effects and confirm the inputs before a billed run. Even a test can send messages or delete data. Use `execute_flow` for the deployed version or `test_flow` for the saved definition. Use `logs` to trace failures and redact sensitive values. Confirm the mode before `retry_flow` because it can repeat earlier actions.
