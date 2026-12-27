# Ownership and Cloudflare operations

## Start with control

| Decision | Default | Check |
| --- | --- | --- |
| Source | Private personal VFS in a personal tab, controlled space VFS in a space | Verify the selected name, effective folder privacy and write authority |
| Editing | Personal owner, or joined space editor with current Matrix power >50 **and** a scoped VFS grant | 50 fails. Initialize the private site as controller. On conflict reload or export unsaved work |
| Publishing | Personal owner may publish directly. Space releases need controller approval of the exact linked manifest | Recheck revision, VFS release and indexed link before activation. Reapprove changed versions |
| Readers | Draft remains private. Choose public link or explicitly review space, verified child room or supported group | Recheck entitlement for each restricted load. Personal Make private means owner only |
| Portability | Export before transfer or takedown | Inspect source archive, spec, manifest and rendered HTML. Rebuild in isolation using reviewed code |
| Copy | More → Clone to space creates an independent editable draft | Confirm author consent, target space and controller authority. Transfer complete editable source without tokens, grants, audiences, approvals or DNS |

A personal author can withdraw their original. The space retains its approved copy. Never mirror subsequent author changes automatically. Use a new reviewed copy or release. Do not promise automatic retained links or merge support. Removing a member and revoking their VFS grants are separate operations. Already downloaded data cannot be recalled.

The source of record lives under /Sites/<id>/versions/<version>/ in the chosen private VFS. Save manifest.json, source.zip and release.json there. Use Library to inspect. Keep public distribution separate from source storage. Preview is local. The host operator controls infrastructure, the owner controls publication and export. Clarify who owns the DNS registration, who pays, who can revoke access and where backups live. Never claim a managed subdomain transfers ownership of qispace.app.

## Operator workflow

Use the target checkout's services/app-builder/ROLLOUT.md and README.md. Confirm branch and network, Wrangler account, zone, namespace, budget, exact hostnames and current owner before changes. Prefer managed publishing. Self-host an export only by explicit request, in an owner-controlled account with a separate root, reviewed DNS, TLS, access policy and a verified restoration path. Private sites must retain an equivalent authorization gate. Static HTML alone cannot enforce membership. Custom hostname automation is pending.

1. From services/app-builder, run `pnpm exec wrangler whoami` and `pnpm exec wrangler dispatch-namespace list`. Verify ixo-user-apps-testnet, Worker bindings, D1 schema, AI Gateway, outbound denial and CPU/subrequest limits. Confirm PORTAL_ORIGIN is the exact testnet host. Never substitute a shared wildcard or overwrite unrelated routes.
2. Obtain a dedicated deployment token from the operator, scoped for asset/script upload and exact Worker domain management. Account-wide script privileges require review. Join a separate Matrix service reader to the QA space. Check state access. Never install a user's Wrangler session, Matrix login or registration token.
3. Verify secret names with `pnpm exec wrangler secret list -c wrangler.control.testnet.jsonc` and the access equivalent. Install missing values only via the operator's private prompts. Keep CF_ACCOUNT_ID, SITE_ZONE_ID and the Portal/control proxy secret correctly paired. No secrets in chat, logs, browser bundles or templates.

   ```sh
   pnpm exec wrangler secret put CF_DEPLOY_TOKEN -c wrangler.control.testnet.jsonc
   pnpm exec wrangler secret put MATRIX_SERVICE_TOKEN -c wrangler.access.testnet.jsonc
   ```

4. Verify a fresh fictional publication from the approved hosted Portal, its manifest, anonymous GET and the complete membership matrix in the checklist. Record the exact environment and statuses. A previous sample or localhost preview cannot prove a release.
5. On a leak, pause or unpublish immediately with authorization. Confirm direct access stops, preserve redacted receipts and rotate affected credentials. Restore a prior VFS version as a new draft and reapprove before publishing. Keep the last working route until the replacement passes. Inventory and separately approve removal of scripts, records, domains and backups. Unpublish is not deletion.
6. Production requires separate account bindings, namespace, PostgreSQL migrations, Hyperdrive roles, Access policy, mainnet VFS audience, APPROVALS service, routing, billing and release authorization. The non-testnet templates are incomplete. Keep disabled until testnet evidence and reviewed production configuration exist. Repeat checks on a restricted canary before expansion.
