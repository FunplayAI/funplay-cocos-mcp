<p align="center">
  <h1 align="center">Funplay MCP for Cocos</h1>
  <p align="center">
    <strong>An Embedded MCP Server for Cocos Creator Editor</strong>
  </p>
  <p align="center">
    <a href="#"><img src="https://img.shields.io/badge/Cocos%20Creator-3.8%2B-blue" alt="Cocos Creator 3.8+"></a>
    <a href="#"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
    <a href="#"><img src="https://img.shields.io/badge/MCP-Compatible-green" alt="MCP Compatible"></a>
    <a href="#"><img src="https://img.shields.io/badge/Platform-Editor%20Only-orange" alt="Editor Only"></a>
    <a href="https://store.cocos.com/app/detail/8913"><img src="https://img.shields.io/badge/Cocos%20Store-Install-brightgreen" alt="Install from Cocos Store"></a>
  </p>
  <p align="center">
    <a href="./README_CN.md">中文</a> | English
  </p>
</p>

> If this project helps your Cocos workflow, please consider giving it a Star. It helps more developers discover the project and supports ongoing development.

For discussion and feedback, join our QQ group: **1108522331**. Open **Funplay > Contact & Feedback** to find the author's email and copy either contact detail.

---

Funplay MCP for Cocos is an MIT-licensed Cocos Creator extension that embeds an HTTP MCP server directly inside the editor. It lets AI assistants such as Claude Code, Cursor, Codex, GitHub Copilot, VS Code, TRAE, Antigravity, Pi, Kiro, Qoder, Kimi Code, OpenCode, CodeBuddy, WorkBuddy Code, and DeepSeek Harness (DSH) inspect and operate your running Cocos project.

The package follows the same product direction as Funplay MCP for Unity: keep the default tool surface focused, provide a one-click client configuration window, and make one high-flexibility execution tool the primary workflow.

For Cocos, the primary tool is `execute_javascript`:

- `context: "scene"` runs JavaScript in the active Cocos scene/runtime context
- `context: "editor"` runs JavaScript in the Cocos editor/browser context

> *"Create a login page UI with account/password fields and a main login button."*
>
> Your AI assistant can call `execute_javascript`, build the UI hierarchy under the active Canvas, attach Cocos components, inspect the result, and capture a screenshot for validation.

## Quick Start

If you just want to connect quickly, do these three things:

- Install this repository as a Cocos Creator extension
- Open `Funplay > MCP Server`
- Use the built-in one-click MCP client configuration

### 1. Install as a Cocos Creator Extension

Recommended install: use the official [Cocos Store page](https://store.cocos.com/app/detail/8913) and install the extension into your target Cocos Creator project.

For local development or unreleased builds, clone or copy this repository into your Cocos project extension directory:

```bash
cd /path/to/your-cocos-project
mkdir -p extensions
git clone https://github.com/FunplayAI/funplay-cocos-mcp.git extensions/funplay-cocos-mcp
```

Then restart Cocos Creator or reload extensions from the editor.

For a non-git install, download `Funplay.CocosMcp.v<version>.zip` from the GitHub Releases page, unzip it, and move the extracted `funplay-cocos-mcp` folder into your project `extensions/` directory.

#### Install for All Projects (Recommended)

Install and open the extension in any project first. Then open `Funplay > MCP Settings` and click **Install for All Projects** in the All Projects section. The extension downloads the latest GitHub Release, verifies `SHA256SUMS.txt`, and installs it into the active Cocos Creator version's managed global extension directory:

- macOS / Linux: `~/.CocosCreator/builtin-extensions/<Creator version>/funplay-cocos-mcp`
- Windows: `%USERPROFILE%\.CocosCreator\builtin-extensions\<Creator version>\funplay-cocos-mcp`

Cocos Creator scans and registers the installed copy immediately. Projects opened or created with that Creator version then load it automatically, and the MCP server keeps its default autostart behavior. Reopen an already-running project if its project-level copy has priority. No extension files are copied into each project's `extensions/` directory.

Global extensions are isolated by Cocos Creator version. If you use multiple Creator versions, run **Install for All Projects** once from each version.

The installer does not delete the current project copy, which protects development worktrees. If both copies exist, MCP Settings shows a duplicate-install warning. After confirming that the global copy works, remove or disable the project copy to avoid extension conflicts.

### 2. Start the MCP Server

Open the editor menu:

```text
Funplay > MCP Server
```

New projects get a stable project-derived port in `20000–29999`. Existing saved configurations keep their fixed port (including `8765`). Use the exact URL shown in MCP Server; if a temporary fallback port is active, click **Pin Current Port** or **Use Per-Project Port** before configuring a client.

If the configured port is already occupied, the extension first checks whether the existing listener belongs to the same Cocos project. Same-project listeners are reused safely; unrelated listeners trigger automatic fallback to the next available local port.

The panel is intentionally small:

- Enable or disable the MCP server
- Open focused Tool Exposure, MCP Settings, and Project Skills windows
- Automatically check the installed version against the latest GitHub release
- Open the release page or install verified release packages from the panel
- Install once in the Cocos Creator global extensions directory so existing and new projects can use it automatically
- Configure AI clients with one click and preview the selected client config
- Keep advanced tool profile editing, transport settings, and installation management out of the main server window
- Follow the Cocos Creator interface language automatically, or select Chinese/English per project in MCP Settings
- Toggle **Print MCP logs** in Settings to silence MCP console messages without losing Recent Activity or internal diagnostics

All management pages use consistent headings, aligned controls, and lightweight sections. Tool Exposure groups per-tool toggles by category; Project Skills highlights available actions and folds away file paths and backups. Recent Activity shows each call's summary and actual result as an expandable object/array tree, with execution logs and return values in separate sections for scripts. Output sections and the standalone log-viewing panel are removed. Short action notices preserve success/failure feedback, while diagnostic logs remain available to MCP tools and resources.

Script tools capture per-call `console.log/info/warn/error/debug` output, including logs before a failure, independently of **Print MCP logs**. Capture is isolated across concurrent and nested calls and stops when the script settles; global/project logs and logs from separately required modules are not collected. Use the injected `console` (also available as `env.console` in `run`/module exports). MCP responses retain their existing `data` shape and add optional `execution` metadata with context, duration, bounded/redacted logs, and an omitted-entry count. Recent Activity preserves result hierarchy and scalar values; large results and file/script bodies remain limited or omitted, with truncation notices.

The extension menu and native panel titles follow the Cocos Creator interface language. Panel controls, tool descriptions, status messages, prompts, and empty states support English and Chinese; open `Funplay > MCP Settings` to follow Creator or set a project-specific content-language override. MCP tool IDs and schemas remain in English so client integrations stay stable.

### 3. Configure Your AI Client

Use the built-in **MCP Client Config** section in the `Funplay > MCP Server` panel first.

Select your target client, click **One-Click Configure**, and the extension writes the recommended MCP config entry for you.

The MCP server name written to clients is:

```text
cocos-<project>-<hash>
```

For manual setup, replace the sample name and endpoint with the exact server name and full URL shown in the panel. Choose the entry for your client and edition. See [project setup and migration](docs/PROJECT_WORKFLOWS.md).

<details>
<summary>Claude Code</summary>

One-click setup uses [Claude Code local scope](https://code.claude.com/docs/en/mcp) under `projects[Git root].mcpServers` in `~/.claude.json`. Setting [`CLAUDE_CONFIG_DIR`](https://code.claude.com/docs/en/env-vars) changes the file to `$CLAUDE_CONFIG_DIR/.claude.json`. The example below shows a manual global entry.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "type": "http",
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>Cursor</summary>

One-click setup uses the [Cursor editor](https://cursor.com/docs/context/mcp) user file `~/.cursor/mcp.json`.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>GitHub Copilot</summary>

For [native Copilot in VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) or [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/overview), choose this entry. It writes `~/.copilot/mcp-config.json` or `$COPILOT_HOME/mcp-config.json`. New entries use `tools: ["*"]` to discover all exposed tools. Existing tool lists and client approval controls are preserved. Project Skills share `.github/skills` with VS Code.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "type": "http",
      "url": "http://127.0.0.1:8765/",
      "tools": ["*"]
    }
  }
}
```

</details>

<details>
<summary>VS Code / VS Code Insiders</summary>

Choose these entries for editor-managed local configuration. [VS Code Insiders](https://code.visualstudio.com/docs/configure/profiles) uses `Code - Insiders` in place of `Code` in the paths below. One-click setup writes the user-profile `mcp.json` using VS Code's `servers` format and preserves JSONC comments. It uses `~/Library/Application Support/Code/User` on macOS, `%APPDATA%/Code/User` on Windows, and `$XDG_CONFIG_HOME/Code/User` (default `~/.config/Code/User`) on Linux, with `VSCODE_PORTABLE` / `VSCODE_APPDATA` overrides. **Configure + Skills** installs project Skills in [`.github/skills`](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference).

```json
{
  "servers": {
    "funplay_cocos": {
      "type": "http",
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>TRAE IDE</summary>

One-click setup writes `<Cocos project>/.trae/mcp.json`, following [TRAE IDE project MCP configuration](https://docs.trae.cn/ide_add-mcp-servers). Open this Cocos folder in TRAE IDE and enable **Project MCP** in **Settings > MCP**. This target no longer writes `~/.trae/mcp.json`. **Configure + Skills** installs missing built-ins into [`.trae/skills`](https://docs.trae.cn/ide_skills).

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>TRAE CLI 2</summary>

The CLI uses [`.trae/traecli.toml` and `.trae/skills`](https://docs.trae.cn/cli_personal-settings) under the nearest Git root, falling back to the Cocos project directory. Review and trust the project in the CLI before checking the connection with [`/mcp`](https://docs.trae.cn/cli_mcp?lang=zh).

```toml
[mcp_servers.funplay_cocos]
url = "http://127.0.0.1:8765/"
```

</details>

<details>
<summary>Antigravity</summary>

One-click setup writes the active Cocos project's `.agents/mcp_config.json` using `mcpServers` and `serverUrl` for Streamable HTTP. Open this Cocos folder in Antigravity and reload its MCP configuration. **Configure + Skills** installs missing built-ins into `.agents/skills`, the project directory shared with Codex. [MCP configuration](https://antigravity.google/docs/mcp/) · [Project Skills](https://antigravity.google/docs/skills/)

```json
{
  "mcpServers": {
    "cocos-demo-012345": {
      "serverUrl": "http://127.0.0.1:8765/mcp/project/0123456789abcdef01234567/"
    }
  }
}
```

</details>

<details>
<summary>Pi (1.0+)</summary>

Select **Pi** under **Funplay > MCP Server**. One-click setup saves the project's Streamable HTTP URL in `.pi/mcp.json`. **Configure + Skills** installs missing built-ins into `.agents/skills`, shared with Codex and Antigravity. [Pi MCP configuration](https://docs.pi.dev/latest/mcp) · [Pi Skills](https://docs.pi.dev/latest/skills)

Start `pi` from the Cocos project directory and trust the project when prompted. In an already trusted session, run `/reload` and check `/mcp` for connection status.

```json
{
  "mcpServers": {
    "cocos-demo-012345": {
      "url": "http://127.0.0.1:8765/mcp/project/0123456789abcdef01234567/"
    }
  }
}
```

</details>

<details>
<summary>Kiro</summary>

One-click setup uses a local HTTP URL in [`~/.kiro/settings/mcp.json`](https://kiro.dev/docs/mcp/configuration/). **Configure + Skills** also installs missing built-ins in the project’s [`.kiro/skills`](https://kiro.dev/docs/skills/) directory.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>Qoder (international and CN editions)</summary>

The original Qoder entry is now **Qoder CLI / App**. If you previously used that entry for the IDE, run setup again with the matching IDE selected. All editions share the project’s [`.qoder/skills`](https://docs.qoder.com/extensions/skills) and write `mcpServers` only in the selected client’s file.

| Panel entry | Default user file | New entry fields |
|---|---|---|
| [Qoder IDE](https://docs.qoder.com/user-guide/chat/model-context-protocol) | `~/.qoder/mcp.json` | `url` |
| Qoder CN IDE | `~/.qoder-cn/mcp.json` | `url` |
| [Qoder CLI](https://docs.qoder.com/cli/settings-reference) / [App](https://docs.qoder.com/qoder/connectors) | `~/.qoder/settings.json` | `type: "http"`, `url` |
| [Qoder CN CLI](https://docs.qoder.cn/cli/settings-reference) | `~/.qoder-cn/settings.json` | `type: "http"`, `url` |

The international and CN CLIs use `QODER_CONFIG_DIR` and `QODERCN_CONFIG_DIR` respectively when set. IDE paths stay fixed.

For ordinary chat, [Qoder IDE Ask mode](https://docs.qoder.com/troubleshooting/mcp-common-issue) does not call MCP tools. For Cocos work, try [Lite](#lite) in Agent mode. [Qoder CLI](https://docs.qoder.com/cli/mcp-reference) enables lazy tool loading by default. Run `/mcp reload` after changing profiles.

</details>

<details>
<summary>Kimi Code</summary>

[Kimi Code](https://moonshotai.github.io/kimi-code/en/customization/mcp.html) uses `~/.kimi-code/mcp.json` or `$KIMI_CODE_HOME/mcp.json`. A URL alone selects HTTP. If a legacy entry specifies `transport: "sse"`, reconfigure it to switch to HTTP.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>Codex</summary>

One-click setup uses `$CODEX_HOME/config.toml`, defaulting to `~/.codex/config.toml`, following [Codex's configuration directory](https://learn.chatgpt.com/docs/config-file/config-advanced#config-and-state-locations). An empty `[mcp_servers]` parent followed by explicit server tables is supported; inline MCP tables still require manual editing.

```toml
[mcp_servers.funplay_cocos]
url = "http://127.0.0.1:8765/"
```

</details>

<details>
<summary>OpenCode</summary>

The global config lives in `$XDG_CONFIG_HOME/opencode/opencode.json` or `~/.config/opencode/opencode.json` on every platform (`opencode.jsonc` also works).

One-click configuration prefers an existing `opencode.jsonc`. It supports comments and trailing commas in either file, preserves unrelated settings and comments, and leaves malformed or ambiguous configurations unchanged.

Existing [OpenCode V2](https://opencode.ai/docs/mcp-servers) `mcp.servers` configurations keep that nested structure. New files use the flat `mcp` map below for V1 compatibility; the current [OpenCode schema](https://opencode.ai/config.json) also accepts that legacy form. Setup does not migrate custom timeout/authentication options between formats.

```json
{
  "mcp": {
    "funplay_cocos": {
      "type": "remote",
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>CodeBuddy IDE 4.x</summary>

This option keeps the [4.x project configuration](https://www.codebuddy.cn/docs/ide/release-notes/release-notes) in `<Cocos project>/.mcp.json`, preserving other servers, comments and trailing commas. Open that project directory in the IDE and approve the connection when prompted. Project Skills use `.codebuddy/skills`.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "type": "http",
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>WorkBuddy Code IDE 5+</summary>

[IDE 5.0 and later](https://www.workbuddy.cn/docs/ide/User-guide/MCP) use the user file `~/.codebuddy/mcp.json`. New entries specify `streamableHttp`. Existing URL-only HTTP entries are also recognized. The IDE shares the project’s [`.codebuddy/skills`](https://www.workbuddy.cn/docs/ide/Features/Skills) with 4.x.

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "type": "streamableHttp",
      "url": "http://127.0.0.1:8765/"
    }
  }
}
```

</details>

<details>
<summary>DeepSeek Harness (DSH)</summary>

Select **DeepSeek Harness (DSH)** in the MCP Server panel. Configure generates `<Cocos project>/.dsh/funplay-cocos-mcp.patch.json`, a JSON-formatted YAML overlay for the [official Cordis MCP client](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-client/README.md). It does not change `$DSH_HOME`, global/profile YAML, dependencies, credentials, or approval settings.

**The overlay is not auto-loaded.** Start DSH from the Cocos project directory using the exact command shown in the panel, or add its `--patch` argument to your existing DSH launch command. For example, with `dsh` installed:

```sh
dsh web --patch '/absolute/path/to/cocos-project/.dsh/funplay-cocos-mcp.patch.json'
```

When launching through npm, use `npx @deepseek-ai/dsh web --patch <the same absolute path>`. Other official profiles can use the same overlay through `--patch`; third-party desktop launchers may require their own launch configuration. Keep Cocos and its MCP server running. The generated overlay uses the project's actual server name and URL, not the legacy example name/port.

**Configure + Skills** also installs missing built-ins under `<nearest Git root>/.dsh/skills`, or under the Cocos project when no Git root exists, following [DSH's filesystem Skills provider](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.md). Existing copies remain protected and can be reviewed in Project Skills. Multiple Cocos projects inside one Git repository share that Skills root but have separate MCP overlays.

</details>

### Optional: npm stdio Wrapper

If your MCP client prefers a local `stdio` command, install the npm wrapper after starting the Cocos editor server:

```bash
npm install -g funplay-cocos-mcp
```

Example MCP client entry:

```json
{
  "mcpServers": {
    "funplay_cocos": {
      "command": "funplay-cocos-mcp",
      "env": {
        "FUNPLAY_COCOS_MCP_URL": "http://127.0.0.1:8765/"
      }
    }
  }
}
```

The wrapper bridges stdio MCP traffic to the embedded Cocos HTTP endpoint. You can also run it with `npx funplay-cocos-mcp --url http://127.0.0.1:8765/`.

The stdio transport supports standard newline-delimited UTF-8 JSON-RPC messages (NDJSON). The wrapper also accepts the existing `Content-Length` framing and writes responses using the same framing as the incoming message.

### 4. Verify the Connection

Open your AI client and try a few safe requests first:

- "Call `get_project_info` and summarize the current Cocos project."
- "Read `cocos://project/context` and tell me the editor status."
- "Use `execute_javascript` with `context: \"scene\"` to return the active scene name."
- "Use `execute_javascript` with `context: \"editor\"` to return the project path."

If these work, the MCP server, resources, prompts, and primary execution tool are connected correctly.

For local transport debugging, the panel can copy these commands, or you can run them directly:

```bash
curl http://127.0.0.1:8765/health
curl http://127.0.0.1:8765/tools
```

### 5. Start Building

Try a higher-level prompt in your AI client:

> Create a login page UI in the current Cocos scene with account/password fields, a login button, and a guest-login button. Use `execute_javascript` first, inspect the hierarchy, then capture a screenshot.

## Before You Start

- This extension is **Editor-only**. It is meant to automate Cocos Creator, not to add runtime dependencies to your final game build.
- New projects use a project-derived port. The MCP Server dashboard shows the exact endpoint and supports pinning a fixed port.
- If the configured port is busy, the server automatically falls back to the next available port and the panel/client config use the actual running port.
- `GET /health` and `GET /tools` are read-only debug endpoints for quick local checks outside an MCP client.
- The default `core` profile exposes 42 tools. Choose [Lite](#lite) for a smaller tool list, `full` for all 109 tools or `custom` to adjust categories and individual tools.
- The panel checks GitHub releases automatically and also supports manual checks.
- One-click update downloads the GitHub Release zip, verifies `SHA256SUMS.txt`, backs up the current extension, replaces the package files, and reloads the extension when the Cocos package API supports it. If reload is unavailable, restart Cocos Creator after installation. Git worktree and symlink installs are intentionally left to manual `git pull` or package replacement.
- **Install for All Projects** uses the same release and SHA256 verification flow, targets the active Creator version's managed global directory, then asks Creator to scan and register the package. It preserves an active project copy instead of switching packages underneath an open settings window; the global copy is enabled immediately when no project copy is active, or on the next project open otherwise.
- **Project Skills** manages the built-in `funplay-cocos-mcp-workflow` and `funplay-cocos-ui-composition` skills plus custom skills for all one-click clients. Workflow v5 covers on-demand calls in Lite. The UI composition skill is v5 and covers splitting full-page designs into editable prefabs and checking fidelity by region. Version checks, diffs, backups, and restore include managed references, and user-owned reference files are protected. Codex, Antigravity, and Pi share `.agents/skills`. Codex and Antigravity can migrate their legacy built-ins while retaining the original files.
- Streamable HTTP responses follow the MCP transport requirements for `Accept`, `MCP-Protocol-Version`, JSON-RPC notifications/responses, and optional `Mcp-Session-Id` sessions.
- Tool listings include MCP `outputSchema` and `annotations`; structured tool results use a standard envelope with `ok`, `tool`, `callId`, `summary`, `data`, and follow-up `refs`.
- `execute_javascript` safety checks are enabled by default. They block obvious risky filesystem and shell patterns such as delete/truncate calls, raw writable streams, path traversal, user/system absolute paths, and `child_process`. This is a guardrail, not a full sandbox; a call can explicitly pass `safety_checks: false` when you have reviewed the risk.
- All exposed MCP tools execute directly. There is no extra approval toggle inside the Cocos extension.
- File tools and `cocos://asset/path/...` resources are restricted to the active Cocos project root.
- The recommended workflow is `execute_javascript` first, then focused helper tools for screenshots, diagnostics, assets, and inspection.
- If you change the server port or tool exposure in the panel, the extension saves the config and restarts the server when needed.

## Why This Project

- **`execute_javascript` First** — One high-flexibility JavaScript tool can orchestrate scene/runtime work and editor-side automation without flooding AI clients with too many narrow tool calls
- **Embedded Cocos Extension** — No separate Python daemon or external bridge process is required for the Cocos-side plugin
- **One-Click Client Configuration** — Configure Claude Code, Cursor, Codex, VS Code, VS Code Insiders, GitHub Copilot, TRAE IDE, TRAE CLI 2, Antigravity, Pi (1.0+), Kiro, Qoder (international and CN), Kimi Code, OpenCode, CodeBuddy IDE 4.x, or WorkBuddy Code IDE 5+. Generate a DSH overlay with an explicit `--patch` launch command.
- **Project Context Built In** — Exposes live project, scene, selection, script diagnostics, logs, and interaction-history resources
- **Tool profiles** — Start with `core`, discover tools on demand with `lite`, or list all tools with `full`. Save your own selection by category or tool.
- **Visual Validation** — Scene/editor/preview screenshots and input simulation help AI verify UI and gameplay changes

## Highlights

- **109 Built-in Tools** — Scene hierarchy, editor state, selection workflows, prefabs, assets, asset dependencies, project instructions, UI creation, components, files, logs, script diagnostics, screenshots, runtime control, build/preview helpers, editor preferences, event binding, and input simulation
- **Primary Unified Tool** — `execute_javascript` supports both `scene` and `editor` contexts
- **Resources & Prompts** — Live project/log resources plus reusable workflows like script fixing, scene validation, and playable prototype creation
- **Cocos Panel UI** — A compact `Funplay > MCP Server` dashboard plus focused Tool Exposure, MCP Settings, and Project Skills windows for larger workflows
- **Screenshot and Input Support** — Capture editor/scene/game/preview screenshots and send Electron-level mouse/keyboard events; mouse clicks/drags can use exact PNG pixels with a fresh screenshot `captureId`
- **Vendor Agnostic** — Works with any AI client that supports MCP over HTTP JSON-RPC

## Relationship to Funplay MCP for Unity

Funplay MCP for Cocos follows the same design principles as Funplay MCP for Unity, adapted to Cocos Creator's JavaScript/TypeScript editor environment.

| Area | Funplay MCP for Cocos | Funplay MCP for Unity |
|------|------------------------|------------------------|
| Editor integration | Cocos Creator extension | Unity Editor package |
| Embedded server | Built-in HTTP MCP server | Built-in HTTP MCP server |
| Primary execution tool | `execute_javascript` | `execute_code` |
| Primary language | JavaScript in scene/editor contexts | C# in Unity editor/runtime contexts |
| Default profile | `core` with 42 tools | `core` focused tool profile |
| Full profile | 109 tools plus `custom` exposure | 79 tools |
| Client setup | One-click config panel | One-click config window |

## MCP Capabilities

The current package exposes four capability layers:

- **Tools** — 42 tools in `core`, 3 entry points in [Lite](#lite), 109 tools in `full`, plus `custom` rules and saved tool profiles
- **Primary execution** — `execute_javascript` for scene/runtime and editor/browser automation
- **Prompts** — `fix_script_errors`, `create_playable_prototype`, `scene_validation`, and `auto_wire_scene`, plus parameterized project workflows loaded from `mcp-prompts/*.md`. See [project isolation, Skills and workflow setup](docs/PROJECT_WORKFLOWS.md).
- **Resources** — project context, scene summaries, current selection, script diagnostics, asset selection, logs, and MCP interaction history

For the generated tool reference, including categories, profiles, and read/mutation hints, see [docs/TOOLS.md](./docs/TOOLS.md).

The default `core` set includes `execute_javascript`, `execute_scene_script`, `execute_editor_script`, `get_editor_state`, `get_tool_catalog`, `check_for_updates`, `get_selection`, `list_project_instructions`, `read_project_instruction`, `set_selection`, `get_project_info`, `get_build_config`, `build_project`, `get_build_status`, `save_build_config`, `get_preview_mode`, `create_scene`, `get_scene_info`, `get_hierarchy`, `list_scenes`, `open_scene`, `inspect_prefab`, `validate_prefab_references`, `inspect_prefab_instance`, `list_assets`, `inspect_asset`, `inspect_asset_dependencies`, `validate_asset_dependencies`, `open_asset`, `select_asset`, `run_script_diagnostics`, `get_recent_logs`, `search_project_logs`, `clear_logs`, `validate_scene`, `get_performance_snapshot`, `get_script_diagnostic_context`, `get_runtime_state`, `capture_editor_screenshot`, `capture_scene_screenshot`, `capture_preview_screenshot`, and `list_editor_windows`.

### Lite

For local models with limited context, select `lite` in **Funplay → Tool Exposure**, then reconnect your MCP client or start a fresh session. This applies to all clients of this project. You can also set `"toolProfile": "lite"` or `COCOS_MCP_PROFILE=lite`. The default remains `core`.

Lite lists three entries in `tools/list` by default. The panel estimates about 400 tokens for these definitions versus 6,100 for Core. Actual usage depends on the client, model and search results.

1. `get_editor_state` gives a quick overview. Disabling it also removes this entry.
2. Use `search_tools` with `{"query":"get_scene_info"}` to get that tool's input schema, or search by English or Chinese keywords. The optional `limit` is 1–5 and defaults to 3.
3. Use `call_tool` with `{"name":"get_scene_info","arguments":{}}` to inspect the scene. For clients that cannot pass nested objects, replace `arguments` with `argumentsJson` containing a JSON object string.

Lite searches and runs only enabled tools. It starts with Core and respects the same category and tool settings, with exclusions taking priority. Enable any extra tools you need in **Tool Exposure**. **Review the target and arguments before approving `call_tool`**. A blanket approval may also allow writes and script execution. For writes through legacy URLs, put the verified `expected_context` alongside `name`, outside the nested arguments.

### Creator builds

In an open Creator project with a saved scene, call `build_project` with a platform such as `web-desktop` to start a native build without opening the Builder panel. Use an existing task ID or a project-local Creator build JSON file as a configuration source. Pass overrides such as `debug`, `startScene`, `scenes`, `buildPath`, `outputName`, and platform settings under `packages` in `options`. `get_build_config` previews the effective options.

Creator adds the build to the project's Builder task list. Poll `get_build_status` with the returned `taskId` for progress, output and failure details. Builds from saved task options use a numbered folder when the original output already exists. To replace an existing output, pass `overwriteOutput: true`.

Use `save_build_config` with an existing `taskId` to save changes for the next build and edit them in the Builder panel. Saving preserves the last build result and marks the task as having pending configuration changes.

### Preview Modes

Creator 3.8.x preview automation uses the same modes and editor APIs as the built-in preview toolbar:

| Mode | Behavior |
|------|----------|
| `browser` | Opens the scene in the system browser; `get_preview_mode` and `run_project_preview` return same-host and network preview URLs when available. |
| `gameView` | Starts the scene inside Cocos Creator's Game View. |
| `simulator` | Starts the scene in the native simulator. |

Use `get_preview_mode` to inspect the active mode, `set_preview_mode` to switch it, and `run_project_preview` to start it. `run_project_preview` still accepts `platform` as a deprecated alias for `mode`.

Game View starts through the native preview toolbar so its manual Pause/Resume buttons remain usable. Repeated starts leave an existing preview running (including its paused state). `pause_runtime` and `resume_runtime` control that same Game View preview and are idempotent; they require a running Game View and do not control browser/simulator previews or the edit-scene director. Switching away from Game View stops it through the toolbar first; rejected operations report an error instead of claiming success.

Enable these control tools in `full` or a custom tool profile. When scripting, prefer them over directly calling `scene.editor-preview-set-play`, which bypasses toolbar synchronization.

`get_runtime_state` (also used by `validate_scene`) reports `scope: "gameView"`, actual `running`/`paused` values, `busy`, and `toolbarSynchronized`. It no longer presents edit-scene frame/time-scale counters as preview state; those remain in `get_performance_snapshot.runtime` with `scope: "editScene"`. `set_time_scale` continues to affect only the edit scene. Preview controls require a compatible, ready Creator main-window toolbar; an unavailable toolbar produces an explicit error.

Browser preview results distinguish same-host automation from LAN access:

| Field | Meaning |
|-------|---------|
| `url` / `localUrl` | Loopback URL intended for an MCP client or browser running on the same computer as Cocos Creator. |
| `networkUrl` | Original non-loopback URL for another device on the same network; empty when Creator reports a loopback or wildcard host. |
| `reportedUrl` | Exact URL string reported by Cocos Creator before normalization. |
| `urlWarning` | Non-empty only when the reported value cannot be normalized as an absolute HTTP(S) URL. |

## Built-in Resources

| Resource | Description |
|----------|-------------|
| `cocos://project/context` | Full project and editor context |
| `cocos://project/summary` | Short project summary |
| `cocos://scene/active` | Active scene snapshot |
| `cocos://scene/current` | Alias for the current scene |
| `cocos://selection/current` | Current editor selection |
| `cocos://selection/asset` | Current selected asset |
| `cocos://errors/scripts` | Script diagnostics |
| `cocos://logs/editor` | Recent MCP runtime logs and tool interactions |
| `cocos://logs/project` | Recent tails from common project log files |
| `cocos://mcp/interactions` | Recent MCP interaction history |

## Built-in Tools

Funplay MCP for Cocos currently ships with **109 tool functions** in the `full` profile:

| Category | Tools |
|----------|-------|
| **Script Execution** | `execute_javascript`, `execute_scene_script`, `execute_editor_script` |
| **Editor State** | `get_editor_state`, `get_tool_catalog`, `check_for_updates`, `get_selection`, `set_selection`, `get_editor_selection` |
| **Project Instructions** | `list_project_instructions`, `read_project_instruction`, `write_project_instruction`, `create_project_skill`, `create_cocos_mcp_project_skill` |
| **Project & Scene** | `get_project_info`, `get_scene_info`, `get_hierarchy`, `find_nodes`, `inspect_node`, `list_scenes`, `open_scene`, `run_scene_asset` |
| **Node Editing** | `create_node`, `delete_node`, `set_node_transform` |
| **Assets & Prefabs** | `list_assets`, `inspect_asset`, `inspect_asset_dependencies`, `validate_asset_dependencies`, `check_asset_ready`, `open_asset`, `select_asset`, `delete_asset`, `list_prefabs`, `inspect_prefab`, `validate_prefab_references`, `duplicate_prefab`, `edit_prefab_json`, `create_prefab_from_node`, `create_prefab_instance`, `inspect_prefab_instance`, `apply_prefab_instance`, `revert_prefab_instance`, `instantiate_prefab` |
| **Components** | `list_components`, `inspect_component`, `add_component`, `remove_component`, `set_component_property`, `reset_component_property` |
| **UI** | `create_canvas`, `create_label`, `create_button`, `create_sprite` |
| **Camera** | `list_cameras`, `create_camera`, `set_camera_properties` |
| **Animation** | `list_animations`, `add_animation_clip`, `play_animation`, `stop_animation` |
| **Files** | `read_file`, `get_file_snippet`, `write_file`, `replace_in_file`, `search_files`, `list_directory`, `exists`, `refresh_assets` |
| **Diagnostics & Logs** | `run_script_diagnostics`, `get_script_diagnostic_context`, `get_recent_logs`, `search_project_logs`, `clear_logs`, `validate_scene`, `get_performance_snapshot` |
| **Build & Editor** | `get_build_config`, `build_project`, `get_build_status`, `save_build_config`, `get_preview_mode`, `set_preview_mode`, `open_build_panel`, `run_project_preview`, `save_current_scene`, `get_editor_preference`, `set_editor_preference`, `broadcast_editor_message` |
| **Runtime** | `get_runtime_state`, `pause_runtime`, `resume_runtime`, `set_time_scale` |
| **Interaction & Events** | `emit_node_event`, `simulate_button_click`, `list_button_click_events`, `bind_button_click_event`, `invoke_component_method`, `simulate_mouse_click`, `simulate_mouse_drag`, `simulate_key_press`, `simulate_key_combo`, `simulate_preview_input` |
| **Screenshots & Windows** | `capture_desktop_screenshot`, `capture_editor_screenshot`, `capture_scene_screenshot`, `capture_game_screenshot`, `capture_preview_screenshot`, `list_editor_windows` |

### Calling component methods

`invoke_component_method` passes arguments by position. Use `"args": ["start", "001"]` for literal strings. For numbers, booleans, objects or nested arrays, use `"argsJson": "[42,true,{\"x\":1}]"` to preserve types in clients that validate input schemas, including Gemini. Supply only one field, or omit both for a method with no arguments.

## Primary Tool Examples

### Scene Context

```json
{
  "context": "scene",
  "code": "return { sceneName: scene.name, rootCount: scene.children.length };",
  "args": {}
}
```

### Editor Context

```json
{
  "context": "editor",
  "code": "return { projectPath: context.projectPath, toolCount: helpers.listTools().length };",
  "args": {}
}
```

Editor-context scripts receive `Editor`, `fs`, `path`, `os`, `require`, `context`, `args`, and helper functions such as `helpers.getStatus()`, `helpers.listTools()`, `helpers.readResource(uri)`, `helpers.callTool(name, args)`, and `helpers.configureClient(targetId)`.

## Optional Configuration

Place `funplay-cocos-mcp.config.json` in the Cocos project root:

```json
{
  "host": "127.0.0.1",
  "port": 8765,
  "toolProfile": "core",
  "enabledToolCategories": [],
  "disabledToolCategories": [],
  "enabledTools": [],
  "disabledTools": [],
  "enableSessions": false,
  "enableConsoleLogging": true,
  "executeJavascriptSafetyChecks": true,
  "autostart": true,
  "maxInteractionLogEntries": 50,
  "activeToolProfileName": "",
  "savedToolProfiles": []
}
```

Environment variables are also supported:

- `COCOS_MCP_HOST`
- `COCOS_MCP_PORT`
- `COCOS_MCP_PROFILE`

If a configured Host is unavailable (for example, a stopped WSL adapter), only
the MCP listener stops; the extension and its panels remain available. Open
**Funplay > MCP Server**, edit **Server Host**, and click **Apply Host**. Use
`127.0.0.1` for same-machine access. Applying the address retries startup when
MCP is enabled; otherwise use **Enable MCP Server** or **Restart** when ready.
The panel retains the startup error until a successful start. No address is
silently substituted and existing configuration is not rewritten at startup.
`COCOS_MCP_HOST` takes priority over the project file; if set, change that
environment variable and restart Creator instead. Network/wildcard addresses
can expose unauthenticated editor access: use only on a trusted network and
reconfigure MCP clients after changing the address.

Both `"toolProfile": "custom"` and `"toolProfile": "lite"` start from the `core` set. Each adds `enabledToolCategories` / `enabledTools` and removes `disabledToolCategories` / `disabledTools`. The panel can save these exposure settings as named `savedToolProfiles` for quick restore or sharing. `enableSessions` is off by default because this server does not need cross-request client state for normal editor automation.

`enableConsoleLogging` defaults to `true`. Turn it off in **MCP Settings > Console Logs > Print MCP logs** to stop the extension and HTTP server from printing MCP information, warnings, and errors to the Cocos console. It takes effect immediately, persists per project, and does not restart MCP, clear history, mute project-script logs, or change stdio protocol output.

## v0.7.0: project-bound connections and frame-paced input

New generated MCP URLs use `http://127.0.0.1:<port>/mcp/project/<project-id>/`.
Existing pinned ports are preserved. Independently compare
`initialize.funplay.context.project_path` and `project_id` with your intended project
before writing. Legacy `/` and `/mcp` endpoints remain readable, but mutations need
the verified `expected_context` token, either in tool arguments or
`params._meta.expected_context`. A scoped URL binds the project; an explicit token
also pins the extension/Editor lifetime. Reinitializing an arbitrary responding
server is not proof that it is the intended project. This is routing protection,
not authentication.

For old configurations, use the existing connection/Skills notice to reconfigure,
then reconnect/restart your MCP client. Migration preserves unrelated entries,
custom headers/timeouts, historical shared entries and locally edited Skills.
Unreadable or unverified configurations require review instead of an automatic rewrite.

The Full-profile `simulate_mouse_drag` keeps legacy `steps`/`stepDelayMs` by default.
For a new calibrated gesture, explicitly use:

```json
{
  "timing": "frame-paced",
  "coordinateSpace": "image-pixels",
  "captureId": "<fresh screenshot captureId>",
  "requestKey": "drag-test-001",
  "startX": 100, "startY": 100, "endX": 300, "endY": 200,
  "durationMs": 600, "pressHoldMs": 100, "endHoldMs": 100,
  "waitMs": 1200
}
```

Measure coordinates from that exact PNG. A running response is only an
acknowledgment. Query the same tool with `action: "status"` and its `jobId` or
`requestKey`; cancel with `action: "cancel"`, without coordinates. Retained
identical starts recover their original receipt rather than replaying. Only the
latest 32 receipts are retained, not across eviction or Editor reload. Missing
receipts require state inspection before any new gesture. `simulate_preview_input`
supports the same fields in drag mode, with separate receipt ownership and tool exposure.

Frames come from the target Electron renderer, not a verified native Game View
engine Update loop. Receipts explicitly report `nativeGameUpdateVerified: false`
and `businessOutcomeVerified: false`. Game View pause/stop is checked separately.
Focus loss, stale geometry, stalled frames or cancellation interrupt input and
attempt only the owned release. Failed release keeps that window locked until
explicit cleanup succeeds. No project input/background policies are changed.

Legacy-coordinate clicks/drags and calibrated input with legacy timing also
attempt owned release after interrupted dispatch. If release fails, the result
reports uncertain delivery and the window remains locked. Stop/restart MCP to
retry that release cleanup; do not replay the gesture without inspecting the
actual state. Shutdown also cancels suspended legacy mouse gestures.

## Architecture

```text
Cocos Creator Extension
    ├─ browser.js
    │   ├─ Embedded HTTP MCP Server
    │   ├─ Tool Registry
    │   ├─ Resource Provider
    │   ├─ Prompt Provider
    │   └─ One-Click Client Configuration
    ├─ scene.js
    │   └─ Scene/runtime execution bridge
    ├─ panel/index.js
    │   └─ Minimal MCP Server dashboard
    ├─ panel/tool-exposure.js, panel/settings.js, panel/project-skills.js
    │   └─ Focused maintenance windows
    └─ lib/
        ├─ assets, diagnostics, screenshots, input
        ├─ tool-profiles, javascript-safety
        ├─ tools/
        │   ├─ files
        │   ├─ assets-advanced
        │   ├─ cocos-project
        │   └─ scene-events
        └─ server, resources, prompts, tool registry
```

The server speaks MCP-style HTTP JSON-RPC 2.0 and supports tools, resources, resource templates, prompts, health checks, and a read-only `/tools` debug endpoint.

## Development

Run checks before publishing changes:

```bash
npm run check
npm test
npm run docs:check
npm run release:check
npm run pack:dry-run
```

Regenerate the tool reference after changing `lib/tool-registry.js`:

```bash
npm run docs:generate
```

To generate a GitHub Release-ready extension package:

```bash
npm run release:package
```

The package is written to `releases/<version>/` with a zip, manifest, generated release notes, checksum file, and release README. Upload all five files so the public checksums can be verified. See [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md) and [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md) for the full process.

Validate MCP Registry metadata before publishing:

```bash
npm run registry:validate
```

## License

MIT License. See [LICENSE](./LICENSE).
