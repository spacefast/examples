// The protocol can also list app helpers, and the package catalog can include
// tools hidden from this client. Only the intersection is an agent reference.
export async function loadTools(runtime) {
  if (runtime !== "hosted" && runtime !== "local") {
    throw new Error("Choose hosted or local (On-Device).");
  }
  const { Client, InMemoryTransport } = await import("@modelcontextprotocol/client");
  const { createSpacefastMcpServer, mcpToolNamesForRuntime, withSpacefastMcpContext } =
    await import("@spacefast/mcp");
  const names = new Set(mcpToolNamesForRuntime(runtime));
  const client = new Client({ name: "mcp-tool-explorer", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  // An anonymous hosted request ignores both environment tokens and the
  // current checkout's saved credentials during optional Sell discovery.
  // The server option still selects which runtime's tools to advertise.
  const server = await withSpacefastMcpContext(
    { runtime: "hosted", authorizationMode: "anonymous" },
    () => createSpacefastMcpServer({ runtime }),
  );

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const tools = [];
    let cursor;
    do {
      const page = await client.listTools({ cursor });
      tools.push(...page.tools.filter((tool) => names.has(tool.name)));
      cursor = page.nextCursor;
    } while (cursor);
    return tools.sort((a, b) => a.name.localeCompare(b.name, "en"));
  } finally {
    await Promise.all([client.close(), server.close()]);
  }
}
