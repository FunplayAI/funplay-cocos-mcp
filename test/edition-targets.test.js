'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { buildTargets, configureTarget, formatTargetPreview, getTargetStatuses } = require('../lib/client-config');
const { serverUrl } = require('../lib/project-context');
const { getCocosMcpProjectSkillState, updateCocosMcpProjectSkill } = require('../lib/project-skills');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'funplay-client-editions-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const homePath = path.join(root, 'home');
  const repo = path.join(root, 'games');
  const projectPath = path.join(repo, 'cocos');
  fs.mkdirSync(projectPath, { recursive: true });
  const config = { projectPath, port: 23456, host: '127.0.0.1' };
  const options = { homePath, env: {}, platform: 'linux' };
  const target = id => buildTargets(config, options).find(item => item.id === id);
  const status = id => getTargetStatuses(config, options).find(item => item.id === id);
  const configure = id => configureTarget(config, id, options);
  return { repo, projectPath, homePath, url: serverUrl(config), target, status, configure };
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

test('WorkBuddy Code IDE 5 and CodeBuddy IDE 4 keep separate MCP files but share project Skills', (t) => {
  const { repo, projectPath, homePath, url, target, status, configure } = fixture(t);
  fs.mkdirSync(path.join(repo, '.git'));
  const modern = target('workbuddy');
  const legacy = target('codebuddy');
  const userFile = path.join(homePath, '.codebuddy', 'mcp.json');
  const projectFile = path.join(projectPath, '.mcp.json');
  const modernConfig = { mcpServers: { [modern.serverName]: { type: 'streamableHttp', url } } };
  const legacyConfig = { mcpServers: { [legacy.serverName]: { type: 'http', url } } };
  assert.equal(modern.configPath, userFile);
  assert.equal(legacy.configPath, projectFile);
  assert.deepEqual(JSON.parse(formatTargetPreview(modern)), modernConfig);
  assert.deepEqual(JSON.parse(formatTargetPreview(legacy)), legacyConfig);
  configure('workbuddy');
  assert.deepEqual(JSON.parse(read(userFile)), modernConfig);
  assert.equal(fs.existsSync(projectFile), false);
  assert.equal(status('workbuddy').configured, true);
  assert.equal(status('codebuddy').configured, false);
  configure('codebuddy');
  assert.deepEqual(JSON.parse(read(projectFile)), legacyConfig);
  assert.deepEqual(JSON.parse(read(userFile)), modernConfig);
  assert.equal(fs.existsSync(path.join(homePath, '.codebuddy', '.mcp.json')), false);
  assert.equal(status('codebuddy').configured, true);
  const { state } = updateCocosMcpProjectSkill(projectPath, { clientId: 'workbuddy' });
  assert.equal(state.absolutePath, path.join(projectPath, '.codebuddy', 'skills', state.skillName, 'SKILL.md'));
  assert.equal(getCocosMcpProjectSkillState(projectPath, { clientId: 'codebuddy' }).current, true);
});

test('WorkBuddy Code IDE recognizes implicit HTTP and repairs SSE without removing custom headers', (t) => {
  const { url, target, status, configure } = fixture(t);
  const { serverName, configPath } = target('workbuddy');
  const entry = { url, headers: { 'X-Project': 'keep' } };
  const document = { mcpServers: { [serverName]: entry, other: { command: 'keep' } } };
  write(configPath, JSON.stringify(document));
  assert.equal(status('workbuddy').configured, true);
  entry.type = 'sse';
  write(configPath, JSON.stringify(document));
  assert.equal(status('workbuddy').configured, false);
  configure('workbuddy');
  entry.type = 'streamableHttp';
  assert.deepEqual(JSON.parse(read(configPath)), document);
  assert.equal(status('workbuddy').configured, true);
});

for (const withGit of [true, false]) {
  test(`TRAE CLI uses the ${withGit ? 'Git root' : 'standalone Cocos project'} for both TOML and Skills`, (t) => {
    const { repo, projectPath, homePath, url, target, status, configure } = fixture(t);
    if (withGit) fs.mkdirSync(path.join(repo, '.git'));
    const base = withGit ? repo : projectPath;
    const file = path.join(base, '.trae', 'traecli.toml');
    const cli = target('trae_cli');
    const ideFile = path.join(projectPath, '.trae', 'mcp.json');
    assert.equal(cli.configPath, file);
    assert.equal(target('trae').configPath, ideFile);
    const section = `[mcp_servers.${cli.serverName}]\nurl = "${url}"\n`;
    assert.equal(formatTargetPreview(cli), section);
    const original = '# keep\n[mcp_servers.other]\ncommand = "keep"\n';
    write(file, original);
    configure('trae_cli');
    const saved = read(file);
    assert.ok(saved.startsWith(original));
    assert.ok(saved.endsWith(section));
    assert.equal(status('trae_cli').configured, true);
    assert.equal(status('trae').configured, false);
    configure('trae_cli');
    assert.equal(read(file), saved);
    assert.equal(fs.existsSync(ideFile), false);
    assert.equal(fs.existsSync(path.join(homePath, '.trae')), false);
    const { state } = updateCocosMcpProjectSkill(projectPath, { clientId: 'trae_cli' });
    assert.equal(state.absolutePath, path.join(base, '.trae', 'skills', state.skillName, 'SKILL.md'));
    assert.equal(state.current, true);
    assert.equal(getCocosMcpProjectSkillState(projectPath, { clientId: 'trae' }).installed, !withGit);
  });
}

test('Kimi Code checks transport even at a matching URL and preserves headers when repairing SSE', (t) => {
  const { url, target, status, configure } = fixture(t);
  const { serverName, configPath } = target('kimi');
  const entry = { url, headers: { 'X-Project': 'keep' }, deferred: false };
  for (const transport of ['http', 'sse']) {
    write(configPath, JSON.stringify({ mcpServers: { [serverName]: { ...entry, transport } } }));
    assert.equal(status('kimi').configured, transport === 'http');
  }
  configure('kimi');
  const { transport = 'http', ...rest } = JSON.parse(read(configPath)).mcpServers[serverName];
  assert.equal(transport, 'http');
  assert.deepEqual(rest, entry);
  assert.equal(status('kimi').configured, true);
});

test('Kiro uses a URL-only HTTP registration in its user settings', (t) => {
  const { homePath, url, target, status, configure } = fixture(t);
  const { serverName, configPath } = target('kiro');
  const expected = { mcpServers: { [serverName]: { url } } };
  assert.equal(configPath, path.join(homePath, '.kiro', 'settings', 'mcp.json'));
  assert.deepEqual(JSON.parse(formatTargetPreview(target('kiro'))), expected);
  configure('kiro');
  assert.deepEqual(JSON.parse(read(configPath)), expected);
  assert.equal(status('kiro').configured, true);
});
