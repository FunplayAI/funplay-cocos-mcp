'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createToolRegistry } = require('../lib/tool-registry');
const { McpServer } = require('../lib/server');
const { SCRIPT_EXECUTION_PACKET } = require('../lib/script-execution');

function fixture(options = {}) {
  const calls = [];
  const history = [];
  const config = { toolProfile: 'lite', host: '127.0.0.1', port: 0, enableConsoleLogging: false, ...options };
  const execution = { context: 'editor', durationMs: 2, logs: [{ level: 'info', message: 'test' }] };
  const registry = createToolRegistry({
    getRuntimeContext: () => ({ config }),
    interactionLog: { add: (...args) => history.push(args) },
    sceneBridge: { async call(method, args) {
      calls.push({ method, args });
      if (method === 'getHierarchy') throw new Error('Missing scene');
      return { sceneName: 'Home' };
    } },
    editorExecutor: async (args) => {
      calls.push({ method: 'editor', args });
      return { kind: SCRIPT_EXECUTION_PACKET, execution, value: 'data:image/png;base64,AAAA' };
    },
  });
  const server = new McpServer({ config, toolRegistry: registry, projectIdentity: 'game', instanceId: 'one' });
  const rpc = (name, args, scoped = false, meta) => server.handleRpcRequest({
    jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args, _meta: meta },
  }, { scoped });
  return { config, registry, calls, history, server, rpc, execution };
}

test('Lite advertises just the entry points over HTTP and MCP, leaving all previous profiles intact', async (t) => {
  const { server, registry, config } = fixture();
  await server.start();
  t.after(() => server.stop());
  const { result } = await server.handleRpcRequest({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.deepEqual(result.tools.map(tool => tool.name), ['get_editor_state', 'search_tools', 'call_tool']);
  assert.equal(result.tools[1].annotations.readOnlyHint, true);
  assert.equal(result.tools[2].annotations.readOnlyHint, false);
  assert.equal(result.tools[2].annotations.destructiveHint, true);
  assert.equal(result.tools[2].inputSchema.properties.expected_context.type, 'string');
  const url = 'http://127.0.0.1:' + server.getPort() + '/mcp/project/game/tools';
  assert.deepEqual((await (await fetch(url)).json()).tools, result.tools);
  const catalog = (await (await fetch(url + '?catalog=1')).json()).tools;
  assert.equal(catalog.length, 109);
  assert.equal(catalog.filter(t => t.enabled).length, 42);
  for (const profile of ['core', 'custom', 'full']) {
    config.toolProfile = profile;
    const tools = registry.listTools();
    assert.equal(tools.length, profile === 'full' ? 109 : 42);
    assert.ok(!tools.some(tool => ['search_tools', 'call_tool'].includes(tool.name)));
    await assert.rejects(registry.callTool('call_tool', { name: 'get_scene_info' }), /Unknown tool/);
  }
});

test('Lite search is bounded, supports Chinese and preserves nested and shared schema definitions', async () => {
  const { registry } = fixture({ enabledTools: ['run_project_preview'] });
  const search = async (query, limit) => {
    const { text, value } = await registry.callToolDetailed('search_tools', { query, limit });
    assert.doesNotMatch(text, /\[Circular\]/);
    assert.deepEqual(JSON.parse(text).data, value.data);
    return value.data;
  };
  assert.equal((await search('场景截图')).tools[0].name, 'capture_scene_screenshot');
  assert.equal((await search('scene')).tools.length, 3);
  assert.equal((await search('scene', 1)).tools.length, 1);
  assert.equal((await search('no_match_xyz')).total, 0);
  assert.equal((await search('screenshot')).tools.length, 3);
  const full = fixture({ toolProfile: 'full' }).registry.listTools();
  for (const name of ['get_scene_info', 'run_project_preview', 'execute_javascript']) {
    const data = await search(name.toUpperCase());
    assert.equal(data.total, 1);
    assert.deepEqual(data.tools[0].inputSchema, full.find(t => t.name === name).inputSchema);
    assert.equal(data.tools[0].outputSchema, undefined);
  }
  for (const args of [{}, { query: ' ' }, { query: 'a'.repeat(129) }, { query: 'x', limit: 6 }, { query: 'scene', limit: 1.5 }]) {
    await assert.rejects(registry.callTool('search_tools', args), /query|limit/);
  }
});

test('Lite checks current allow/deny rules at search and dispatch and never recurses into entry points', async () => {
  const { registry, config, calls } = fixture({ enabledTools: ['create_node'], disabledTools: ['get_editor_state'] });
  assert.equal(registry.listTools().length, 2);
  assert.equal(JSON.parse(await registry.callTool('search_tools', { query: 'create_node' })).data.tools[0].name, 'create_node');
  config.disabledToolCategories = ['scene'];
  for (const name of ['get_editor_state', 'create_node', 'get_scene_info', 'search_tools', 'call_tool', 'write_file', 'constructor']) {
    const data = JSON.parse(await registry.callTool('search_tools', { query: name })).data;
    assert.ok(!data.tools.some(tool => tool.name === name));
    await assert.rejects(registry.callTool('call_tool', { name }), /unavailable/);
  }
  config.disabledToolCategories = [];
  await assert.rejects(registry.callTool('get_scene_info', {}), /unavailable/);
  const catalog = JSON.parse(await registry.callTool('call_tool', { name: 'get_tool_catalog' })).data;
  assert.ok(catalog.some(t => t.name === 'create_node'));
  assert.ok(!catalog.some(t => t.name === 'get_editor_state' || t.outputSchema));
  assert.deepEqual(calls, []);
});

test('Lite rejects malformed or ambiguous target arguments before executing a handler', async () => {
  const { registry, calls } = fixture();
  for (const args of [
    { arguments: null }, { arguments: [] }, { argumentsJson: '[]' }, { argumentsJson: '{' }, { argumentsJson: 1 },
    { arguments: {}, argumentsJson: '{}' }, { arguments: { expected_context: 'game:one' } },
    { argumentsJson: '{"expected_context":"game:one"}' }, { maxDepth: 1 }, { arguments: { maxDepth: 'x' } },
    { name: 'execute_javascript', arguments: { context: 'editor' } },
  ]) {
    await assert.rejects(registry.callTool('call_tool', { name: 'get_scene_info', ...args }), /argument|expected_context/i);
  }
  assert.deepEqual(calls, []);
});

test('Lite uses the target for legacy write guards, validates outer pins and records one original result', async () => {
  const { rpc, calls, history, execution } = fixture();
  const write = { name: 'execute_javascript', arguments: { context: 'editor', code: 'return 1' } };
  const read = { name: 'get_scene_info', argumentsJson: '{"maxDepth":2}' };
  assert.equal((await rpc('call_tool', write)).error.message, 'PROJECT_CONTEXT_REQUIRED');
  assert.equal((await rpc('call_tool', { ...write, expected_context: 'game:old' }, true)).error.message, 'EDITOR_INSTANCE_CHANGED');
  assert.equal((await rpc('call_tool', read, true, { expected_context: 'other:one' })).error.message, 'PROJECT_CONTEXT_MISMATCH');
  assert.equal((await rpc('call_tool', { ...write, expected_context: 'game:one' }, true, { expected_context: 'other:one' })).error.message, 'PROJECT_CONTEXT_MISMATCH');
  assert.equal(calls.length, 0);
  const { result: scene } = await rpc('call_tool', read);
  assert.equal(scene.structuredContent.tool, 'get_scene_info');
  assert.deepEqual(calls[0], { method: 'getSceneInfo', args: { maxDepth: 2 } });
  const { result: image } = await rpc('call_tool', { ...write, expected_context: 'game:one' });
  assert.equal(image.structuredContent.tool, 'execute_javascript');
  assert.deepEqual(image.content[0], { type: 'image', mimeType: 'image/png', data: 'AAAA' });
  assert.deepEqual(image.structuredContent.execution, execution);
  const { result: error } = await rpc('call_tool', { name: 'get_hierarchy' });
  assert.equal(error.isError, true);
  assert.equal(error.structuredContent.tool, 'get_hierarchy');
  assert.equal(error.structuredContent.summary, 'Missing scene');
  assert.deepEqual(history.map(row => row.slice(0, 2)), [
    ['get_scene_info', 'success'], ['execute_javascript', 'success'], ['get_hierarchy', 'error'],
  ]);
  assert.equal((await rpc('call_tool', write, true)).result.structuredContent.ok, true);
});
