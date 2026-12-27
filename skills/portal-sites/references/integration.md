# Integration boundaries

## Identity and SDKs

Static dashboards need no login. Start from examples/field-visits. The fixed renderer supplies window.ixoBridge and widget selection. It never imports wallet libraries. Subscribe to ixo-context for theme and access changes in a reviewed renderer extension. Validate again before display and clear private results immediately on revoke. Keep results out of the spec, model prompt, export and shared caches.

```js
async function loadProgress(signal) {
  const bridge = window.ixoBridge
  if (!bridge?.connected || !bridge.canReadProgress) return null
  try {
    const data = await bridge.getData({name: "project.progress", days: 7})
    return !signal.aborted && bridge.canReadProgress ? data : null
  } catch {
    return null
  }
}
```

The pilot advertises metrics false. This example is for a reviewed integration with a separately authorized metrics provider. Do not paste script into widget JSON or claim a live connection from a fixture.

Portal sign-in goes through its existing Auth Hub callback and Matrix session. Use the Portal signer, never an embedded login or iframe password flow. In a host integration, use useSiteCommand() from queries/siteBuilder.ts. It validates the command with @ixo/site-contract, mints an @ixo/ucan sites/invoke invocation over the exact serialized command digest and sends it through same-origin /api/site-builder. Control verifies audience, issuer, request binding, expiry and replay. A separate scoped fs/read proof targets VFS alone. Keep service tokens on Workers. Never exchange a Portal credential for a third-party tool session.

For first-party SDK work use queries/siteBuilder.ts, hooks/useSiteApproval.ts, lib/siteBuilder/vfs.ts and lib/companion-tools/siteTools.ts in the Portal checkout. Authorize writes separately. Controllers approve exact linked releases through the existing signing flow. A preview, model instruction, tool annotation or successful authentication grants no publish rights.

## MCP and MCP Apps

- Portal's read_site_context reads only a shared active site. build_site is a write to the current draft. inspect_site_data presents ui://qi-sites/data.html via the first-party MessageChannel inspector. Remove the tag to withdraw context. Keep the inspector isolated from the site bridge.
- [The runnable stdio example](../examples/mcp/server.mjs) uses @modelcontextprotocol/sdk, one closed-input read-only tool and an optional MCP Apps resource. The ordinary text result works without UI support. The independent App uses JSON-RPC initialization and notifications with a configured exact parent origin. Do not reuse Portal bridge envelopes or assume every host supports this sandbox. Consult the [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview) when adapting.
- For a real provider, install a reviewed server on the host side. Bind the identity and scope to the current viewer, filter down to allowed aggregate rows, recheck entitlements per call and validate structuredContent against the schema before display. Use the server's own audience-bound authorization. Never relay bearer tokens through model text. Reject arbitrary endpoints, commands, hidden prompts, out-of-scope resources and unsolicited actions. Handle cancellation, errors and stale data. Declare minimal resource CSP. Do not render a third-party resource in the trusted host origin.
- For a changed record, present the proposed action to the user through Portal. Require review and the existing Approve flow for signing. Do not expose a generic callTool method to generated sites. The example runs separately, it does not register a server in Portal.
