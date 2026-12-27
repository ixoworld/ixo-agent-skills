# Managed contract 1.1

[Canonical example](../templates/managed/manifest.json) · [Trusted template](../templates/managed/template.html). The authority is the reviewed Portal checkout's packages/site-contract/src/index.ts and render.ts, lib/siteBuilder/bridge.ts and ManagedFrame.tsx. Use validate_skill.py with --portal after changing these files. Wire version stays 1.0. The site profile evolves independently.

Use the JSON Schemas for the [manifest](../schemas/managedManifest.schema.json), [widget spec](../schemas/spec.schema.json), [site requests](../schemas/incoming.schema.json) and [host replies](../schemas/outgoing.schema.json). Incoming and outgoing are named from the Portal perspective. Schemas validate structure only. Always verify source, release, request correlation, current access and scope separately.

## Discovery and validation

A space controller approves an App resource whose ID is the space DID plus #app: and the site ID. Resolve the exact HTTPS manifest endpoint. The app ID is 20 lowercase base32 characters. A space release uses https://s-<id>-<key>.qispace.app/manifest.json with an 8–32 character lowercase alphanumeric key. New keys are 32 hex characters derived from space, release, audience, revision and render digest. Never substitute an arbitrary host from an iframe. Personal hosts use the bare ID subdomain and null release. They do not acquire the space bridge.

- Build manifests with manifest(id,title,key). Keep manifest.json alongside the source and in the private VFS version. Space publication also writes published/<key>/manifest.json. Serve the restricted title as “Site”. Never expose a member name, room ID, viewer identity, credentials or source URLs in a public manifest.
- Require protocol ixo.portal.iframe.v1, matching appId, name and iframe.title, exact origin plus /index.html, domains-panel view and return mode, empty capabilities and every feature false. Reject alternate origins, query strings, ports, redirects, extra keys and privileged capabilities. Fetch without cookies, cache or referrer. No CORS wildcard.
- The site block declares profile portal-sites, revision 1.1, release, and bridge support for theme, widget selection and optional project.progress. It grants nothing. Missing site means a validated legacy managed manifest with no metrics. Old VFS bytes must match the previous canonical digest. Never repair a mismatch by overwriting a saved version.
- Verify current release and viewer access independently via Portal before opening. A restricted site receives a short-lived, single-use form POST to /index.html. The dispatch Worker consumes the ticket against the current revision and rechecks membership. Never carry a ticket in a URL, postMessage, storage or logs.

## Messages

All messages use {protocol,version,requestId,type,payload}. IDs and channel are fresh UUIDs. Both sides pin event.source and the exact HTTPS origin. Send only to exact targetOrigin. READY goes only to listed Portal parents. First validated SITE_INIT pins the parent and correlates the READY request. A channel is correlation, never authorization.

| Direction | Type | Payload |
| --- | --- | --- |
| Site → host | READY | {} |
| Host → site | SITE_INIT | channel, mode (light or dark), progress (boolean, absent on old hosts means false) |
| Host → site | SITE_CONTEXT | same channel, current mode and progress permission |
| Site → host | SITE_SELECTION | channel, widgetId w0 through w11, optional validated widget |
| Site → host | GET_DATA | channel, query {name:"project.progress", days:7 or 30} |
| Host → site | DATA_RESULT | same requestId, channel, data {asOf:ISO timestamp, points:[{day:YYYY-MM-DD,count:nonnegative integer}]} |
| Host → site | DATA_ERROR | same requestId, channel, code DENIED or BUSY |

Ignore wrong senders, missing channels, stale replies and unknown messages. Limit inbound messages to 4096 serialized characters, 2048 accepted IDs per mount, four concurrent reads, 30 reads/minute, 30 points, 4.5 s host timeout and 5 s client timeout. Abort outstanding work on revocation or unmount. Ignore late results. Never return raw errors. Refresh theme without replacing a channel. Validation must fail closed if a future profile is unsupported.

Site selection is untrusted context. It cannot initiate a tool call. The published site never gets editor SITE_PIN or SITE_CONTROLS authority. The script-only opaque draft preview has its own version-bound channel. Standalone previews disconnect from Portal. No wildcard target, host token, arbitrary fetch, chain write, navigation, clipboard access or generic tool invocation belongs in this protocol.
