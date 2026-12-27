import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const sdk = createRequire(import.meta.url);
const { Client } = sdk("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = sdk(
  "@modelcontextprotocol/sdk/client/stdio.js",
);
for (const origin of ["", "https://host.example"]) {
  const client = new Client({ name: "smoke", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("server.mjs", import.meta.url))],
    env: {
      MCP_APP_HOST_ORIGIN: origin,
      ...(process.env.NODE_PATH ? { NODE_PATH: process.env.NODE_PATH } : {}),
    },
  });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert.equal(tools.length, 1);
    const tool = tools[0];
    const response = await client.callTool({ name: tool.name, arguments: {} });
    assert.equal(
      response.structuredContent.rows.reduce((n, p) => n + p.value, 0),
      84,
    );
    await assert.rejects(client.callTool({ name: tool.name, arguments: { url: "https://example.org" } }));
    await assert.rejects(client.readResource({ uri: "ui://qi-sites/other.html" }));
    const { resources } = await client.listResources();
    assert.equal(resources.length, origin ? 1 : 0);
    if (origin) {
      const uri = tool._meta.ui.resourceUri;
      assert.equal(resources[0].uri, uri);
      const { contents } = await client.readResource({ uri });
      assert.equal(contents[0].mimeType, "text/html;profile=mcp-app");
      assert.ok(contents[0].text.includes(origin));
    } else assert.equal(tool._meta, undefined);
  } finally {
    await client.close();
  }
}
console.log("MCP tool, fallback and UI resource passed");
