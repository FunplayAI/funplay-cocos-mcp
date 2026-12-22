# Project isolation, Skills, and workflows

## 多项目与迁移

- 新项目按项目路径生成稳定端口，并使用 `cocos-<project>-<hash>` 配置名称。同名目录位于不同路径时也使用不同名称；端口哈希仍可能冲突，面板会明确显示回退状态。
- 已有 `funplay-cocos-mcp.config.json` 保留固定端口。点击“使用项目独立端口”可以主动切换；“固定当前端口”可保存当前实际端口。切换后需重新配置客户端。
- 临时回退端口不会被一键配置写入客户端。先解决冲突或固定端口，避免重启后指向错误项目。
- 一键配置保留其他 MCP 配置。只有当前编辑器正在运行、旧 `funplay_cocos` 条目准确指向当前端口且仍是工具生成的简单格式时，才会迁移旧条目；其他旧条目保留供人工检查。手动改过地址的项目条目不会被静默覆盖。
- [Claude Code](https://code.claude.com/docs/en/mcp) 使用 `~/.claude.json` 的 `projects[Git 仓库根目录].mcpServers`。没有 Git 仓库时使用 Cocos 项目目录。指定 [`CLAUDE_CONFIG_DIR`](https://code.claude.com/docs/en/env-vars) 后使用 `$CLAUDE_CONFIG_DIR/.claude.json`。
- [GitHub Copilot](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) 适用于原生 Copilot 会话和 CLI，写入 `~/.copilot/mcp-config.json` 或 `$COPILOT_HOME/mcp-config.json` 的 `mcpServers`，保留已有工具清单。编辑器管理的本地配置请选择 VS Code 或 [VS Code Insiders](https://code.visualstudio.com/docs/configure/profiles)，分别写入 `Code/User/mcp.json` 或 `Code - Insiders/User/mcp.json` 的 `servers`。
- [Qoder IDE](https://docs.qoder.com/zh/user-guide/chat/model-context-protocol) 和 Qoder CN IDE 分别使用 `~/.qoder/mcp.json` 和 `~/.qoder-cn/mcp.json`，新条目只填 `url`。[Qoder CLI](https://docs.qoder.com/zh/cli/settings-reference) / [App](https://docs.qoder.com/zh/qoder/connectors) 和 [Qoder CN CLI](https://docs.qoder.cn/cli/settings-reference) 分别使用 `~/.qoder/settings.json` 和 `~/.qoder-cn/settings.json`，写入 `type: "http"` 和 `url`。两个 CLI 的配置目录可分别用 `QODER_CONFIG_DIR` 和 `QODERCN_CONFIG_DIR` 覆盖。旧 Qoder 选项对应 Qoder CLI / App，使用 IDE 时请重新选择相应版本配置。
- [Kimi Code](https://moonshotai.github.io/kimi-code/zh/customization/mcp.html) 使用 `~/.kimi-code/mcp.json` 或 `$KIMI_CODE_HOME/mcp.json`。旧的 `transport: "sse"` 条目需要重新配置为 HTTP。
- [TRAE IDE](https://docs.trae.cn/ide_add-mcp-servers) 写入 `<Cocos 项目>/.trae/mcp.json`，与 `.trae/skills` 使用同一个项目根目录。请在 IDE 中打开此 Cocos 项目，并在“设置 > MCP”启用“项目级 MCP”。旧的用户目录 `.trae/mcp.json` 不会被自动修改或迁移。
- [TRAE CLI 2](https://docs.trae.cn/cli_personal-settings) 在最近 Git 根目录内使用 `.trae/traecli.toml` 和 `.trae/skills`，找不到 Git 根目录时使用 Cocos 项目目录。确认项目可信并在 CLI 中信任后，执行 [`/mcp`](https://docs.trae.cn/cli_mcp?lang=zh) 检查连接。
- Antigravity 的一键配置在当前 Cocos 项目的 `.agents/mcp_config.json` 中写入项目专属 `serverUrl`，并保留其他服务器及已有配置项。请在 Antigravity 中打开此项目并重载 MCP 配置。[Antigravity MCP 文档](https://antigravity.google/docs/mcp/)
- Pi 1.0+ 的一键配置在当前 Cocos 项目的 `.pi/mcp.json` 中保存 Streamable HTTP 地址。从 Cocos 项目目录启动 `pi`，按提示信任项目后即可加载 MCP 和 `.agents/skills`。已信任的会话可执行 `/reload` 再用 `/mcp` 查看状态。[Pi MCP 文档](https://docs.pi.dev/latest/mcp) · [Pi Skills 文档](https://docs.pi.dev/latest/skills)
- [CodeBuddy IDE 4.x](https://www.codebuddy.cn/docs/ide/release-notes/release-notes) 使用项目级 `<Cocos 项目>/.mcp.json`。请在 IDE 中打开该项目并按提示批准连接。[WorkBuddy Code IDE 5+](https://www.workbuddy.cn/docs/ide/User-guide/MCP) 使用用户级 `~/.codebuddy/mcp.json`，新条目指定 `type: "streamableHttp"`，兼容已有仅含 `url` 的条目。
- DeepSeek Harness（DSH）生成独立的 `<Cocos 项目>/.dsh/funplay-cocos-mcp.patch.json` Cordis 覆盖层，以 JSON（有效 YAML）格式配置官方 `@deepseek-ai/dsh-mcp-client` 的 `streamable-http` 连接。不会修改全局/profile YAML、安装依赖或改变审批设置。**文件不会自动加载**：请在 Cocos 项目目录运行面板显示的 `dsh web --patch '<绝对路径>'`，或给原启动命令追加相同 `--patch` 参数。配置状态表示文件已生成，不代表 DSH 已连接；同一 DSH Host 加载的服务器可被该 Host 的其他会话看到，不应把项目覆盖层当成会话权限隔离。

## Client-specific managed Skills

Open **Funplay > Project Skills**, choose a client, then install either built-in Skill. The MCP Server dashboard checks the selected client's managed directory. Unsupported clients do not show an install/update notice.

The dashboard's **Configure + Skills** action configures the selected MCP client and installs any missing built-in Skills. Existing Skills are kept, including old versions, legacy-path installs and local edits; use Project Skills to review, back up and update them. If configuration succeeds but a Skill cannot be installed, the dashboard reports partial completion instead of claiming the whole setup succeeded.

All management pages share aligned controls, lightweight sections, and responsive layouts. Extension update and global-install controls are in **Settings**. Project Skills hides unavailable actions and collapses file/backup details. Recent Activity preserves each result's field order, nested objects, array items, and scalar values instead of flattening six selected fields. Branches and JSON disclosures retain their expanded state across refreshes. Preview limits are 200 nodes, 6 nested levels, 24 keys per object, 12 items per array, 800 characters per string, and approximately 16,000 total characters; truncation is marked and sensitive fields/file bodies are omitted. Clear removes only MCP interaction history without clearing runtime logs. Output sections and the standalone Activity/log-viewing window are removed. Successful actions show a short, auto-dismissed notice; failures remain visible until dismissed. Diagnostic logs and MCP interaction summaries remain available through the existing MCP tools/resources.

Script cards separate the execution summary, scoped console logs, and return value. `execute_javascript` and both compatibility aliases inject a per-invocation `console` with `log/info/warn/error/debug` capture; `run(env)` and module-export functions also receive `env.console`. Logs before a thrown error survive scene IPC. Capture stops when the script settles and never patches the global console, so concurrent/nested calls, unrelated project logs, separately required modules, and later background callbacks cannot contaminate another call. Console forwarding is unchanged. Capture retains up to 50 entries, 1,000 characters per message, and about 20,000 characters per call, with redaction and an explicit `logsOmitted` count. Protocol responses keep their existing `data` and add optional `execution: { context, durationMs, logs, logsOmitted }` metadata, also on script error envelopes.

**Settings > Console Logs > Print MCP logs** controls only the extension and HTTP server's Cocos console printing, including warnings and errors. It defaults on and is saved as `enableConsoleLogging` in the project config. Changes apply immediately without restarting MCP, disconnecting clients, clearing Recent Activity/internal diagnostics, or muting project-script logs. A saved off setting also suppresses startup printing.

| Client | Managed project directory |
| --- | --- |
| Codex | `.agents/skills` |
| Claude Code | `.claude/skills` |
| Cursor | `.cursor/skills` |
| VS Code, VS Code Insiders, GitHub Copilot | `.github/skills` |
| TRAE IDE | `.trae/skills` |
| TRAE CLI 2 | `<nearest Git root>/.trae/skills` (project directory when no Git root exists) |
| Antigravity | `.agents/skills` (shared with Codex) |
| Pi | `.agents/skills` (shared with Codex and Antigravity) |
| Kiro | `.kiro/skills` |
| Qoder IDE, Qoder CN IDE, Qoder CLI / App, Qoder CN CLI | `.qoder/skills` |
| Kimi Code | `<nearest Git root>/.kimi-code/skills` (project directory when no Git root exists) |
| OpenCode | `.opencode/skills` |
| CodeBuddy IDE 4.x, WorkBuddy Code IDE 5+ | `.codebuddy/skills` |
| DeepSeek Harness (DSH) | `<nearest Git root>/.dsh/skills` (project directory when no Git root exists) |

The manager checks these **managed project directories**, not every user-level or cross-client compatibility directory an agent may also discover. It does not change global Skills, agent rules, or user-authored `AGENTS.md` / `CLAUDE.md` files. Open the AI client at the relevant project/Git root so it can discover the files.

For supported Skills locations, see the official [Codex](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills), [Claude Code](https://code.claude.com/docs/en/skills#where-skills-live), [Cursor](https://cursor.com/docs/context/skills), [VS Code](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference), [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills), [TRAE IDE](https://docs.trae.cn/ide_skills), [TRAE CLI](https://docs.trae.cn/cli_personal-settings), [Kiro](https://kiro.dev/docs/skills/), [Qoder](https://docs.qoder.com/extensions/skills), [Kimi Code](https://moonshotai.github.io/kimi-code/en/customization/skills.html#skill-locations), [OpenCode](https://opencode.ai/docs/skills), and [WorkBuddy Code](https://www.workbuddy.cn/docs/ide/Features/Skills) documentation.

DSH's launch overlay and Skills locations follow its official [CLI reference](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/cli/reference/README.md), [MCP client](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-client/README.md), and [filesystem Skills provider](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.md). DSH is in developer preview; this integration targets the official launcher rather than guessing third-party desktop configuration paths. A dedicated overlay must remain a single JSON `insert` containing this project's MCP row. Malformed or unrelated content, duplicate keys, disabled entries and manually repointed endpoints are not overwritten. Custom HTTP headers and timeouts are preserved when an owned endpoint changes. DSH Skills follow the Git root, so projects in the same repository share the managed copies and backups.

### Legacy Codex and Antigravity Skills

When a built-in Skill is absent from `.agents/skills`, the manager looks for it in `.codex/skills` for Codex and `.agent/skills` for Antigravity. Updating backs up the old content, retains the original file, and installs the current template in `.agents/skills`. Modified content requires explicit confirmation. Existing backups from the legacy directory are available to restore. Custom Skills can be moved manually. [Antigravity Skills documentation](https://antigravity.google/docs/skills/)

New backups are stored alongside the managed Skills directory, under `skill-backups/<skill-name>/`. Codex, Antigravity, and Pi share the managed copies and backups under `.agents/` in the same project.

### Built-in skill references

Both built-ins now route from a concise `SKILL.md` to conditional references, instead of loading all specialist guidance on every task:

- `funplay-cocos-mcp-workflow/references/project-readiness.md`: exact asset identity, separate import/compile/preview checks, and persistence.
- `funplay-cocos-ui-composition/references/image-to-prefab.md` covers turning a full design image into editable Cocos prefabs, including asset splitting, shared navigation, and region-by-region fidelity acceptance against actual preview captures.
- `funplay-cocos-ui-composition/references/layout-and-adaptation.md`: design baselines, layout ownership, scrolling, and explicitly requested safe-area changes.
- `references/sprites-and-importers.md`, `references/text-and-localization.md`, and `references/input-and-validation.md` in the UI Skill: nine-slice/importers, font/localization checks, and real input/visual validation respectively.

Image generation is optional for the image-to-prefab workflow. The Cocos extension imports assets, builds the prefab, and captures the preview. If a background or icon needs to be created from scratch, use the AI client's available image tools or supply the artwork.

The UI guidance preserves existing project composition and does not proactively introduce SafeArea containers, adaptation scripts, extra margins, or duplicate insets. New adaptation requires an explicit request or a demonstrated overlap confirmed with the user.

Managed metadata tracks hashes for `SKILL.md` and each known reference. A missing/older reference prompts an update even when the entrypoint is current. Modified managed files require a confirmed backup update; an unowned conflicting reference is never overwritten, even with confirmation. Unrelated files are retained. Backups keep their existing `.md` entrypoint and add a `.md.files.json` companion for references and metadata; keep both files together for bundle restore. Legacy backups without a companion restore only the entrypoint. Each file write checks its read snapshot, but the bundle is not a cross-file filesystem transaction; a failed write must be reviewed before retrying.

## Asset Database readiness

Enable the Full profile (or explicitly expose `check_asset_ready` in a custom profile). Example tool arguments:

```json
{"target":"db://assets/ui/Main.prefab","waitMs":1500,"pollIntervalMs":100}
```

This read-only check uses native `query-ready`, asset-info, UUID, and URL queries. An exact target needs imported metadata, matching UUID/URL round trips, and two consecutive stable observations. Omitting `target` checks only database query readiness. `waitMs` is bounded to 0–10,000 ms; zero requests one bounded observation and cannot establish stable readiness. Busy, missing, importing, identity mismatch, timeout, unavailable, and unknown results are not success. No refresh or mutation is retried by this tool.

`ready: true` is **not** proof that the importer queue is empty, source bytes are current, TypeScript compiled, or the runtime loaded the new asset. Check script diagnostics, exact persisted bindings, preview errors and runtime behavior separately. Refresh only the changed source when needed.

## Screenshot-calibrated mouse input

1. Capture the target with an editor/scene/game/preview screenshot tool; inspect the returned native image and `data.geometry`.
2. Use its `captureId` with `coordinateSpace: "image-pixels"`. Coordinates are measured in the **exact returned PNG**, from its top-left corner, not a resized chat preview or a reference design image.
3. Read back the resulting state or capture another screenshot to verify the requested action.

Example click arguments (replace the ID and coordinates with the actual capture):

```json
{"coordinateSpace":"image-pixels","captureId":"capture_from_the_response","x":420,"y":260}
```

Supported by `simulate_mouse_click`, `simulate_mouse_drag`, and mouse actions of `simulate_preview_input`. Drag uses `startX/startY/endX/endY` in the same PNG. `windowId` can select an exact Electron window for capture and legacy input; a missing explicit target never falls back to a different window. Calibrated input targets the receipt's original window/project and does not require repeating its window/panel selectors.

Metadata includes actual encoded image dimensions, viewport DPR/zoom, crop origin, and per-axis pixel-to-window scale. Receipts expire after 60 seconds, are bounded to 32 entries, and disappear when the extension reloads. Both endpoints are validated; hidden/destroyed windows, viewport/zoom/crop changes, renderer/canvas replacement, and observed editor scene changes require recapture. Scene identity and observable geometry are checked, not every runtime business-state change: `runtimeContentVerified` remains false, and cross-origin frame reloads may not be observable.

Successful input reports `events_submitted` with `businessOutcomeVerified: false`. Failure reports `INPUT_NOT_SENT` or `INPUT_OUTCOME_UNKNOWN`; after a partial dispatch, the extension attempts a mouse-button release but never replays the action. Inspect state before retrying an uncertain outcome. Synthetic events are not proof of Button hit testing, absence of occlusion, or gameplay success. Desktop screenshots cannot calibrate Electron input. Omitting `coordinateSpace` preserves legacy window coordinates and panel-center offsets; keyboard input is unchanged.

## Project-authored MCP prompts

Create Markdown files in `<Cocos project>/mcp-prompts/`. These are MCP workflow templates, not executable scripts or automatically applied instructions. A client explicitly requests a template through `prompts/get`.

Example: `mcp-prompts/inspect-prefab.md`

```markdown
---
name: inspect_prefab
description: Inspect a Cocos prefab without modifying it.
arguments: prefab_path(required), focus
---
Inspect prefab {prefab_path}. Focus: {focus}.
1. Read cocos://project/context and confirm the active Cocos project.
2. Resolve the exact asset URL and UUID. Inspect the prefab and its references using the exposed tool catalog.
3. Report missing references, unexpected layers, or hierarchy problems with exact asset/node identifiers.
This workflow is read-only. Do not rebuild or modify the prefab.
```

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "prompts/get",
  "params": {
    "name": "inspect_prefab",
    "arguments": {
      "prefab_path": "db://assets/ui/Main.prefab",
      "focus": "UI_2D layers and serialized references"
    }
  }
}
```

- The frontmatter is a small dependency-free format, **not general YAML**: unquoted single-line `name`, `description`, and comma-separated `arguments` only. A `(required)` suffix marks mandatory arguments.
- Names match `[a-z][a-z0-9_-]{0,63}`. Descriptions are at most 512 characters. The body must not be empty.
- Argument values must be strings. Missing required values, unknown names/arguments, and non-string values return JSON-RPC `-32602`. Omitted optional placeholders become empty strings. Substitution is single-pass and never evaluates code.
- Built-in names cannot be shadowed. Duplicate names, oversized files, malformed definitions, and symlinks are skipped with warnings in the Cocos editor console and MCP diagnostic logs.
- Discovery is limited to the first 100 top-level `.md` files in name order, each at most 256 KiB. Prompt arguments are limited to 65,536 characters each.
- Files are re-read on `prompts/list` and `prompts/get`; no editor restart is required. Clients that cache the prompt list may need a refresh/reconnect. The server does not advertise prompt-list change notifications.
- Existing built-in prompts remain callable without arguments. Optional context arguments are `touched_paths`, `idea`, `focus`, and `target` / `component_type`, respectively.

## Connection examples

Use the exact server name and URL in the MCP Server panel. Documentation examples containing `funplay_cocos` and port `8765` illustrate a legacy/fixed endpoint, not the new default. The stdio wrapper's legacy default is also `8765`; pass `--url` or `FUNPLAY_COCOS_MCP_URL` explicitly for a project-derived port.

Generated JSON preserves unrelated settings and entries. VS Code, VS Code Insiders, OpenCode, and CodeBuddy IDE 4.x accept comment-preserving JSONC edits. Strict-JSON clients reject comments and trailing commas. Duplicate keys and malformed/non-object configurations are left untouched with an error. Disabled or command-based entries require manual review instead of being reported as configured HTTP connections. TOML updates preserve unrelated sections and options, accept an empty `[mcp_servers]` parent with explicit server tables, and leave ambiguous forms such as inline MCP tables or multiline strings to manual configuration. Codex respects `CODEX_HOME`. VS Code uses the canonical platform-specific user-profile path even before that directory exists, including its portable/appdata overrides. OpenCode retains existing `mcp.servers` nesting or compatible V1 flat entries without migrating custom options. Configuration writes preserve file permissions and reject a changed read snapshot before atomic replacement.

To pin a port explicitly in `funplay-cocos-mcp.config.json`:

```json
{
  "host": "127.0.0.1",
  "portMode": "fixed",
  "port": 8765
}
```

Use `"portMode": "project"` to derive the port again. `COCOS_MCP_PORT` overrides the saved choice for that editor process.
