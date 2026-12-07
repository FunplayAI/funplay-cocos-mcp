'use strict';

const fs = require('fs');
const path = require('path');
const { isDeepStrictEqual } = require('util');
const { readTail } = require('../logs');
const { resolveProjectFilePath } = require('../path-safety');

const ACTIVE_STATES = new Set(['waiting', 'processing']);
const LEGACY_STATUS_METHODS = ['query-build-status', 'get-build-status', 'query-build-tasks'];

function isObject(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function nativeTaskList(result) {
  if (Array.isArray(result?.list)) return result.list;
  // Creator 3.8.0 returns the task map without a separate ordered list.
  if (isObject(result?.queue)) return Object.values(result.queue).reverse();
  return null;
}

function mergeOptions(base, overrides) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) continue;
    merged[key] = isObject(value) ? mergeOptions(isObject(merged[key]) ? merged[key] : {}, value) : value;
  }
  return merged;
}

function resolveBuilderPath(projectPath, value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('A non-empty project path is required.');
  return resolveProjectFilePath(projectPath, value.replace(/^project:\/\//, '') || '.');
}

function projectUri(projectPath, target) {
  return `project://${path.relative(projectPath, target).split(path.sep).join('/')}`;
}

function outputPathFor(projectPath, options) {
  const name = options.outputName;
  if (typeof name !== 'string' || !name.trim() || name !== name.trim() || name.endsWith('.') || /[/\\:\0]/.test(name)) {
    throw new Error('Builder outputName must be a single folder name. Set buildPath to choose its parent directory.');
  }
  return resolveProjectFilePath(projectPath, path.join(resolveBuilderPath(projectPath, options.buildPath || 'project://build'), name));
}

function displayPath(projectPath, value) {
  if (!value) return undefined;
  try {
    return resolveBuilderPath(projectPath, value);
  } catch {
    // Older tasks may already point outside this project. Report their configured path.
    return value;
  }
}

function summarizeTask(projectPath, task, includeFailureLog = false) {
  const options = task.options || {};
  let outputPath;
  try {
    outputPath = options.outputName && outputPathFor(projectPath, options);
  } catch {
    outputPath = options.outputName && `${options.buildPath || 'project://build'}/${options.outputName}`;
  }
  const logPath = displayPath(projectPath, options.logDest);
  const result = {
    taskId: task.id, taskName: options.taskName, platform: options.platform,
    state: task.state, stage: task.stage, progress: task.progress, time: task.time,
    dirty: Boolean(task.dirty), outputPath, logPath,
    message: task.message, detailMessage: task.detailMessage,
  };
  if (includeFailureLog && task.state === 'failure' && options.logDest) {
    try {
      const file = resolveBuilderPath(projectPath, options.logDest);
      if (fs.statSync(file).isFile()) result.logTail = readTail(file, 30).slice(-5000);
    } catch {
      // The Creator task can still provide a failure message when the log is unavailable.
    }
  }
  return result;
}

async function readConfig(projectPath, file) {
  if (file === undefined) return {};
  const target = resolveBuilderPath(projectPath, file);
  const stat = await fs.promises.stat(target);
  if (!stat.isFile()) throw new Error('configPath must point to a Creator build configuration JSON file.');
  const source = await fs.promises.readFile(target, 'utf8');
  let config;
  try {
    config = JSON.parse(source.replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`Invalid Builder configuration JSON at ${file}: ${error.message}`);
  }
  if (!isObject(config)) throw new Error('Builder configuration JSON must contain an object.');
  return config;
}

function createCocosBuilderTools({ createSchema, getRuntimeContext, requestEditorMessage, tryEditorRequestsStatus }) {
  const request = (method, ...args) => requestEditorMessage('builder', method, ...args);
  let lastTaskId = 0;
  let mutation = Promise.resolve();

  function runMutation(operation) {
    const result = mutation.then(operation);
    mutation = result.catch(() => {});
    return result;
  }

  async function readTasks() {
    const tasks = nativeTaskList(await request('query-tasks-info'));
    if (!tasks) throw new Error('Creator Builder did not return its native task list.');
    return tasks.filter((task) => task?.id && task.options && (!task.type || task.type === 'build'));
  }

  async function readTask(id) {
    const task = await request('query-task', id);
    if (task?.id !== id || !task.options || (task.type && task.type !== 'build')) {
      throw new Error(`Builder task '${id}' was not found in the current project. Call get_build_status to list task IDs.`);
    }
    return task;
  }

  async function prepareOptions(projectPath, args, tasks, task) {
    const config = await readConfig(projectPath, args.configPath);
    const overrides = args.options === undefined ? {} : args.options;
    if (!isObject(overrides)) throw new Error('options must be a Creator build options object.');
    const platform = args.platform ?? overrides.platform ?? config.platform;
    if (!task && args.configPath === undefined) {
      task = tasks.find((item) => !platform || item.options.platform === platform);
    }
    const options = mergeOptions(mergeOptions(task?.options, config), overrides);
    options.platform = platform ?? options.platform ?? await global.Editor?.Profile?.getConfig?.('builder', 'common.platform') ?? 'web-desktop';
    if (task && options.platform !== task.options.platform) {
      throw new Error(`Builder task '${task.id}' uses '${task.options.platform}'. Select a task for '${options.platform}' or start a separate build for that platform.`);
    }
    const platforms = await request('query-platform-config');
    if (typeof options.platform !== 'string' ||
        (platforms?.config && !Object.prototype.hasOwnProperty.call(platforms.config, options.platform))) {
      throw new Error(`Creator Builder does not support the requested platform '${options.platform}'. Available platforms: ${(platforms?.order || []).join(', ')}.`);
    }
    delete options.taskId;
    delete options.logDest;
    if (options.buildPath !== undefined) {
      options.buildPath = projectUri(projectPath, resolveBuilderPath(projectPath, options.buildPath));
    }
    // Native Builder may normalize its argument in place. Isolate queried tasks and caller data.
    const completed = await request('check-and-complete-options', JSON.parse(JSON.stringify(options)));
    if (!isObject(completed) || completed.platform !== options.platform) {
      throw new Error(`Creator Builder could not validate the build options for '${options.platform}'. Check the platform settings and Creator logs.`);
    }
    outputPathFor(projectPath, completed);
    return { task, options: completed };
  }

  async function getStatus(projectPath, taskId) {
    const methods = taskId ? ['query-task'] : ['query-tasks-info', ...LEGACY_STATUS_METHODS];
    const status = await tryEditorRequestsStatus(methods.map((method) => ({
      channel: 'builder', method, args: taskId ? [taskId] : [],
    })));
    if (!status.ok) return status;
    if (status.method === 'query-task') {
      const task = status.result;
      if (!task?.id) return { ...status, available: true, found: false, result: null, summary: `Builder task '${taskId}' was not found.` };
      const result = summarizeTask(projectPath, task, true);
      return { ...status, available: true, found: true, result, summary: `Builder task '${taskId}': ${result.state}.` };
    }
    const tasks = status.method === 'query-tasks-info' ? nativeTaskList(status.result) : null;
    if (tasks) {
      const list = tasks.map((task) => summarizeTask(projectPath, task));
      const activeTaskIds = list.filter((task) => ACTIVE_STATES.has(task.state)).map((task) => task.taskId);
      return { ...status, available: true, result: { list, activeTaskIds, busy: activeTaskIds.length > 0 }, summary: `${list.length} Builder task(s), ${activeTaskIds.length} active.` };
    }
    return status;
  }

  async function build(projectPath, args) {
    const tasks = await readTasks();
    const baseTask = args.taskId ? await readTask(args.taskId) : undefined;
    const { task, options } = await prepareOptions(projectPath, args, tasks, baseTask);
    if (!Array.isArray(options.scenes) || !options.scenes.length) {
      throw new Error('Creator Builder needs at least one saved scene in the build configuration.');
    }
    const originalName = options.outputName;
    const explicitName = args.options?.outputName !== undefined || args.configPath !== undefined;
    const activePaths = tasks.filter((item) => ACTIVE_STATES.has(item.state) && item.options.outputName)
      .map((item) => summarizeTask(projectPath, item).outputPath);
    let outputPath = outputPathFor(projectPath, options);
    const isActive = () => activePaths.some((target) => target && path.relative(target, outputPath) === '');
    if (explicitName || args.overwriteOutput === true) {
      if (isActive()) throw new Error(`Another Creator build is already using '${outputPath}'.`);
      if (fs.existsSync(outputPath) && args.overwriteOutput !== true) {
        throw new Error(`Build output '${outputPath}' already exists. Choose a different outputName or set overwriteOutput to true.`);
      }
    } else {
      // Use Creator's numbered suffix convention for an additional build of a saved configuration.
      for (let suffix = 1; fs.existsSync(outputPath) || isActive(); suffix += 1) {
        options.outputName = `${originalName}-${String(suffix).padStart(3, '0')}`;
        outputPath = outputPathFor(projectPath, options);
      }
      if (options.taskName === originalName) options.taskName = options.outputName;
    }

    lastTaskId = Math.max(Date.now(), lastTaskId + 1);
    while (tasks.some((item) => String(item.id) === String(lastTaskId))) lastTaskId += 1;
    const taskId = String(lastTaskId);
    options.taskId = taskId;
    options.logDest = `project://temp/builder/log/mcp-${taskId}.log`;
    const logPath = resolveBuilderPath(projectPath, options.logDest);
    if (fs.existsSync(logPath)) throw new Error(`A build log already exists for task '${taskId}'. Retry with a new task ID.`);

    let code;
    try {
      // Creator enqueues the task and emits the same UI notifications as its Build button.
      code = await request('add-task', options, false);
    } catch (error) {
      throw new Error(`Creator's response to build task '${taskId}' was interrupted: ${error.message}. Check get_build_status with this task ID before retrying.`);
    }
    if (code === 0 || code === 37) throw new Error('Creator Builder is busy. Check get_build_status before submitting another build.');
    if (code === 2 || code === 32) throw new Error('Creator Builder rejected the build parameters. Check the configuration and Creator logs.');
    const accepted = await readTask(taskId);
    return {
      ...summarizeTask(projectPath, accepted),
      sourceTaskId: task?.id,
      summary: `Creator Builder accepted '${taskId}'. Use get_build_status to follow it.`,
    };
  }

  async function save(projectPath, args) {
    const task = await readTask(args.taskId);
    if (ACTIVE_STATES.has(task.state)) throw new Error(`Builder task '${task.id}' is active. Wait for it to finish before changing its configuration.`);
    const { options } = await prepareOptions(projectPath, args, [], task);
    options.taskId = task.id;
    if (task.options.logDest) options.logDest = task.options.logDest;
    if (isDeepStrictEqual(options, task.options)) {
      return { saved: true, changed: false, ...summarizeTask(projectPath, task), summary: `Builder task '${task.id}' already has these options.` };
    }
    const current = await readTask(task.id);
    if (ACTIVE_STATES.has(current.state) || !isDeepStrictEqual(current.options, task.options)) {
      throw new Error(`Builder task '${task.id}' changed while its options were checked. Read the task again before saving.`);
    }
    // Keep the task's last build status and mark that its current configuration differs.
    await request('update-task', { ...current, options, dirty: true });
    try {
      await request('save-task');
    } catch (error) {
      if (error.message !== 'Message does not exist: builder - save-task') throw error;
      // Creator 3.8.0 has the native save routine but does not register its message.
      const { app } = require('electron');
      const taskModule = path.join(app.getAppPath(), 'builtin', 'builder', 'dist', 'browser', 'tasks');
      const manager = (require.cache[`${taskModule}.ccc`] || require.cache[`${taskModule}.js`])?.exports.manager;
      if (typeof manager?.save !== 'function') throw error;
      await manager.save();
    }
    const saved = await readTask(task.id);
    if (!saved.dirty) throw new Error(`Creator Builder did not confirm saving the configuration for task '${task.id}'.`);
    return { saved: true, changed: true, ...summarizeTask(projectPath, saved), summary: `Saved Builder task '${task.id}'.` };
  }

  const taskId = { type: 'string', description: 'Existing task ID from get_build_status.' };
  const configPath = { type: 'string', description: 'Project-relative path to a Creator build configuration JSON file.' };
  const options = {
    type: 'object',
    description: 'Creator build option overrides such as buildPath, outputName, debug, scenes, startScene, or nested platform options under packages.',
  };
  const configFields = {
    taskId, configPath,
    platform: { type: 'string', description: 'Creator platform ID, for example web-desktop or web-mobile. It defaults to the stored task, supplied configuration, or Creator selection.' },
    options,
  };

  return [
    {
      name: 'get_build_status',
      profile: 'core',
      description: '[specialist] List native Creator Builder tasks, or inspect one task by ID for status, progress, output path, and failure logs.',
      inputSchema: createSchema({ taskId }, []),
      handler: async (args) => getStatus(getRuntimeContext().projectPath, args.taskId),
    },
    {
      name: 'get_build_config',
      profile: 'core',
      description: '[specialist] Read and validate a Creator build configuration from a Builder task, a JSON file, or project defaults.',
      inputSchema: createSchema(configFields, []),
      handler: async (args) => {
        const { projectPath } = getRuntimeContext();
        const task = args.taskId ? await readTask(args.taskId) : undefined;
        const tasks = task || args.configPath !== undefined ? [] : await readTasks();
        const prepared = await prepareOptions(projectPath, args, tasks, task);
        return {
          taskId: prepared.task?.id, configPath: args.configPath, options: prepared.options,
          outputPath: outputPathFor(projectPath, prepared.options),
          summary: `Resolved Creator build options for '${prepared.options.platform}'.`,
        };
      },
    },
    {
      name: 'build_project',
      profile: 'core',
      annotations: { destructiveHint: true },
      description: '[specialist] Start an asynchronous Creator build using native Builder, with saved task options, a JSON configuration, or explicit overrides. Poll get_build_status with the returned taskId.',
      inputSchema: createSchema({
        ...configFields,
        overwriteOutput: { type: 'boolean', description: 'Allow Creator to replace an existing output folder. Omit for a fresh folder or specify an unused outputName.' },
      }, []),
      handler: async (args) => runMutation(() => build(getRuntimeContext().projectPath, args)),
    },
    {
      name: 'save_build_config',
      profile: 'core',
      annotations: { destructiveHint: true },
      description: '[specialist] Save configuration changes to an existing native Builder task for editing or a later rebuild in the Builder panel.',
      inputSchema: createSchema({ taskId, configPath, options }, ['taskId']),
      handler: async (args) => runMutation(() => save(getRuntimeContext().projectPath, args)),
    },
  ];
}

module.exports = { createCocosBuilderTools };
