'use strict';

const { ZH_TOOL_DESCRIPTIONS } = require('../panel/tool-description-i18n');

// Split common unspaced searches such as 场景截图 into searchable name tokens.
const keywords = {
  场景: 'scene', 截图: 'screenshot', 层级: 'hierarchy', 预制体: 'prefab', 节点: 'node',
  项目: 'project', 日志: 'log', 资源: 'asset', 预览: 'preview', 构建: 'build',
  创建: 'create', 打开: 'open', 保存: 'save', 查找: 'find', 运行: 'run', 脚本: 'script',
};
const keywordPattern = new RegExp(Object.keys(keywords).join('|'), 'g');

// These are transport entry points. They never belong to the selectable catalog.
const searchTool = {
  name: 'search_tools',
  description: 'Find enabled Cocos tools by exact name or keywords. Returns input schemas for call_tool.',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', minLength: 1, maxLength: 128, description: 'Name or keywords, e.g. get_scene_info, screenshot, 场景.' },
      limit: { type: 'integer', minimum: 1, maximum: 5, default: 3 },
    },
    required: ['query'],
  },
};

const callTool = {
  name: 'call_tool',
  description: 'Run one enabled Cocos tool found by search_tools. May modify the project or run code. Put expected_context at the top level.',
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
  inputSchema: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'Exact target tool name.' },
      arguments: { type: 'object', description: 'Target input object. Defaults to {}.' },
      argumentsJson: { type: 'string', description: 'JSON object string instead of arguments for clients without nested objects.' },
    },
    required: ['name'],
  },
};

function targetArguments(args, tool) {
  if (Object.keys(args).some(key => !['name', 'arguments', 'argumentsJson'].includes(key))) {
    throw new Error('Put target inputs inside call_tool.arguments.');
  }
  let input = args.arguments;
  if (args.argumentsJson !== undefined) {
    if (input !== undefined) throw new Error('Use only one of arguments and argumentsJson.');
    if (typeof args.argumentsJson !== 'string') throw new Error('argumentsJson must be a JSON string.');
    try {
      input = JSON.parse(args.argumentsJson);
    } catch (error) {
      throw new Error('argumentsJson must encode a JSON object.');
    }
  }
  if (input === undefined) input = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Target arguments must be an object.');
  }
  if (input.expected_context !== undefined) {
    throw new Error('Put expected_context on call_tool, outside the target arguments.');
  }
  // Clients cannot validate the target schema against the generic wrapper.
  for (const key of tool.inputSchema.required || []) {
    if (input[key] === undefined || input[key] === null) {
      throw new Error(`Missing required argument '${key}' for '${tool.name}'.`);
    }
  }
  for (const [key, value] of Object.entries(input)) {
    const field = tool.inputSchema.properties[key];
    const type = Array.isArray(value) ? 'array' : typeof value;
    if (!field || !field.type || value === null ||
        (field.type === 'integer' ? !Number.isInteger(value) : type !== field.type) ||
        (field.enum && !field.enum.includes(value))) {
      throw new Error(`Invalid argument '${key}' for '${tool.name}'. Check its schema with search_tools.`);
    }
  }
  return input;
}

function searchTools(tools, { query, limit = 3 }, categoryOf, annotationsOf) {
  if (typeof query !== 'string' || !query.trim() || query.length > 128) {
    throw new Error('query must be a non-empty tool name or keywords up to 128 characters.');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 5) throw new Error('limit must be an integer from 1 to 5.');
  const text = query.trim().toLowerCase();
  const exact = tools.find(tool => tool.name === text);
  const words = text.replace(keywordPattern, word => ' ' + keywords[word] + ' ').split(/[\s_,，-]+/).filter(Boolean);
  function rank(tool) {
    const terms = tool.name.split('_');
    const category = categoryOf(tool);
    const description = (tool.description + ' ' + (ZH_TOOL_DESCRIPTIONS[tool.name] || '')).toLowerCase();
    let score = 0;
    for (const word of words) {
      if (terms.includes(word)) score += 8;
      else if (tool.name.includes(word)) score += 5;
      else if (category.includes(word)) score += 3;
      else if (description.includes(word)) score += 1;
      else return 0;
    }
    return score;
  }
  const matches = exact ? [exact] : tools.map(tool => ({ tool, score: rank(tool) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map(item => item.tool);
  return {
    total: matches.length,
    tools: matches.slice(0, limit).map(tool => ({
      name: tool.name,
      description: tool.name === 'get_tool_catalog' ? 'List enabled tool names and categories.' : tool.description,
      readOnlyHint: annotationsOf(tool).readOnlyHint,
      // Shared property schemas must not be replaced with [Circular] in text output.
      inputSchema: JSON.parse(JSON.stringify(tool.inputSchema)),
    })),
  };
}

module.exports = { searchTool, callTool, targetArguments, searchTools };
