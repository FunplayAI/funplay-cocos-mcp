'use strict';

const { loadProjectPrompts, interpolatePrompt } = require('./project-prompts');

const BUILT_IN_ARGUMENTS = {
  fix_script_errors: ['touched_paths'],
  create_playable_prototype: ['idea'],
  scene_validation: ['focus'],
  auto_wire_scene: ['target', 'component_type'],
};

class PromptProvider {
  constructor(getRuntimeContext, options = {}) {
    this.getRuntimeContext = getRuntimeContext;
    this.onWarning = options.onWarning || (() => {});
    this.reportedWarnings = new Set();
  }

  projectPrompts() {
    const loaded = loadProjectPrompts(this.getRuntimeContext().projectPath, Object.keys(BUILT_IN_ARGUMENTS));
    const warnings = new Set(loaded.warnings);
    for (const warning of warnings) {
      if (!this.reportedWarnings.has(warning)) this.onWarning(`mcp-prompts: ${warning}`);
    }
    this.reportedWarnings = warnings;
    return loaded.prompts;
  }

  listPrompts() {
    const { projectName, config } = this.getRuntimeContext();
    const lead = config && config.toolProfile === 'lite'
      ? 'In Lite mode, use search_tools and call_tool for'
      : 'In core mode, default to execute_javascript first and only switch to specialist tools when they are clearly better for';
    return [
      this.createPrompt('fix_script_errors', `${lead} diagnostics, screenshots, or resource reads in '${projectName}'.`),
      this.createPrompt('create_playable_prototype', `${lead} screenshots, asset lookup, or scene opening in '${projectName}'.`),
      this.createPrompt('scene_validation', `${lead} screenshots, diagnostics, or structured resource reads in '${projectName}'.`),
      this.createPrompt('auto_wire_scene', `${lead} asset lookup, scene opening, diagnostics, or screenshots in '${projectName}'.`),
      ...this.projectPrompts().map(({ name, description, arguments: args }) => ({ name, description, arguments: args })),
    ];
  }

  getPrompt(name, args = {}) {
    const invalid = (message) => { const error = new Error(message); error.code = -32602; throw error; };
    const builtin = Object.prototype.hasOwnProperty.call(BUILT_IN_ARGUMENTS, name);
    const projectPrompt = builtin ? null : this.projectPrompts().find((prompt) => prompt.name === name);
    if (!builtin && !projectPrompt) invalid(`Prompt not found: ${name}`);
    const declarations = builtin ? this.createPrompt(name, '').arguments : projectPrompt.arguments;
    if (!args || typeof args !== 'object' || Array.isArray(args)) invalid('Prompt arguments must be an object of strings.');
    const declared = new Set(declarations.map((arg) => arg.name));
    for (const [key, value] of Object.entries(args)) {
      if (!declared.has(key)) invalid(`Unknown argument for '${name}': ${key}`);
      if (typeof value !== 'string') invalid(`Prompt argument '${key}' must be a string.`);
      if (value.length > 65536) invalid(`Prompt argument '${key}' exceeds 65536 characters.`);
    }
    for (const arg of declarations) {
      if (arg.required && (!Object.prototype.hasOwnProperty.call(args, arg.name) || !args[arg.name].trim())) invalid(`Missing required argument: ${arg.name}`);
    }
    const { projectName, projectPath, config } = this.getRuntimeContext();
    const lead = config && config.toolProfile === 'lite'
      ? 'In Lite, look up tools with `search_tools` and run enabled targets via `call_tool` with `name` and `arguments`. If enabled,'
      : 'In `core` mode,';
    let text = '';

    switch (name) {
      case 'fix_script_errors':
        text = lead + ' assume `execute_javascript` is the default first tool. Start with `context="editor"` for diagnosis, local file edits, asset-db workflows, and orchestration; switch to `context="scene"` only when runtime or scene state must be inspected directly. Only use specialist tools when they are strictly better primitives: `run_script_diagnostics` and `get_script_diagnostic_context` for TypeScript errors, `resources/read` for structured project context, and screenshot tools for visual verification. Avoid hopping across many narrow tools when one `execute_javascript` call can inspect, decide, and act. Patch the smallest safe regions, refresh assets if needed, and verify the project returns to a healthy state.';
        break;
      case 'create_playable_prototype':
        text = lead + ' treat `execute_javascript` as the primary tool for almost the entire workflow. Use `context="scene"` for node, component, UI, and runtime orchestration, and use `context="editor"` only when editor-side automation, file work, or asset-db access is required. Reach for specialist tools only when they provide a clearly better primitive: `open_scene` to load a scene, asset tools when you need exact asset identification, and screenshot tools when you need visual proof. Build the prototype in a few high-leverage `execute_javascript` steps instead of many tiny tool calls, then verify with runtime state and screenshots.';
        break;
      case 'scene_validation':
        text = lead + ' start with `execute_javascript`, usually with `context="scene"`, and keep it as the main tool unless a specialist tool is clearly superior. Use it to inspect hierarchy, nodes, components, prefab instances, cameras, animations, and runtime state in one place. Only switch to specialist tools when you specifically need a screenshot, a structured resource read, or TypeScript diagnostics. Prefer a small number of high-signal validation steps over broad tool hopping.';
        break;
      case 'auto_wire_scene':
        text = lead + ' begin with `execute_javascript` and assume it will handle nearly all inspection and repair. Use `context="scene"` for hierarchy, node, component, and UI wiring repair, and use `context="editor"` only when file edits, asset-db access, or editor-side orchestration is required. Switch to specialist tools only for exact asset lookup, scene opening, diagnostics, or screenshots. Inspect the target structure, identify missing references or expected children, and repair them with the smallest safe change rather than scattering work across many narrow tools.';
        break;
      default:
        text = interpolatePrompt(projectPrompt.body, args, declarations);
        break;
    }

    const context = builtin ? Object.entries(args).map(([key, value]) => `${key}: ${value}`).join('\n') : '';
    if (name === 'scene_validation') text += '\nThis workflow is read-only unless the user also requests repairs.';
    const fullText = `Target Cocos project: ${projectName}\nProject path: ${projectPath}\n${context}\n${text}`;
    return {
      description: fullText,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: fullText,
          },
        },
      ],
    };
  }

  createPrompt(name, description) {
    return {
      name,
      description,
      arguments: (BUILT_IN_ARGUMENTS[name] || []).map((key) => ({ name: key, description: key, required: false })),
    };
  }
}

module.exports = {
  PromptProvider,
};
