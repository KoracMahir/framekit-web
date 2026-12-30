export async function mcpToolsCall(base: string, token: string, name: string, args: Record<string, unknown> = {}) {
  const headers = {
    authorization: `Bearer ${token}`,
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
  };
  const initBody = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'framekit-test', version: '0.1.0' },
    },
  };
  const initRes = await fetch(`${base}/mcp`, { method: 'POST', headers, body: JSON.stringify(initBody) });
  const session = initRes.headers.get('mcp-session-id');

  const callHeaders = { ...headers, ...(session ? { 'mcp-session-id': session } : {}) };
  await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: callHeaders,
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    }),
  });
  const callRes = await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: callHeaders,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  });
  const text = await callRes.text();
  const payload = extractJsonRpcPayload(text);
  return { status: callRes.status, text: payload || text, session };
}

function extractJsonRpcPayload(body: string) {
  const trimmed = body.trim();
  if (trimmed.startsWith('{')) return trimmed;
  for (const line of trimmed.split('\n')) {
    if (!line.startsWith('data:')) continue;
    const data = line.slice(5).trim();
    if (data.startsWith('{')) return data;
  }
  return '';
}