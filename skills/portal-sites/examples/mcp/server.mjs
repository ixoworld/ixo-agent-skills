// Local stdio example. A fixed fictional dataset is the entire authority of this server.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const sdk = createRequire(import.meta.url);
const { Server } = sdk("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = sdk(
  "@modelcontextprotocol/sdk/server/stdio.js",
);
const {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} = sdk("@modelcontextprotocol/sdk/types.js");
const uri = "ui://qi-sites/field-visits.html";
const mimeType = "text/html;profile=mcp-app";
const name = "inspect_field_visits";
const origin = process.env.MCP_APP_HOST_ORIGIN;
if (
  origin &&
  (new URL(origin).origin !== origin || !origin.startsWith("https://"))
)
  throw Error("Supply one exact HTTPS parent origin");
const server = new Server(
  { name: "portal-sites-example", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);
const data = JSON.parse(
  readFileSync(new URL("../field-visits/spec.json", import.meta.url), "utf8"),
);
const rows = data.widgets[0].points;
const tool = {
  name,
  description: "Inspect fictional monthly field visits",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, openWorldHint: false },
  ...(origin ? { _meta: { ui: { resourceUri: uri } } } : {}),
};
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [tool],
}));
server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
  if (params.name !== name || Object.keys(params.arguments ?? {}).length)
    throw Error("Unknown request");
  return {
    content: [
      {
        type: "text",
        text:
          "Fictional visits · " +
          rows.map((p) => p.label + " " + p.value).join(", "),
      },
    ],
    structuredContent: { rows },
  };
});
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: origin ? [{ name: "Field visits", uri, mimeType }] : [],
}));
server.setRequestHandler(ReadResourceRequestSchema, async ({ params }) => {
  if (!origin || params.uri !== uri) throw Error("Unknown resource");
  const text = readFileSync(
    new URL("app.html", import.meta.url),
    "utf8",
  ).replace("PARENT_ORIGIN", JSON.stringify(origin));
  return {
    contents: [
      {
        uri,
        mimeType,
        text,
        _meta: { ui: { csp: { connectDomains: [], resourceDomains: [] } } },
      },
    ],
  };
});
await server.connect(new StdioServerTransport());
