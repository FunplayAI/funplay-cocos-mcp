'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const clients = require('../lib/client-config');
const { withContextSchema } = require('../lib/project-context');

test('the editor saves Lite, estimates just the public definitions and routes legacy script helpers', async (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-lite-editor-'));
  const file = path.join(project, 'funplay-cocos-mcp.config.json');
  const previousEditor = global.Editor;
  const previousProfile = process.env.COCOS_MCP_PROFILE;
  t.after(() => {
    global.Editor = previousEditor;
    if (previousProfile !== undefined) process.env.COCOS_MCP_PROFILE = previousProfile;
    fs.rmSync(project, { recursive: true, force: true });
  });
  delete process.env.COCOS_MCP_PROFILE;
  global.Editor = { Project: { path: project }, Selection: { getSelected: () => [] } };
  fs.writeFileSync(file, JSON.stringify({ autostart: false, enableConsoleLogging: false, disabledToolCategories: ['input'] }));
  t.mock.method(clients, 'buildTargets', () => []);
  t.mock.method(clients, 'getTargetStatuses', () => []);
  const { methods } = require('../browser');
  const core = methods.getPanelState();
  const lite = await methods.saveConfig({ toolProfile: 'lite' });
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).toolProfile, 'lite');
  assert.deepEqual(lite.config.disabledToolCategories, ['input']);
  assert.deepEqual(lite.tools.map(tool => tool.name).sort(), ['call_tool', 'get_editor_state', 'search_tools']);
  assert.equal(lite.toolCatalog.length, core.toolCatalog.length);
  assert.ok(lite.estimatedToolTokens < core.estimatedToolTokens);
  const functions = lite.tools.map(withContextSchema).map(({ name, description, inputSchema }) => ({
    type: 'function', function: { name, description, parameters: inputSchema },
  }));
  assert.equal(lite.estimatedToolTokens, Math.round(JSON.stringify(functions).length / 5));

  const execute = async (code) => JSON.parse(await methods.callToolFromPanel('call_tool', {
    name: 'execute_editor_script', arguments: { code },
  })).data;
  const result = await execute(`
    const call = async (name, params) => JSON.parse(await helpers.callTool(name, params)).tool;
    return [
      helpers.listTools().length,
      await call('get_project_info'),
      await call('get_editor_state'),
      await call('search_tools', { query: 'get_project_info' }),
      await call('call_tool', { name: 'get_project_info' }),
    ];
  `);
  assert.deepEqual(result, [3, 'get_project_info', 'get_editor_state', 'search_tools', 'get_project_info']);
  const restricted = await methods.saveConfig({ disabledTools: ['get_project_info', 'get_editor_state'] });
  assert.equal(restricted.tools.length, 2);
  assert.ok(restricted.estimatedToolTokens < lite.estimatedToolTokens);
  await assert.rejects(execute("return helpers.callTool('get_project_info')"), /unavailable/i);
});
