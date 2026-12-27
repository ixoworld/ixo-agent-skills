# Example catalogue

Run from the installed skill root. Use a new output filename each time. Open the HTML locally. These previews are offline, with no simulated identity or live backend.

| Starter | Purpose | Try |
| --- | --- | --- |
| [Field visits](../examples/field-visits/spec.json) | Item · Hosted dashboard | Switch Chart and Table. Choose May. Check 29 visits, total 84 and April to June +13 |
| [Garden report](../examples/space-update/spec.json) | Item · Hosted microsite | Check the next visit and the two measures at phone width |
| [MCP server](../examples/mcp/server.mjs) | Read-only tool and optional MCP App | Check the structured rows and fallback, then sort the table in an authorized host |

```sh
python3 scripts/build_site.py examples/field-visits/spec.json visits.html
python3 scripts/build_site.py examples/space-update/spec.de.json garden.html --locale de
```

For Portal, open Sites → New tab. Try “Build a fictional field visits dashboard for April to June 2026 with 21, 29 and 34 visits. Show the quarterly total and the difference between April and June.” Select the chart and ask Qi to change only its title. In code, pass spec.parse(data) to the trusted renderer, then create a release with a fresh UUID and host-assigned appId. Publish through the authorized workflow. The manifest fixture is illustrative. Never deploy its example identifier. There is no implied arbitrary HTML import.

## MCP tool

Copy the examples directory to a new project, keeping field-visits next to mcp. From examples/mcp run `npm install --ignore-scripts` and `npm test`. Start the host's stdio client with command `node` and the absolute path to server.mjs as its single argument. Do not run npm as the transport. Default is text plus structuredContent. To enable the UI, set MCP_APP_HOST_ORIGIN to the verified HTTPS origin of the immediate parent that speaks MCP Apps. No wildcard, secret or guessed origin. Resource negotiation may differ between clients. The smoke test checks discovery and results, not a particular client's UI.

## Add a starter

Create examples/<slug>/spec.json and spec.de.json. Use title (1–100 characters), description (up to 640) and up to 12 widgets. Each has a title. Use kind metric with string value (1–100), text with text (up to 1400), or chart with 1–12 points of label and finite numeric value (0–10¹²). No additional fields. Give new examples a job, owner, fictional fixture, expected totals, accessible interaction and optional integration notes. Keep provider credentials and executable code outside the spec. Add one row above and run the validation scripts. The directory scan includes new examples automatically.
