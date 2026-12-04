'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createToolRegistry } = require('../lib/tool-registry');

const scene = { url: 'db://assets/Main.scene', uuid: 'scene-uuid' };

function builderFixture(t, initialTasks = []) {
  const projectPath = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-builder-test-'));
  const previousEditor = global.Editor;
  const tasks = new Map(initialTasks.map((task) => [task.id, task]));
  const calls = [];
  global.Editor = {
    Profile: { getConfig: async () => 'web-mobile' },
    Message: {
      request: async (channel, method, ...args) => {
        assert.equal(channel, 'builder');
        calls.push(method);
        switch (method) {
          case 'query-tasks-info': return { list: [...tasks.values()], free: true };
          case 'query-task': return tasks.get(args[0]);
          case 'query-platform-config': return { order: ['web-desktop', 'web-mobile'], config: { 'web-desktop': {}, 'web-mobile': {} } };
          case 'check-and-complete-options': return {
            buildPath: 'project://build', outputName: args[0].platform, scenes: [scene], ...args[0],
          };
          case 'add-task': {
            const [options, shouldWait] = args;
            assert.equal(shouldWait, false);
            tasks.set(options.taskId, { id: options.taskId, type: 'build', state: 'waiting', options });
            return 1;
          }
          case 'update-task': tasks.set(args[0].id, args[0]); return;
          case 'save-task': assert.equal(args.length, 0); return;
          default: throw new Error(`Unexpected Builder message '${method}'.`);
        }
      },
    },
  };
  t.after(() => {
    if (previousEditor === undefined) delete global.Editor;
    else global.Editor = previousEditor;
    fs.rmSync(projectPath, { recursive: true, force: true });
  });
  const registry = createToolRegistry({
    getRuntimeContext: () => ({ projectPath, config: { toolProfile: 'core' } }),
    interactionLog: { add() {} },
  });
  const call = async (name, args = {}) => (await registry.callToolDetailed(name, args)).value.data;
  return { call, calls, tasks, projectPath };
}

test('Builder status reads native tasks and the exact failing task log', async (t) => {
  const { call, calls, projectPath } = builderFixture(t, [
    { id: 'running', state: 'processing', options: { outputName: 'web-mobile' } },
    { id: 'failed', state: 'failure', options: { logDest: 'project://temp/builder/log/failed.log' } },
  ]);
  fs.mkdirSync(path.join(projectPath, 'temp/builder/log'), { recursive: true });
  fs.writeFileSync(path.join(projectPath, 'temp/builder/log/failed.log'), 'Compilation failed at Main.ts:17\n');
  const status = await call('get_build_status');
  assert.deepEqual(calls, ['query-tasks-info']);
  assert.deepEqual(status.result.activeTaskIds, ['running']);
  assert.equal(status.result.busy, true);
  assert.equal(status.result.list[0].outputPath, path.join(projectPath, 'build/web-mobile'));
  const failed = await call('get_build_status', { taskId: 'failed' });
  assert.equal(failed.result.state, 'failure');
  assert.equal(failed.result.logTail, 'Compilation failed at Main.ts:17');
  assert.equal((await call('get_build_status', { taskId: 'missing' })).found, false);
});

test('first-time Builder configuration uses the selected platform and supports project JSON', async (t) => {
  const { call, calls, projectPath, tasks } = builderFixture(t);
  assert.equal((await call('get_build_config')).options.platform, 'web-mobile');
  fs.writeFileSync(path.join(projectPath, 'web.json'), JSON.stringify({
    platform: 'web-desktop', buildPath: 'release/web', outputName: 'demo',
    packages: { 'web-desktop': { resolution: { designWidth: 1280, designHeight: 960 } } },
  }));
  const args = { configPath: 'web.json', options: { packages: { 'web-desktop': { resolution: { designWidth: 1600 } } } } };
  const started = await call('build_project', args);
  assert.equal(started.state, 'waiting');
  assert.equal(started.outputPath, path.join(projectPath, 'release/web/demo'));
  assert.equal(started.logPath, path.join(projectPath, `temp/builder/log/mcp-${started.taskId}.log`));
  assert.deepEqual(tasks.get(started.taskId).options.packages['web-desktop'].resolution, { designWidth: 1600, designHeight: 960 });
  await assert.rejects(call('build_project', args), /already using/);
  await assert.rejects(call('build_project', { options: { buildPath: '../another-project' } }), /outside the Cocos project/);
  assert.equal(calls.filter((method) => method === 'add-task').length, 1);
});

test('concurrent builds from a saved task get distinct output paths and preserve the original task', async (t) => {
  const original = {
    id: 'saved', type: 'build', state: 'success',
    options: { platform: 'web-desktop', buildPath: 'project://build', outputName: 'demo', debug: false },
  };
  const { call, tasks, projectPath } = builderFixture(t, [original]);
  fs.mkdirSync(path.join(projectPath, 'build/demo'), { recursive: true });
  const results = await Promise.all([1, 2].map(() => call('build_project', { taskId: 'saved', options: { debug: true } })));
  assert.deepEqual(results.map((task) => path.basename(task.outputPath)), ['demo-001', 'demo-002']);
  assert.ok(results.every((task) => task.taskId !== original.id && task.sourceTaskId === 'saved'));
  assert.equal(tasks.get('saved').options.debug, false);
  assert.equal(tasks.size, 3);
});

test('saving a Builder task updates its native options without enqueueing a rebuild', async (t) => {
  const task = {
    id: 'saved', type: 'build', state: 'success',
    options: { platform: 'web-desktop', outputName: 'demo', logDest: 'project://temp/builder/log/old.log' },
  };
  const { call, calls, tasks } = builderFixture(t, [task]);
  const result = await call('save_build_config', { taskId: 'saved', options: { debug: true } });
  assert.equal(result.saved, true);
  assert.equal(result.state, 'success');
  assert.equal(result.dirty, true);
  assert.equal(tasks.get('saved').options.debug, true);
  assert.equal(tasks.get('saved').options.logDest, task.options.logDest);
  assert.equal(tasks.get('saved').options.outputName, 'demo');
  assert.deepEqual(calls.slice(-3), ['update-task', 'save-task', 'query-task']);
  const repeat = await call('save_build_config', { taskId: 'saved', options: { debug: true } });
  assert.equal(repeat.changed, false);
  tasks.get('saved').state = 'processing';
  await assert.rejects(call('save_build_config', { taskId: 'saved', options: { debug: false } }), /is active/);
  assert.equal(calls.includes('add-task'), false);
});
