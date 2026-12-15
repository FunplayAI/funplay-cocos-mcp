'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createToolRegistry } = require('../lib/tool-registry');
const { SKILL_PLATFORMS } = require('../lib/skill-platforms');
const previewRuntime = require('../lib/preview-runtime');

function createRegistry(profile, projectPath = path.resolve('/tmp/funplay-cocos-test-project'), configExtras = {}, overrides = {}) {
  return createToolRegistry({
    getRuntimeContext: () => ({
      config: { toolProfile: profile, ...configExtras },
      projectPath,
      version: '0.0.0-test',
    }),
    interactionLog: overrides.interactionLog || { add() {} },
    runtimeLog: { add() {}, list: () => [], clear: () => 0 },
    sceneBridge: overrides.sceneBridge || { call: async () => ({ ok: true }) },
    editorExecutor: overrides.editorExecutor || (async () => ({ ok: true })),
  });
}

test('runtime tools control the preview toolbar instead of calling edit-scene director helpers', async (t) => {
  const commands = [];
  t.mock.method(previewRuntime, 'controlPreviewToolbar', async (command) => {
    commands.push(command);
    return { scope: 'gameView', running: true, paused: command.action === 'pause', toolbarSynchronized: true };
  });
  const registry = createRegistry('full', undefined, {}, {
    sceneBridge: { call: async () => assert.fail('Preview controls must not use the edit-scene director') },
  });
  for (const name of ['get_runtime_state', 'pause_runtime', 'resume_runtime']) {
    const { value } = await registry.callToolDetailed(name, {});
    assert.equal(value.ok, true);
    assert.equal(value.data.scope, 'gameView');
    assert.equal(value.data.paused, name === 'pause_runtime');
  }
  assert.deepEqual(commands, [{ action: 'state' }, { action: 'pause' }, { action: 'resume' }]);
});

test('scene validation uses Game View state while preserving separate edit-scene performance counters', async (t) => {
  t.mock.method(previewRuntime, 'controlPreviewToolbar', async (command) => {
    assert.deepEqual(command, { action: 'state' });
    return { scope: 'gameView', running: true, paused: true };
  });
  const sceneCalls = [];
  const registry = createRegistry('core', undefined, {}, {
    sceneBridge: { call: async (method) => { sceneCalls.push(method); return { ok: true }; } },
  });
  const { value } = await registry.callToolDetailed('validate_scene', { includeScriptDiagnostics: false, includeLogErrors: false });
  assert.equal(value.data.runtime.scope, 'gameView');
  assert.equal(value.data.runtime.paused, true);
  assert.deepEqual(sceneCalls, ['getSceneInfo', 'getPerformanceSnapshot']);
});

function mockEditorRequests(t, handler) {
  const previousEditor = global.Editor;
  global.Editor = {
    Message: {
      request: handler,
    },
  };
  t.after(() => {
    if (previousEditor === undefined) {
      delete global.Editor;
    } else {
      global.Editor = previousEditor;
    }
  });
}

test('core profile exposes the documented focused tool set', () => {
  const tools = createRegistry('core').listTools();
  assert.equal(tools.length, 42);
  assert.equal(tools.some((tool) => tool.name === 'execute_javascript'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_editor_state'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_tool_catalog'), true);
  assert.equal(tools.some((tool) => tool.name === 'validate_scene'), true);
  assert.equal(tools.some((tool) => tool.name === 'inspect_asset_dependencies'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_build_status'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_build_config'), true);
  assert.equal(tools.some((tool) => tool.name === 'build_project'), true);
  assert.equal(tools.some((tool) => tool.name === 'save_build_config'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_preview_mode'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_performance_snapshot'), true);
  assert.equal(tools.some((tool) => tool.name === 'create_scene'), true);
  assert.equal(tools.some((tool) => tool.name === 'list_project_instructions'), true);
  assert.equal(tools.some((tool) => tool.name === 'set_selection'), true);
  assert.equal(tools.some((tool) => tool.name === 'write_file'), false);
});

test('full profile exposes all built-in tools', () => {
  const tools = createRegistry('full').listTools();
  assert.equal(tools.length, 109);
  assert.equal(tools.some((tool) => tool.name === 'write_file'), true);
  assert.equal(tools.some((tool) => tool.name === 'edit_prefab_json'), true);
  assert.equal(tools.some((tool) => tool.name === 'create_prefab_from_node'), true);
  assert.equal(tools.some((tool) => tool.name === 'create_project_skill'), true);
  assert.equal(tools.some((tool) => tool.name === 'create_cocos_mcp_project_skill'), true);
  assert.equal(tools.some((tool) => tool.name === 'bind_button_click_event'), true);
  assert.equal(tools.some((tool) => tool.name === 'open_build_panel'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_preview_mode'), true);
  assert.equal(tools.some((tool) => tool.name === 'set_preview_mode'), true);
  assert.equal(tools.some((tool) => tool.name === 'create_scene'), true);
  assert.equal(tools.some((tool) => tool.name === 'broadcast_editor_message'), true);
  assert.equal(tools.some((tool) => tool.name === 'get_editor_state'), true);
  assert.equal(tools.some((tool) => tool.name === 'set_selection'), true);
});

test('all tool input arrays declare item types for Gemini, including nested schemas', () => {
  const missing = [];
  function inspect(schema, path) {
    if (!schema || typeof schema !== 'object') return;
    if (schema.type === 'array' && !schema.items?.type) missing.push(path);
    for (const [key, child] of Object.entries(schema)) inspect(child, `${path}.${key}`);
  }

  const tools = createRegistry('full').listTools();
  for (const tool of tools) inspect(tool.inputSchema, tool.name);
  assert.deepEqual(missing, []);

  for (const name of ['simulate_mouse_click', 'simulate_mouse_drag', 'simulate_key_press', 'simulate_key_combo', 'simulate_preview_input']) {
    const schema = tools.find((tool) => tool.name === name).inputSchema;
    assert.equal(schema.properties.modifiers.type, 'array');
    assert.equal(schema.properties.modifiers.items.type, 'string');
    assert.equal((schema.required || []).includes('modifiers'), name === 'simulate_key_combo');
  }
});

test('component methods preserve literal strings, mixed JSON values and legacy argument arrays', async () => {
  const calls = [];
  const registry = createRegistry('custom', undefined, { enabledTools: ['invoke_component_method'] }, {
    sceneBridge: { call: async (method, payload) => calls.push({ method, payload }) },
  });
  const schema = registry.listTools().find((tool) => tool.name === 'invoke_component_method').inputSchema;
  assert.equal(schema.properties.args.type, 'array');
  assert.equal(schema.properties.args.items.type, 'string');
  assert.equal(schema.properties.argsJson.type, 'string');

  const target = { path: 'Canvas/Player', componentName: 'Player', methodName: 'updateState' };
  const mixed = [42, false, null, 'true', { level: 2 }, ['nested', 0]];
  for (const [input, expected] of [
    [{}, {}],
    [{ args: ['0', 'false', '{}'] }, { args: ['0', 'false', '{}'] }],
    [{ args: mixed }, { args: mixed }],
    [{ argsJson: JSON.stringify(mixed) }, { args: mixed }],
    [{ argsJson: '[]' }, { args: [] }],
  ]) {
    await registry.callTool('invoke_component_method', { ...target, ...input });
    assert.deepEqual(calls.shift(), { method: 'invokeComponentMethod', payload: { ...target, ...expected } });
  }
});

test('invalid or ambiguous component arguments fail before invoking the method', async () => {
  const registry = createRegistry('full', undefined, {}, {
    sceneBridge: { call: async () => assert.fail('Invalid arguments reached the scene') },
  });
  for (const input of [{ argsJson: '[' }, { argsJson: '{}' }, { argsJson: ['[]'] }, { args: '[]' }, { args: [], argsJson: '[1]' }]) {
    await assert.rejects(registry.callTool('invoke_component_method', { methodName: 'run', ...input }), /args/);
  }
});

test('recommended project skill tool records managed template metadata', async (t) => {
  const projectPath = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-cocos-managed-skill-'));
  t.after(() => fs.rmSync(projectPath, { recursive: true, force: true }));
  const registry = createRegistry('full', projectPath);

  const result = await registry.callToolDetailed('create_cocos_mcp_project_skill', {});

  assert.equal(result.value.data.path, '.agents/skills/funplay-cocos-mcp-workflow/SKILL.md');
  assert.equal(
    result.value.data.manifest,
    '.agents/skills/funplay-cocos-mcp-workflow/.funplay-cocos-mcp.json'
  );
  assert.equal(fs.existsSync(path.join(projectPath, result.value.data.manifest)), true);
});

for (const [clientId, directory] of [['opencode', '.opencode'], ['codebuddy', '.codebuddy'], ['deepseek_harness', '.dsh']]) {
  test(`Skills tool schemas and execution support ${clientId} project directories`, async (t) => {
    const projectPath = fs.mkdtempSync(path.join(os.tmpdir(), `funplay-${clientId}-tools-`));
    t.after(() => fs.rmSync(projectPath, { recursive: true, force: true }));
    const registry = createRegistry('full', projectPath);
    for (const name of ['list_project_instructions', 'create_project_skill', 'create_cocos_mcp_project_skill']) {
      const tool = registry.listTools().find((entry) => entry.name === name);
      assert.deepEqual(tool.inputSchema.properties.clientId.enum, SKILL_PLATFORMS.map((platform) => platform.id));
    }
    const result = await registry.callToolDetailed('create_cocos_mcp_project_skill', { clientId });
    assert.equal(result.value.data.path, `${directory}/skills/funplay-cocos-mcp-workflow/SKILL.md`);
    assert.equal(fs.existsSync(path.join(projectPath, result.value.data.path)), true);
    assert.equal(fs.existsSync(path.join(projectPath, '.agents')), false);
    const custom = await registry.callToolDetailed('create_project_skill', { clientId, skillName: 'project-review' });
    assert.equal(custom.value.data.path, `${directory}/skills/project-review/SKILL.md`);
    const listed = await registry.callToolDetailed('list_project_instructions', { clientId });
    assert.equal(listed.value.ok, true);
    assert.ok(JSON.stringify(listed.value.data).includes(result.value.data.path));
  });
}

test('create_scene serializes and persists a scene without an interactive save dialog', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-cocos-scene-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'assets'), { recursive: true });

  const calls = [];
  const registry = createRegistry('full', tmp, {}, {
    sceneBridge: {
      call: async (method, payload) => {
        calls.push({ method, payload });
        return {
          mode: payload.mode,
          source: null,
          scene: { name: payload.sceneName, childCount: 0 },
          content: JSON.stringify([
            { __type__: 'cc.SceneAsset', _name: payload.sceneName, scene: { __id__: 1 } },
            { __type__: 'cc.Scene', _name: payload.sceneName, _children: [] },
          ]),
        };
      },
    },
  });

  const result = await registry.callToolDetailed('create_scene', {
    target: 'Scenes/GeneratedLevel',
    openAfterCreate: false,
  });

  assert.deepEqual(calls[0], {
    method: 'serializeScene',
    payload: { mode: 'empty', sceneName: 'GeneratedLevel' },
  });
  assert.equal(result.value.data.created, true);
  assert.equal(result.value.data.path, 'assets/Scenes/GeneratedLevel.scene');
  assert.equal(result.value.data.opened, null);
  assert.equal(fs.existsSync(path.join(tmp, 'assets', 'Scenes', 'GeneratedLevel.scene')), true);
});

test('tool definitions include MCP outputSchema and annotations', () => {
  const tool = createRegistry('core').listTools().find((item) => item.name === 'get_project_info');
  assert.equal(tool.outputSchema.type, 'object');
  assert.equal(tool.outputSchema.properties.ok.type, 'boolean');
  assert.equal(tool.annotations.readOnlyHint, true);
});

test('custom profile can expose a category and disable a specific tool', () => {
  const tools = createRegistry('custom', path.resolve('/tmp/funplay-cocos-test-project'), {
    enabledToolCategories: ['files'],
    disabledTools: ['write_file'],
  }).listTools();

  assert.equal(tools.some((tool) => tool.name === 'read_file'), true);
  assert.equal(tools.some((tool) => tool.name === 'write_file'), false);
  assert.equal(tools.some((tool) => tool.name === 'execute_javascript'), true);
});

test('tool catalog reports disabled tools under the current exposure settings', () => {
  const catalog = createRegistry('core', path.resolve('/tmp/funplay-cocos-test-project'), {
    disabledTools: ['execute_javascript'],
  }).listToolCatalog();
  const executeTool = catalog.find((tool) => tool.name === 'execute_javascript');
  assert.equal(executeTool.enabled, false);
  assert.equal(executeTool.category, 'execution');
});

test('file tools reject writes outside the project root', async () => {
  const registry = createRegistry('full');
  await assert.rejects(
    () => registry.callTool('write_file', { path: '../outside.txt', content: 'x' }),
    /outside the Cocos project/
  );
});

test('callToolDetailed preserves structured values and text output', async () => {
  const registry = createRegistry('core');
  const result = await registry.callToolDetailed('get_project_info', {});
  assert.equal(result.value.ok, true);
  assert.equal(result.value.tool, 'get_project_info');
  assert.equal(result.value.data.projectPath, path.resolve('/tmp/funplay-cocos-test-project'));
  assert.match(result.value.callId, /^fp_/);
  assert.match(result.text, /projectPath/);
});

test('tool calls retain diagnostic summaries with detached activity previews', async () => {
  const { InteractionLog } = require('../lib/interaction-log');
  const log = new InteractionLog();
  const registry = createRegistry('core', path.resolve('/tmp/funplay-cocos-test-project'), {}, { interactionLog: log });
  const result = await registry.callToolDetailed('get_project_info', {});
  assert.equal(log.list()[0].toolName, 'get_project_info');
  assert.equal(log.list()[0].status, 'success');
  assert.equal(typeof log.list()[0].summary, 'string');
  assert.equal(log.list()[0].preview.projectPath, result.value.data.projectPath);
  assert.notEqual(log.list()[0].preview, result.value.data);
});

test('create_prefab_from_node serializes through scene bridge and writes asset file', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-cocos-prefab-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'assets'), { recursive: true });

  const calls = [];
  const registry = createRegistry('full', tmp, {}, {
    sceneBridge: {
      call: async (method, payload) => {
        calls.push({ method, payload });
        return {
          source: { name: 'SourceNode', path: 'Canvas/SourceNode', uuid: 'source-uuid' },
          root: { name: payload.rootName || 'SourceNode' },
          content: JSON.stringify([
            { __type__: 'cc.Prefab', data: { __id__: 1 } },
            {
              __type__: 'cc.Node',
              _name: 'SourceNode',
              _layer: 33554432,
              _components: [{ __id__: 2 }],
              _prefab: { __id__: 4 },
            },
            { __type__: 'cc.UITransform', node: { __id__: 1 }, __prefab: { __id__: 3 } },
            { __type__: 'cc.CompPrefabInfo', fileId: 'component-file-id' },
            {
              __type__: 'cc.PrefabInfo',
              root: { __id__: 1 },
              asset: { __id__: 0 },
              fileId: 'node-file-id',
            },
          ]),
        };
      },
    },
  });

  const result = await registry.callToolDetailed('create_prefab_from_node', {
    name: 'SourceNode',
    rootName: 'LoginPanel',
    target: 'Prefabs/LoginPanel',
  });

  assert.equal(calls[0].method, 'serializePrefabFromNode');
  assert.deepEqual(calls[0].payload, {
    path: undefined,
    uuid: undefined,
    name: 'SourceNode',
    rootName: 'LoginPanel',
    prefabName: undefined,
  });
  assert.equal(result.value.data.created, true);
  assert.equal(result.value.data.path, 'assets/Prefabs/LoginPanel.prefab');
  assert.deepEqual(result.value.data.prefabMetadata, {
    valid: true,
    prefabIndex: 0,
    rootIndex: 1,
    nodeCount: 1,
    componentCount: 1,
    fileIdCount: 2,
  });
  assert.equal(fs.existsSync(path.join(tmp, 'assets', 'Prefabs', 'LoginPanel.prefab')), true);
});

test('create_prefab_from_node rejects non-UI_2D node layers before writing', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-cocos-prefab-layer-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'assets'), { recursive: true });

  const registry = createRegistry('full', tmp, {}, {
    sceneBridge: {
      call: async () => ({
        source: { name: 'SourceNode', path: 'SourceNode', uuid: 'source-uuid' },
        root: { name: 'SourceNode' },
        content: JSON.stringify([
          { __type__: 'cc.Prefab', data: { __id__: 1 } },
          {
            __type__: 'cc.Node',
            _name: 'SourceNode',
            _layer: 1,
            _components: [],
            _prefab: { __id__: 2 },
          },
          {
            __type__: 'cc.PrefabInfo',
            root: { __id__: 1 },
            asset: { __id__: 0 },
            fileId: 'node-file-id',
          },
        ]),
      }),
    },
  });

  await assert.rejects(
    () => registry.callToolDetailed('create_prefab_from_node', {
      name: 'SourceNode',
      target: 'Prefabs/WrongLayer',
    }),
    /cc\.Node at index 1\._layer is 1, expected 33554432/
  );
  assert.equal(fs.existsSync(path.join(tmp, 'assets', 'Prefabs', 'WrongLayer.prefab')), false);
});

test('create_prefab_from_node rejects serialized output without PrefabInfo', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-cocos-invalid-prefab-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'assets'), { recursive: true });

  const registry = createRegistry('full', tmp, {}, {
    sceneBridge: {
      call: async () => ({
        source: { name: 'SourceNode', path: 'Canvas/SourceNode', uuid: 'source-uuid' },
        root: { name: 'SourceNode' },
        content: '[{"__type__":"cc.Prefab","data":{"__id__":1}},{"__type__":"cc.Node","_name":"SourceNode","_layer":33554432,"_components":[],"_prefab":null}]',
      }),
    },
  });

  await assert.rejects(
    () => registry.callToolDetailed('create_prefab_from_node', {
      name: 'SourceNode',
      target: 'Prefabs/Invalid',
    }),
    /cc.Node at index 1\._prefab is not an object reference/
  );
  assert.equal(fs.existsSync(path.join(tmp, 'assets', 'Prefabs', 'Invalid.prefab')), false);
});

test('create_prefab_instance creates a cc.Prefab node and verifies its linkage', async (t) => {
  const editorRequests = [];
  mockEditorRequests(t, async (channel, method, payload) => {
    editorRequests.push({ channel, method, payload });
    if (channel === 'asset-db' && method === 'query-asset-info') {
      return { uuid: 'prefab-uuid' };
    }
    if (channel === 'scene' && method === 'create-node') {
      return 'created-node-uuid';
    }
    throw new Error(`Unexpected editor request: ${channel}:${method}`);
  });

  const sceneCalls = [];
  const registry = createRegistry('full', path.resolve('/tmp/funplay-cocos-test-project'), {}, {
    sceneBridge: {
      call: async (method, payload) => {
        sceneCalls.push({ method, payload });
        if (method === 'inspectNode') {
          return { uuid: 'parent-node-uuid' };
        }
        if (method === 'getPrefabInstanceInfo') {
          return {
            node: { name: 'LinkedPanel', path: 'Canvas/LinkedPanel', uuid: 'created-node-uuid' },
            prefab: {
              linked: true,
              fileId: 'linked-file-id',
              asset: { name: 'Panel', uuid: 'prefab-uuid' },
              instance: { root: 'created-node-uuid' },
            },
          };
        }
        throw new Error(`Unexpected scene call: ${method}`);
      },
    },
  });

  const result = await registry.callToolDetailed('create_prefab_instance', {
    prefabUuid: 'db://assets/Prefabs/Panel.prefab',
    parentPath: 'Canvas',
    name: 'LinkedPanel',
  });

  assert.deepEqual(editorRequests[1], {
    channel: 'scene',
    method: 'create-node',
    payload: {
      assetUuid: 'prefab-uuid',
      type: 'cc.Prefab',
      unlinkPrefab: false,
      parent: 'parent-node-uuid',
      name: 'LinkedPanel',
    },
  });
  assert.deepEqual(sceneCalls, [
    { method: 'inspectNode', payload: { path: 'Canvas' } },
    { method: 'getPrefabInstanceInfo', payload: { uuid: 'created-node-uuid' } },
  ]);
  assert.equal(result.value.data.linkedPrefab, true);
  assert.equal(result.value.data.verified, true);
  assert.equal(result.value.data.creationMethod, 'scene:create-node');
  assert.deepEqual(result.value.data.verification, {
    nodeUuidMatches: true,
    linked: true,
    assetUuidMatches: true,
    fileIdPresent: true,
    instancePresent: true,
  });
});

test('create_prefab_instance removes an unverified node and does not fall back', async (t) => {
  mockEditorRequests(t, async (channel, method) => {
    if (channel === 'asset-db' && method === 'query-asset-info') {
      return { uuid: 'expected-prefab-uuid' };
    }
    if (channel === 'scene' && method === 'create-node') {
      return 'unlinked-node-uuid';
    }
    throw new Error(`Unexpected editor request: ${channel}:${method}`);
  });

  const sceneCalls = [];
  const registry = createRegistry('full', path.resolve('/tmp/funplay-cocos-test-project'), {}, {
    sceneBridge: {
      call: async (method, payload) => {
        sceneCalls.push({ method, payload });
        if (method === 'getPrefabInstanceInfo') {
          return {
            node: { uuid: 'unlinked-node-uuid' },
            prefab: {
              linked: false,
              fileId: '',
              asset: { uuid: 'wrong-prefab-uuid' },
              instance: null,
            },
          };
        }
        if (method === 'deleteNode') {
          return { deleted: true, uuid: payload.uuid };
        }
        throw new Error(`Unexpected scene call: ${method}`);
      },
    },
  });

  await assert.rejects(
    () => registry.callToolDetailed('create_prefab_instance', { prefabUuid: 'expected-prefab-uuid' }),
    /failed linked Prefab verification \(linked, assetUuidMatches, fileIdPresent, instancePresent\).*created node was removed/
  );
  assert.deepEqual(sceneCalls, [
    { method: 'getPrefabInstanceInfo', payload: { uuid: 'unlinked-node-uuid' } },
    { method: 'deleteNode', payload: { uuid: 'unlinked-node-uuid' } },
  ]);
});

test('create_prefab_instance verifies the scene fallback when create-node is unavailable', async (t) => {
  mockEditorRequests(t, async (channel, method) => {
    if (channel === 'asset-db' && method === 'query-asset-info') {
      return { uuid: 'prefab-uuid' };
    }
    if (channel === 'scene' && method === 'create-node') {
      throw new Error('create-node unavailable');
    }
    throw new Error(`Unexpected editor request: ${channel}:${method}`);
  });

  const sceneCalls = [];
  const registry = createRegistry('full', path.resolve('/tmp/funplay-cocos-test-project'), {}, {
    sceneBridge: {
      call: async (method, payload) => {
        sceneCalls.push({ method, payload });
        if (method === 'instantiatePrefab') {
          return {
            instantiated: true,
            prefabUuid: payload.prefabUuid,
            node: { name: 'Panel', path: 'Panel', uuid: 'fallback-node-uuid' },
          };
        }
        if (method === 'getPrefabInstanceInfo') {
          return {
            node: { name: 'Panel', path: 'Panel', uuid: 'fallback-node-uuid' },
            prefab: {
              linked: true,
              fileId: 'fallback-file-id',
              asset: { name: 'Panel', uuid: 'prefab-uuid' },
              instance: {},
            },
          };
        }
        throw new Error(`Unexpected scene call: ${method}`);
      },
    },
  });

  const result = await registry.callToolDetailed('create_prefab_instance', { prefabUuid: 'prefab-uuid' });

  assert.equal(result.value.data.linkedPrefab, true);
  assert.equal(result.value.data.verified, true);
  assert.equal(result.value.data.creationMethod, 'scene:instantiatePrefab');
  assert.deepEqual(sceneCalls.map((call) => call.method), [
    'instantiatePrefab',
    'getPrefabInstanceInfo',
  ]);
});

test('callToolDetailed preserves screenshot image text while keeping structured envelope small', async () => {
  const dataUri = 'data:image/png;base64,AAAA';
  const registry = createRegistry('core', path.resolve('/tmp/funplay-cocos-test-project'), {}, {
    editorExecutor: async () => dataUri,
  });

  const result = await registry.callToolDetailed('execute_javascript', { context: 'editor', code: 'return image;' });
  assert.equal(result.text, dataUri);
  assert.equal(result.value.data.image, true);
  assert.equal(result.value.data.mimeType, 'image/png');
});

test('execute_javascript safety checks block risky editor snippets by default', async () => {
  const registry = createRegistry('core');

  await assert.rejects(
    () => registry.callToolDetailed('execute_javascript', {
      context: 'editor',
      code: "fs.rmSync(path.join(context.projectPath, 'assets'), { recursive: true });",
    }),
    /JavaScript safety checks blocked/
  );
});

test('execute_javascript safety checks can be explicitly disabled per call', async () => {
  let called = false;
  const registry = createRegistry('core', path.resolve('/tmp/funplay-cocos-test-project'), {}, {
    editorExecutor: async () => {
      called = true;
      return { ok: true };
    },
  });

  const result = await registry.callToolDetailed('execute_javascript', {
    context: 'editor',
    code: "fs.rmSync(path.join(context.projectPath, 'assets'), { recursive: true });",
    safety_checks: false,
  });

  assert.equal(called, true);
  assert.equal(result.value.ok, true);
});
