# Lamatic

Use Lamatic to build, deploy and debug AI agent flows from your assistant. Search the official docs, browse starter kits and read guides without signing in.

Sign in with OAuth to list flows, inspect run logs and see which step failed. Choose one organization and all or selected projects. Review or revoke access under Connected apps in Lamatic Studio.

## What your assistant can do on your behalf

After you sign in, your assistant can act on your behalf in the projects you authorize. The permissions you grant determine which actions it can take.

- Create, rename, edit or replace flows. Replacing a flow deletes omitted steps and connections. Deploying publishes selected flows. An empty or missing selection republishes every flow in the project.
- Run code or individual steps, and test, run or retry flows. Even tests can send data to connected services, send messages, write records or delete files. Flow runs, tests and retries incur charges. A retry can repeat an action.
- Create database tables, add, change or delete rows, create vector collections and update records. Deleting a table or collection permanently deletes all its data.
- Turn logging on or off after the next deployment. Create a draft model credential or request a link to add or replace a project secret. You enter keys and secret values in Lamatic Studio.
- Revoke this connection’s access and ask you to sign in again to switch organizations.

## How it connects

The build-lamatic-flow skill uses the hosted [Lamatic MCP server](https://mcp.lamatic.ai/mcp). Claude sends tool inputs to Lamatic, including search terms, flow definitions and run inputs. Lamatic returns results such as documentation, project details, flow outputs and logs. Review each action and the connected services it uses before running a flow.

## Privacy Policy

[Privacy policy](https://lamatic.ai/docs/legal/privacy-policy) · [Support](https://product.lamatic.ai/help) · [Documentation](https://lamatic.ai/docs/mcp)
