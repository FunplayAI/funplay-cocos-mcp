<p align="center">
  <h1 align="center">Funplay MCP for Cocos</h1>
  <p align="center">
    <strong>嵌入 Cocos Creator 编辑器的 MCP Server</strong>
  </p>
  <p align="center">
    <a href="#"><img src="https://img.shields.io/badge/Cocos%20Creator-3.8%2B-blue" alt="Cocos Creator 3.8+"></a>
    <a href="#"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
    <a href="#"><img src="https://img.shields.io/badge/MCP-Compatible-green" alt="MCP Compatible"></a>
    <a href="#"><img src="https://img.shields.io/badge/Platform-Editor%20Only-orange" alt="Editor Only"></a>
    <a href="https://store.cocos.com/app/detail/8913"><img src="https://img.shields.io/badge/Cocos%20Store-Install-brightgreen" alt="Install from Cocos Store"></a>
  </p>
  <p align="center">
    中文 | <a href="./README.md">English</a>
  </p>
</p>

> 如果这个项目对你有帮助，欢迎顺手点一个 Star。它能帮助更多 Cocos 开发者发现项目，也能支持后续持续维护。

交流或问题反馈欢迎加入 QQ 群：**1108522331**。打开 **Funplay > 联系反馈**，可以查看作者邮箱并复制邮箱或群号。

---

Funplay MCP for Cocos 是一个采用 MIT 协议的 Cocos Creator 扩展，它把 HTTP MCP Server 直接嵌入编辑器，让 Claude Code、Cursor、Codex、GitHub Copilot、VS Code、TRAE、Antigravity、Pi、Kiro、Qoder、Kimi Code、OpenCode、CodeBuddy、WorkBuddy Code、DeepSeek Harness（DSH）等 AI 助手可以直接检查和操作正在运行的 Cocos 项目。

这个项目延续 Funplay MCP for Unity 的产品方向：默认工具面保持聚焦，提供一键客户端配置，并围绕一个高灵活度主执行工具组织工作流。

在 Cocos 里，主工具是 `execute_javascript`：

- `context: "scene"` 在当前 Cocos 场景/运行态上下文执行 JavaScript
- `context: "editor"` 在 Cocos 编辑器/browser 上下文执行 JavaScript

> *“在当前场景里创建一个登录页 UI，包含账号/密码输入框和登录按钮。”*
>
> AI 助手可以调用 `execute_javascript`，在当前 Canvas 下生成 UI 层级，挂载 Cocos 组件，检查层级，并截图验证效果。

## 快速开始

如果你只想尽快连上，先做这三步：

- 把这个仓库安装为 Cocos Creator 扩展
- 打开 `Funplay > MCP Server`
- 使用内置的一键 MCP 客户端配置

### 1. 安装为 Cocos Creator 扩展

推荐安装方式：通过官方 [Cocos Store 页面](https://store.cocos.com/app/detail/8913) 安装到目标 Cocos Creator 项目。

如果要本地开发或使用未发布版本，可以把仓库 clone 或复制到 Cocos 项目的扩展目录：

```bash
cd /path/to/your-cocos-project
mkdir -p extensions
git clone https://github.com/FunplayAI/funplay-cocos-mcp.git extensions/funplay-cocos-mcp
```

然后重启 Cocos Creator，或在编辑器里重新加载扩展。

如果不想用 git 安装，可以从 GitHub Releases 下载 `Funplay.CocosMcp.v<version>.zip`，解压后把 `funplay-cocos-mcp` 目录移动到项目的 `extensions/` 目录。

#### 为所有项目安装（推荐）

先在任意一个项目中安装并打开扩展，然后进入 `Funplay > MCP Settings`，在“所有项目”区域点击 **为所有项目安装**。扩展会下载最新 GitHub Release、校验 `SHA256SUMS.txt`，再安装到当前 Cocos Creator 版本管理的全局扩展目录：

- macOS / Linux：`~/.CocosCreator/builtin-extensions/<Creator 版本>/funplay-cocos-mcp`
- Windows：`%USERPROFILE%\.CocosCreator\builtin-extensions\<Creator 版本>\funplay-cocos-mcp`

安装完成后，扩展会让 Cocos Creator 立即扫描并注册这份全局副本。之后由同一 Creator 版本打开或新建的项目都会自动加载它，MCP Server 仍默认自动启动；如果当前已打开项目的项目副本优先，请重新打开项目。不会向每个项目的 `extensions/` 目录重复复制文件。

Cocos Creator 会按版本隔离全局扩展。如果同时使用多个 Creator 版本，需要在每个版本中分别执行一次“为所有项目安装”。

为了避免覆盖开发代码，安装过程不会删除当前项目副本。如果当前项目同时存在同名扩展，设置窗口会显示重复安装提示；确认全局副本正常工作后，请移除或禁用项目副本，避免扩展冲突。

### 2. 启动 MCP Server

打开编辑器菜单：

```text
Funplay > MCP Server
```

新项目会获得 `20000–29999` 范围内的稳定项目独立端口。已有配置保留原来的固定端口（包括 `8765`）。请使用 MCP Server 面板显示的实际 URL；如果当前使用临时回退端口，请先点击“固定当前端口”或“使用项目独立端口”，再配置客户端。

如果配置端口已被占用，扩展会先检查已有 listener 是否属于同一个 Cocos 项目；同项目 listener 会被安全复用，无关 listener 才会自动回退到下一个可用本地端口。

面板刻意保持精简：

- 启用或停用 MCP Server
- 打开聚焦的 Tool Exposure、MCP Settings 和 Project Skills 子窗口
- 自动检查当前安装版本是否落后于 GitHub 最新 Release
- 从面板打开 Release 页面，或安装已校验的 Release 包
- 一键安装到 Cocos Creator 全局扩展目录，让已有项目和新项目自动可用
- 一键配置 AI 客户端，并随目标客户端预览对应配置
- 把高级工具 profile 编辑、传输设置和安装管理从主窗口拆出去
- 自动跟随 Cocos Creator 的界面语言，或在 MCP Settings 中为项目指定中文/英文
- 在设置中关闭“打印 MCP 日志”，停止控制台刷屏，同时保留最近活动和内部诊断记录

各管理页面统一标题、对齐控件和轻量分区。Tool Exposure 按分类管理工具开关；Project Skills 突出可用操作，将文件路径和备份信息折叠收纳。“最近活动”显示每次调用的摘要和真实结果，对象、数组按层级展开；脚本调用分开展示执行日志与返回值。各页“输出”与独立日志查看窗口仍保持移除。操作后显示简短成功/失败提示，底层诊断记录仍可通过 MCP 工具和资源读取。

脚本工具按次采集 `console.log/info/warn/error/debug` 输出，失败前的日志也会保留，不受“打印 MCP 日志”开关影响。并发、嵌套调用的日志相互隔离，脚本完成后停止采集；不混入全局/项目日志或单独 require 的模块内部日志。使用脚本中注入的 `console`（`run`/模块导出函数也可通过 `env.console` 使用）。MCP 响应保持原有 `data` 结构，新增可选的 `execution` 信息，包含执行上下文、耗时、已限量并脱敏的日志及省略条数。最近活动保留结果层级和标量值；大结果及文件/脚本正文仍限量或省略，并显示截断提示。

扩展菜单和原生窗口标题会跟随 Cocos Creator 的界面语言。窗口内的控件、工具描述、状态提示、确认信息和空状态支持中文与英文；打开 `Funplay > MCP Settings` 可以跟随 Creator，也可以为当前项目固定内容语言。MCP 工具 ID 和 schema 保持英文，确保客户端集成稳定。

### 3. 配置 AI 客户端

优先使用 `Funplay > MCP Server` 面板里的 **MCP Client Config** 区域。

选择目标客户端，点击 **One-Click Configure**，扩展会直接写入推荐的 MCP 配置项。

写入客户端的 MCP server 名称是：

```text
cocos-<project>-<hash>
```

手动配置时，请将示例中的旧名称 `funplay_cocos` 和地址替换为面板显示的名称及完整 URL。每次只需选择实际使用的客户端和版本。详见[配置与迁移说明](docs/PROJECT_WORKFLOWS.md)。

<details>
<summary>Claude Code</summary>

一键配置使用 [Claude Code 的本地作用域](https://code.claude.com/docs/en/mcp)，默认写入 `~/.claude.json` 的 `projects[Git 根目录].mcpServers`。设置 [`CLAUDE_CONFIG_DIR`](https://code.claude.com/docs/en/env-vars) 后，文件为 `$CLAUDE_CONFIG_DIR/.claude.json`。下面是手动配置时的全局示例。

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

一键配置使用 [Cursor 编辑器](https://cursor.com/docs/context/mcp)的用户级 `~/.cursor/mcp.json`。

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

使用 [VS Code 中的原生 Copilot](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) 或 [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/overview) 时选此项。写入 `~/.copilot/mcp-config.json` 或 `$COPILOT_HOME/mcp-config.json`。新条目的 `tools: ["*"]` 允许发现全部已开放工具，仍遵循客户端审批设置。已有工具清单会保留。与 VS Code 共用项目的 `.github/skills`。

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

这两项适用于编辑器管理的本地配置。[VS Code Insiders](https://code.visualstudio.com/docs/configure/profiles) 将下列路径中的 `Code` 改为 `Code - Insiders`。一键配置使用 VS Code 用户配置目录的 `mcp.json` 和 `servers` 格式，并保留 JSONC 注释。macOS 使用 `~/Library/Application Support/Code/User`，Windows 使用 `%APPDATA%/Code/User`，Linux 使用 `$XDG_CONFIG_HOME/Code/User`（默认 `~/.config/Code/User`），同时支持 `VSCODE_PORTABLE` / `VSCODE_APPDATA` 覆盖。“配置 + Skills”会将项目 Skills 安装至 [`.github/skills`](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference)。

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

一键配置按 [TRAE IDE 官方项目 MCP 规则](https://docs.trae.cn/ide_add-mcp-servers)写入 `<Cocos 项目>/.trae/mcp.json`。请在 TRAE IDE 中打开此 Cocos 项目目录，并在“设置 > MCP”启用“项目级 MCP”。此目标不再写入 `~/.trae/mcp.json`。“配置 + Skills”会将缺失的内置 Skill 安装至 [`.trae/skills`](https://docs.trae.cn/ide_skills)。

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

CLI 使用最近 Git 仓库根目录下的 [`.trae/traecli.toml` 和 `.trae/skills`](https://docs.trae.cn/cli_personal-settings)，找不到仓库时使用 Cocos 项目目录。确认项目可信并在 CLI 中信任后，通过 [`/mcp`](https://docs.trae.cn/cli_mcp?lang=zh) 检查连接。

```toml
[mcp_servers.funplay_cocos]
url = "http://127.0.0.1:8765/"
```

</details>

<details>
<summary>Antigravity（反重力）</summary>

一键配置写入当前 Cocos 项目的 `.agents/mcp_config.json`，通过 `mcpServers` 下的 `serverUrl` 配置 Streamable HTTP。请在 Antigravity 中打开此 Cocos 项目并重新加载 MCP 配置。“配置 + Skills”会把缺失的内置 Skill 安装到与 Codex 共用的 `.agents/skills`。[MCP 配置文档](https://antigravity.google/docs/mcp/) · [项目 Skills 文档](https://antigravity.google/docs/skills/)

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
<summary>Pi（1.0 或更高版本）</summary>

在 **Funplay > MCP Server** 中选择 **Pi**。一键配置把项目专属的 Streamable HTTP 地址写入 `.pi/mcp.json`。“配置 + Skills”会把缺失的内置 Skill 安装到与 Codex、Antigravity 共用的 `.agents/skills`。[Pi MCP 配置](https://docs.pi.dev/latest/mcp) · [Pi Skills](https://docs.pi.dev/latest/skills)

在 Cocos 项目目录运行 `pi`，并按提示信任项目。已信任的会话可以执行 `/reload`，再用 `/mcp` 查看连接状态。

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

一键配置写入 [`~/.kiro/settings/mcp.json`](https://kiro.dev/docs/mcp/configuration/)，通过 `url` 连接本机服务。“配置 + Skills”还会将缺少的内置 Skill 安装至项目的 [`.kiro/skills`](https://kiro.dev/docs/skills/)。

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
<summary>Qoder 国际版与国内版（IDE、CLI、App）</summary>

请按实际使用的版本选择。原来的 Qoder 选项已更名为 **Qoder CLI / App**。如果之前用该选项配置过 IDE，请改选对应的 IDE 重新配置。所有版本共用项目 [`.qoder/skills`](https://docs.qoder.com/extensions/skills)，各自写入所选客户端配置的 `mcpServers`。

| 面板选项 | 默认用户配置 | 新条目字段 |
|---|---|---|
| [Qoder IDE](https://docs.qoder.com/zh/user-guide/chat/model-context-protocol) | `~/.qoder/mcp.json` | `url` |
| Qoder CN IDE | `~/.qoder-cn/mcp.json` | `url` |
| [Qoder CLI](https://docs.qoder.com/zh/cli/settings-reference) / [App](https://docs.qoder.com/zh/qoder/connectors) | `~/.qoder/settings.json` | `type: "http"`, `url` |
| [Qoder CN CLI](https://docs.qoder.cn/cli/settings-reference) | `~/.qoder-cn/settings.json` | `type: "http"`, `url` |

国际版和国内版 CLI 可分别用 `QODER_CONFIG_DIR` 和 `QODERCN_CONFIG_DIR` 覆盖配置目录。IDE 路径固定。

日常聊天可用 [Qoder IDE 的 Ask 模式](https://docs.qoder.com/zh/troubleshooting/mcp-common-issue)，该模式不调用 MCP 工具。需要操作 Cocos 时，可在 Agent 模式下搭配 [Lite](#lite)。[Qoder CLI](https://docs.qoder.com/zh/cli/mcp-reference) 默认开启工具懒加载，切换配置后可执行 `/mcp reload` 刷新工具列表。

</details>

<details>
<summary>Kimi Code</summary>

[Kimi Code](https://moonshotai.github.io/kimi-code/zh/customization/mcp.html) 使用 `~/.kimi-code/mcp.json` 或 `$KIMI_CODE_HOME/mcp.json`。仅填写 `url` 时使用 HTTP。若旧条目标有 `transport: "sse"`，请重新配置以切换到 HTTP。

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

一键配置遵循 [Codex 配置目录规则](https://learn.chatgpt.com/docs/config-file/config-advanced#config-and-state-locations)，使用 `$CODEX_HOME/config.toml`，默认是 `~/.codex/config.toml`。支持空的 `[mcp_servers]` 父表配合显式服务器子表；内联 MCP 表仍需手动编辑。

```toml
[mcp_servers.funplay_cocos]
url = "http://127.0.0.1:8765/"
```

</details>

<details>
<summary>OpenCode</summary>

全局配置位于所有平台的 `$XDG_CONFIG_HOME/opencode/opencode.json` 或 `~/.config/opencode/opencode.json`（`opencode.jsonc` 同样可用）。

一键配置优先使用已有的 `opencode.jsonc`，支持两种文件中的注释和尾逗号，保留其他设置及注释；遇到格式错误或存在歧义的配置时，不会覆盖原文件。

已有 [OpenCode V2](https://opencode.ai/docs/mcp-servers) 的 `mcp.servers` 配置会保持嵌套结构。新文件使用下方的平铺 `mcp` 格式以兼容 V1；当前 [OpenCode 配置 schema](https://opencode.ai/config.json) 仍接受此旧格式。工具不会在新旧格式之间迁移自定义超时或认证选项。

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

此选项保留 [4.x 项目级配置](https://www.codebuddy.cn/docs/ide/release-notes/release-notes)，写入 `<Cocos 项目>/.mcp.json`，保留其他服务器、注释及尾逗号。在 IDE 中打开该项目目录并按提示批准连接。项目 Skills 位于 `.codebuddy/skills`。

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

[IDE 5.0 及以上版本](https://www.workbuddy.cn/docs/ide/User-guide/MCP) 使用用户级 `~/.codebuddy/mcp.json`。新条目指定 `streamableHttp`，已有仅含 `url` 的 HTTP 条目也能识别。与 4.x 共用项目 [`.codebuddy/skills`](https://www.workbuddy.cn/docs/ide/Features/Skills)。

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
<summary>DeepSeek Harness（DSH）</summary>

在 MCP Server 面板选择 **DeepSeek Harness (DSH)**，点击配置会生成 `<Cocos 项目>/.dsh/funplay-cocos-mcp.patch.json`，这是供 [官方 Cordis MCP 客户端](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-client/README.md) 使用的 JSON 格式 YAML 覆盖层。不会修改 `$DSH_HOME`、全局或 profile YAML、依赖、凭据及审批设置。

**该文件不会自动加载。** 请在 Cocos 项目目录使用面板显示的完整命令启动 DSH，或将其中的 `--patch` 参数追加到原有 DSH 启动命令。例如已安装 `dsh` 时：

```sh
dsh web --patch '/absolute/path/to/cocos-project/.dsh/funplay-cocos-mcp.patch.json'
```

通过 npm 启动时使用 `npx @deepseek-ai/dsh web --patch <同一绝对路径>`。其他官方 profile 也可通过 `--patch` 使用此文件；第三方桌面启动器可能需要单独设置启动参数。请保持 Cocos 及其 MCP 服务运行。生成文件会使用当前项目实际的服务器名称与 URL，不沿用旧示例名称及端口。

“配置 + Skills”还会按 [DSH 文件系统 Skills 规范](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.md)，将缺少的内置 Skills 安装到 `<最近 Git 根目录>/.dsh/skills`；没有 Git 仓库时使用 Cocos 项目目录。已有文件保持不变，可在“项目 Skills”中检查更新。同一 Git 仓库中的多个 Cocos 项目共用 Skills 根目录，但各有独立 MCP 覆盖层。

</details>

### 可选：npm stdio Wrapper

如果 MCP 客户端更适合使用本地 `stdio` 命令，可以在启动 Cocos 编辑器内置服务后安装 npm wrapper：

```bash
npm install -g funplay-cocos-mcp
```

示例 MCP 客户端配置：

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

这个 wrapper 会把 stdio MCP 流量桥接到 Cocos 内置 HTTP endpoint。也可以直接运行 `npx funplay-cocos-mcp --url http://127.0.0.1:8765/`。

stdio 传输支持标准的换行分隔 UTF-8 JSON-RPC 消息（NDJSON）。wrapper 同时接受原有的 `Content-Length` 分帧格式，并使用与输入消息相同的分帧格式返回响应。

### 4. 验证连接

先在 AI 客户端里试几个安全请求：

- “调用 `get_project_info`，总结当前 Cocos 项目。”
- “读取 `cocos://project/context`，告诉我当前编辑器状态。”
- “用 `execute_javascript` 的 `context: \"scene\"` 返回当前场景名。”
- “用 `execute_javascript` 的 `context: \"editor\"` 返回项目路径。”

如果这些都正常返回，说明 MCP server、resources、prompts 和主执行工具已经连通。

如果要排查本地传输链路，面板可以直接复制下面的命令，也可以手动执行：

```bash
curl http://127.0.0.1:8765/health
curl http://127.0.0.1:8765/tools
```

### 5. 开始构建

可以在 AI 客户端里尝试：

> 在当前 Cocos 场景里创建一个登录页 UI，包含账号/密码输入框、登录按钮和游客登录按钮。优先使用 `execute_javascript`，创建后检查层级并截图验证。

## 开始前说明

- 这是一个 **仅限 Editor** 的扩展，用于自动化 Cocos Creator，不会给最终游戏包添加运行时依赖。
- 新项目使用稳定的项目独立端口；MCP Server 面板会显示实际地址，也支持固定端口。
- 如果配置端口被占用，服务会先通过项目身份识别同项目已有 listener；无法确认同项目时才会自动回退到下一个可用端口，面板与一键客户端配置会使用实际运行端口。
- `GET /health` 和 `GET /tools` 是只读调试端点，方便不用 MCP 客户端也能快速检查本地服务。
- 默认 `core` 开放 42 个工具。需要精简工具列表时可选 [Lite](#lite)，需要全部 109 个工具时可选 `full`，也可以用 `custom` 按分类或工具名增删。
- 面板会自动检查 GitHub Release，也支持手动检查。
- 一键更新会下载 GitHub Release zip，校验 `SHA256SUMS.txt`，备份当前扩展目录，替换插件文件，并在 Cocos package API 支持时 reload 扩展；如果当前 Cocos 版本没有可靠 reload 能力，安装后重启 Cocos Creator 即可。Git worktree 和 symlink 安装会保留为手动 `git pull` 或手动替换包，避免覆盖开发目录。
- “为所有项目安装”使用同一套 Release 与 SHA256 校验流程，目标是当前 Creator 版本管理的全局目录，并会请求 Creator 扫描和注册扩展。为了避免在设置窗口打开时切换扩展，它会保留正在运行的项目副本；没有项目副本时会立即启用全局副本，否则在下次打开项目时启用。
- **项目 Skills** 按客户端管理 `funplay-cocos-mcp-workflow`、`funplay-cocos-ui-composition` 和自定义 Skills，覆盖所有一键配置客户端。MCP 工作流技能 v5 增加了 Lite 按需调用指引。UI 组合技能 v5 涵盖整页效果图拆分、可编辑 Prefab 搭建和逐区保真验收。版本检测、差异、备份与恢复包含托管参考文件，用户自有参考文件受保护。Codex、Antigravity 和 Pi 共用 `.agents/skills`。Codex 和 Antigravity 迁移旧路径中的内置 Skill 时会保留原文件。
- Streamable HTTP 响应已补齐 MCP 传输层要求，包括 `Accept`、`MCP-Protocol-Version`、JSON-RPC notification/response，以及可选 `Mcp-Session-Id` session。
- 工具列表会包含 MCP `outputSchema` 和 `annotations`；结构化工具结果统一使用包含 `ok`、`tool`、`callId`、`summary`、`data`、`refs` 的标准 envelope。
- `execute_javascript` 安全检查默认开启，会拦截明显高风险的文件系统和 shell 模式，例如删除/截断调用、原始写入流、路径穿越、用户/系统绝对路径和 `child_process`。这是防护栏，不是完整沙箱；确认风险后可在单次调用中显式传入 `safety_checks: false`。
- 所有已暴露的 MCP 工具都会直接执行，Cocos 扩展里没有额外 approval 开关。
- 文件工具和 `cocos://asset/path/...` 资源默认只能访问当前 Cocos 项目根目录内的路径。
- 推荐工作流是优先使用 `execute_javascript`，再配合截图、诊断、资产、检查类工具。
- 如果在面板里修改端口或工具暴露模式，扩展会自动保存配置，并在需要时重启服务。

## 为什么做这个项目

- **`execute_javascript` 主工具优先** — 一个高灵活度 JavaScript 工具就能编排场景/运行态和编辑器自动化，避免 AI 客户端被大量细碎工具干扰
- **嵌入式 Cocos 扩展** — Cocos 侧不需要单独 Python 守护进程或外部 bridge
- **一键客户端配置** — 支持 Claude Code、Cursor、Codex、VS Code、VS Code Insiders、GitHub Copilot、TRAE IDE、TRAE CLI 2、Antigravity、Pi（1.0+）、Kiro、Qoder 国际版与国内版、Kimi Code、OpenCode、CodeBuddy IDE 4.x、WorkBuddy Code IDE 5+，并可生成 DSH 配置及 `--patch` 启动命令
- **内建项目上下文** — 直接暴露项目、场景、选择、脚本诊断、日志和交互历史资源
- **工具配置** — 默认使用 `core`，可选 `lite` 按需查找工具或 `full` 列出全部工具。支持按分类或工具名调整并保存自己的配置。
- **可视化验证** — 截图和输入模拟让 AI 能验证 UI 与玩法改动

## 核心特性

- **109 个内置工具** — 覆盖场景层级、编辑器状态、选择工作流、Prefab、资产、资产依赖、项目指令、UI 创建、组件、文件、日志、脚本诊断、截图、运行态控制、构建/预览辅助、编辑器偏好、事件绑定和输入模拟
- **统一主工具** — `execute_javascript` 同时支持 `scene` 和 `editor` 两种上下文
- **Resources 与 Prompts** — 实时项目/日志资源，以及脚本修复、场景验证、可玩原型等可复用工作流
- **Cocos 图形面板** — `Funplay > MCP Server` 是精简 Dashboard，并提供 Tool Exposure、MCP Settings、Project Skills 子窗口承载复杂工作流
- **截图与输入支持** — 支持编辑器/场景/Game/Preview 截图，以及 Electron 级鼠标键盘事件；鼠标点击和拖拽可绑定新截图的 `captureId`，使用实际 PNG 像素坐标
- **厂商无关** — 兼容任意支持 HTTP JSON-RPC MCP 的 AI 客户端

## 与 Funplay MCP for Unity 的关系

Funplay MCP for Cocos 延续 Funplay MCP for Unity 的设计原则，并针对 Cocos Creator 的 JavaScript/TypeScript 编辑器环境做了适配。

| 维度 | Funplay MCP for Cocos | Funplay MCP for Unity |
|------|------------------------|------------------------|
| 编辑器集成 | Cocos Creator 扩展 | Unity Editor 包 |
| 内置服务 | 内嵌 HTTP MCP Server | 内嵌 HTTP MCP Server |
| 主执行工具 | `execute_javascript` | `execute_code` |
| 主语言 | 场景/编辑器上下文中的 JavaScript | Unity 编辑器/运行态中的 C# |
| 默认工具集 | `core`，42 个工具 | 聚焦版 `core` 工具集 |
| 完整工具集 | 109 个工具，并支持 `custom` 暴露 | 79 个工具 |
| 客户端配置 | 一键配置面板 | 一键配置窗口 |

## MCP 能力结构

当前包提供四层能力：

- **Tools** — `core` 下 42 个工具，[Lite](#lite) 下 3 个入口，`full` 下 109 个工具，支持 `custom` 包含和排除规则及命名配置
- **Primary execution** — `execute_javascript` 用于场景/运行态和编辑器/browser 自动化
- **Prompts** — `fix_script_errors`、`create_playable_prototype`、`scene_validation`、`auto_wire_scene`，以及从 `mcp-prompts/*.md` 读取的带参数项目工作流。详见[项目隔离、Skills 与工作流配置](docs/PROJECT_WORKFLOWS.md)。
- **Resources** — 项目上下文、场景摘要、当前选择、脚本诊断、资产选择、日志和 MCP 交互历史

自动生成的工具参考文档见 [docs/TOOLS.md](./docs/TOOLS.md)，里面包含工具分类、profile 和读写/变更提示。

当前默认 `core` 工具集包含 `execute_javascript`、`execute_scene_script`、`execute_editor_script`、`get_editor_state`、`get_tool_catalog`、`check_for_updates`、`get_selection`、`list_project_instructions`、`read_project_instruction`、`set_selection`、`get_project_info`、`get_build_config`、`build_project`、`get_build_status`、`save_build_config`、`get_preview_mode`、`create_scene`、`get_scene_info`、`get_hierarchy`、`list_scenes`、`open_scene`、`inspect_prefab`、`validate_prefab_references`、`inspect_prefab_instance`、`list_assets`、`inspect_asset`、`inspect_asset_dependencies`、`validate_asset_dependencies`、`open_asset`、`select_asset`、`run_script_diagnostics`、`get_recent_logs`、`search_project_logs`、`clear_logs`、`validate_scene`、`get_performance_snapshot`、`get_script_diagnostic_context`、`get_runtime_state`、`capture_editor_screenshot`、`capture_scene_screenshot`、`capture_preview_screenshot` 和 `list_editor_windows`。

### Lite

本地模型的上下文有限时，可在 **Funplay → 工具开放范围** 选择 `lite`，然后重连 MCP 客户端或新建会话。此设置对连接该项目的所有客户端生效。也可以配置 `"toolProfile": "lite"` 或 `COCOS_MCP_PROFILE=lite`。默认仍为 `core`。

Lite 默认只在 `tools/list` 中列出 3 个入口。按面板粗估，工具定义约占 400 tokens，Core 约占 6,100 tokens。实际用量取决于客户端、模型和搜索结果。

1. 用 `get_editor_state` 查看编辑器概况。禁用该工具后，列表会移除这个入口。
2. 调用 `search_tools`，传入 `{"query":"get_scene_info"}` 查看该工具的参数定义。也可以用中英文关键词搜索，`limit` 可选 1–5，默认返回最多 3 条。
3. 调用 `call_tool`，传入 `{"name":"get_scene_info","arguments":{}}` 查看当前场景。若客户端无法传递嵌套对象，可将参数对象编码为 JSON 字符串，用 `argumentsJson` 替代 `arguments`。

Lite 只能查找和调用已启用的工具。可用范围从 Core 开始，沿用分类和单项设置，禁用规则优先。需要额外工具时，在「工具开放范围」中勾选即可。**批准 `call_tool` 前请核对目标工具和参数**，统一放行可能同时允许写入和执行脚本。使用旧版地址写入时，请将核对过的 `expected_context` 放在与 `name` 同级的外层。

### Creator 自动构建

在已打开且有已保存场景的 Creator 项目中，调用 `build_project` 并传入 `web-desktop` 等目标平台即可启动原生构建，无需打开构建发布面板。可以复用已有任务 ID 或项目内的 Creator 构建 JSON，也可以在 `options` 中指定调试模式、首场景、场景列表、输出目录和 `packages` 平台参数。用 `get_build_config` 查看生效的配置。

Creator 会将构建加入项目的 Builder 任务列表。使用返回的 `taskId` 调用 `get_build_status`，可查询进度、输出位置和失败日志。复用已有任务时，如果原输出目录已存在，默认生成带编号的目录。明确需要替换原产物时传入 `overwriteOutput: true`。

用 `save_build_config` 将修改保存到已有 `taskId`，之后可以在构建面板继续编辑或重新构建。保存配置会保留上次的构建结果，并标记该任务的配置已变更。

### 预览模式

Creator 3.8.x 的预览自动化使用与内置预览工具栏相同的模式和编辑器 API：

| 模式 | 行为 |
|------|------|
| `browser` | 在系统浏览器中打开场景；可用时，`get_preview_mode` 和 `run_project_preview` 会分别返回同机和局域网预览 URL。 |
| `gameView` | 在 Cocos Creator 的 Game View 中启动场景。 |
| `simulator` | 在原生模拟器中启动场景。 |

使用 `get_preview_mode` 查询当前模式，使用 `set_preview_mode` 切换模式，使用 `run_project_preview` 启动预览。`run_project_preview` 仍兼容旧的 `platform` 参数，但该参数已弃用，推荐改用 `mode`。

Game View 通过原生预览工具栏启动，手动暂停/恢复按钮会保持可用。重复启动不会停止已有预览，也会保留其暂停状态。`pause_runtime` 和 `resume_runtime` 控制同一个 Game View 预览且可重复调用；它们要求 Game View 已启动，不控制浏览器、模拟器或编辑场景 director。切换到其他模式前会先通过工具栏停止 Game View，操作被拒绝时会明确报错，不会误报成功。

请使用 `full` 范围，或在自定义范围中启用上述控制工具。编写脚本时也应优先使用这些工具，避免直接调用会绕过工具栏同步的 `scene.editor-preview-set-play`。

`get_runtime_state`（`validate_scene` 也使用它）返回 `scope: "gameView"`、实际的 `running`/`paused`、`busy` 和 `toolbarSynchronized`。它不再将编辑场景的帧数/时间缩放当作预览状态；这些计数仍可通过 `get_performance_snapshot.runtime` 查询，并标记为 `scope: "editScene"`。`set_time_scale` 仍只影响编辑场景。预览控制要求 Creator 主窗口的兼容工具栏已就绪；工具栏不可用时会明确报错。

浏览器预览结果会区分同机自动化与局域网访问：

| 字段 | 含义 |
|------|------|
| `url` / `localUrl` | 供与 Cocos Creator 运行在同一台电脑上的 MCP 客户端或浏览器使用的 loopback 地址。 |
| `networkUrl` | 供同一局域网内其他设备使用的 Creator 原始非 loopback 地址；当 Creator 返回 loopback 或通配主机时为空。 |
| `reportedUrl` | Cocos Creator 返回且尚未规范化的原始 URL 字符串。 |
| `urlWarning` | 仅当原始值无法按绝对 HTTP(S) URL 规范化时返回非空警告。 |

## 内置 Resources

| Resource | 说明 |
|----------|------|
| `cocos://project/context` | 完整项目与编辑器上下文 |
| `cocos://project/summary` | 项目摘要 |
| `cocos://scene/active` | 当前场景快照 |
| `cocos://scene/current` | 当前场景别名 |
| `cocos://selection/current` | 当前编辑器选择 |
| `cocos://selection/asset` | 当前选中资产 |
| `cocos://errors/scripts` | 脚本诊断信息 |
| `cocos://logs/editor` | 最近 MCP 运行日志和工具交互 |
| `cocos://logs/project` | 常见项目日志文件的尾部内容 |
| `cocos://mcp/interactions` | 最近 MCP 交互历史 |

## 内置工具

Funplay MCP for Cocos 当前在 `full` profile 下提供 **109 个工具函数**：

| 分类 | 工具 |
|------|------|
| **脚本执行** | `execute_javascript`, `execute_scene_script`, `execute_editor_script` |
| **编辑器状态** | `get_editor_state`, `get_tool_catalog`, `check_for_updates`, `get_selection`, `set_selection`, `get_editor_selection` |
| **项目指令** | `list_project_instructions`, `read_project_instruction`, `write_project_instruction`, `create_project_skill`, `create_cocos_mcp_project_skill` |
| **项目与场景** | `get_project_info`, `get_scene_info`, `get_hierarchy`, `find_nodes`, `inspect_node`, `list_scenes`, `open_scene`, `run_scene_asset` |
| **节点编辑** | `create_node`, `delete_node`, `set_node_transform` |
| **资产与 Prefab** | `list_assets`, `inspect_asset`, `inspect_asset_dependencies`, `validate_asset_dependencies`, `check_asset_ready`, `open_asset`, `select_asset`, `delete_asset`, `list_prefabs`, `inspect_prefab`, `validate_prefab_references`, `duplicate_prefab`, `edit_prefab_json`, `create_prefab_from_node`, `create_prefab_instance`, `inspect_prefab_instance`, `apply_prefab_instance`, `revert_prefab_instance`, `instantiate_prefab` |
| **组件** | `list_components`, `inspect_component`, `add_component`, `remove_component`, `set_component_property`, `reset_component_property` |
| **UI** | `create_canvas`, `create_label`, `create_button`, `create_sprite` |
| **相机** | `list_cameras`, `create_camera`, `set_camera_properties` |
| **动画** | `list_animations`, `add_animation_clip`, `play_animation`, `stop_animation` |
| **文件** | `read_file`, `get_file_snippet`, `write_file`, `replace_in_file`, `search_files`, `list_directory`, `exists`, `refresh_assets` |
| **诊断与日志** | `run_script_diagnostics`, `get_script_diagnostic_context`, `get_recent_logs`, `search_project_logs`, `clear_logs`, `validate_scene`, `get_performance_snapshot` |
| **构建与编辑器** | `get_build_config`, `build_project`, `get_build_status`, `save_build_config`, `get_preview_mode`, `set_preview_mode`, `open_build_panel`, `run_project_preview`, `save_current_scene`, `get_editor_preference`, `set_editor_preference`, `broadcast_editor_message` |
| **运行态** | `get_runtime_state`, `pause_runtime`, `resume_runtime`, `set_time_scale` |
| **交互与事件** | `emit_node_event`, `simulate_button_click`, `list_button_click_events`, `bind_button_click_event`, `invoke_component_method`, `simulate_mouse_click`, `simulate_mouse_drag`, `simulate_key_press`, `simulate_key_combo`, `simulate_preview_input` |
| **截图与窗口** | `capture_desktop_screenshot`, `capture_editor_screenshot`, `capture_scene_screenshot`, `capture_game_screenshot`, `capture_preview_screenshot`, `list_editor_windows` |

### 调用组件方法

`invoke_component_method` 的参数按位置传递。纯字符串参数可用 `"args": ["start", "001"]`，字符串会原样传入。包含数字、布尔值、对象或嵌套数组时，使用 `"argsJson": "[42,true,{\"x\":1}]"`，以便 Gemini 等校验参数类型的客户端保留原始类型。两个字段只传一个，无参时都省略。

## 主工具示例

### Scene 上下文

```json
{
  "context": "scene",
  "code": "return { sceneName: scene.name, rootCount: scene.children.length };",
  "args": {}
}
```

### Editor 上下文

```json
{
  "context": "editor",
  "code": "return { projectPath: context.projectPath, toolCount: helpers.listTools().length };",
  "args": {}
}
```

Editor 上下文脚本可以访问 `Editor`、`fs`、`path`、`os`、`require`、`context`、`args`，以及 `helpers.getStatus()`、`helpers.listTools()`、`helpers.readResource(uri)`、`helpers.callTool(name, args)`、`helpers.configureClient(targetId)` 等辅助函数。

## 可选配置

在 Cocos 项目根目录放置 `funplay-cocos-mcp.config.json`：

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

也支持环境变量：

- `COCOS_MCP_HOST`
- `COCOS_MCP_PORT`
- `COCOS_MCP_PROFILE`

当配置的 Host 不可用（例如 WSL 网卡尚未启动）时，仅 MCP 监听服务停止，插件及面板仍可打开。
进入 **Funplay > MCP 服务**，修改 **监听地址** 后点击 **应用地址**；本机访问可填写
`127.0.0.1`。启用服务时会重试启动，否则可在需要时点击 **启用 MCP 服务** 或 **重启**。
面板保留启动错误，直到服务成功启动；不会自动替换监听地址，也不会在启动失败时改写配置文件。
`COCOS_MCP_HOST` 环境变量优先于项目文件；设置了该变量时，需修改环境变量并重启 Creator。
网络/通配地址可能开放未认证的编辑器访问，请仅在可信网络使用，并在修改地址后重新配置 MCP 客户端。

`"toolProfile": "custom"` 和 `"toolProfile": "lite"` 都从 `core` 集合开始，再加入 `enabledToolCategories` / `enabledTools`，并移除 `disabledToolCategories` / `disabledTools`。面板可以把这些暴露设置保存为命名 `savedToolProfiles`，方便恢复或分享。`enableSessions` 默认关闭，因为常规编辑器自动化不需要跨请求客户端状态。

`enableConsoleLogging` 默认开启。在 **MCP 设置 > 控制台日志 > 打印 MCP 日志** 取消勾选，即可停止扩展及 HTTP 服务向 Cocos 控制台打印 MCP 信息、警告和错误。设置立即生效并按项目保存，不会重启 MCP、清空历史、静音项目脚本日志或影响 stdio 协议输出。

## v0.7.0：项目专属连接与跨渲染帧拖拽

新生成的 MCP 地址使用 `http://127.0.0.1:<端口>/mcp/project/<项目标识>/`，保留已有固定端口。
写入前需独立核对 `initialize.funplay.context` 中的 `project_path` 和 `project_id`，不能把任意响应服务当成目标项目。
旧 `/`、`/mcp` 地址仍允许读取；写入需把核对过的 `expected_context` 放在工具参数或 `params._meta.expected_context` 中。
项目专属地址绑定项目；显式标识还会固定扩展/编辑器实例，重载后旧标识可能失效。这是防串线机制，不是身份认证。

旧客户端可从现有连接/Skills 提示卡显式重新配置，然后重连或重启客户端。
其他项目、手动修改的地址、自定义请求头与超时、历史通用条目和本地 Skills 修改会保留；配置不可读或归属不明时不会自动覆盖。

Full 工具 `simulate_mouse_drag` 默认保留旧 `steps`/`stepDelayMs` 模式。
需要跨渲染帧测试时，显式传入 `timing: "frame-paced"`、`coordinateSpace: "image-pixels"`、
新截图的 `captureId`、唯一的 `requestKey`，以及从该 PNG 量取的起止坐标。
`durationMs` 范围 50～10000，默认 600；`pressHoldMs`、`endHoldMs` 范围 0～2000，默认 100。
`waitMs` 默认 1200，超过等待时间可先返回运行中的回执，而不是宣称拖拽完成。

通过**同一个工具**传 `action: "status"` 和 `jobId` 或 `requestKey` 查询；传 `action: "cancel"` 取消时无需坐标。
相同且仍保留的请求不会重复发送，不同参数复用同一个 key 会报冲突。
仅保留最近 32 份回执，不能跨淘汰或编辑器重载充当持久事务；回执丢失时先检查实际状态，不自动换 key 重放。
`simulate_preview_input` 的拖拽模式也支持这些字段，但回执按原始工具分别归属，并遵守当前工具开放范围。

这里观察的是目标 Electron 渲染器的帧，不是经过验证的原生 Game View 游戏 Update 帧。
回执明确返回 `nativeGameUpdateVerified: false`、`businessOutcomeVerified: false`，游戏行为仍需独立回读或截图确认。
Game View 的暂停/停止状态另行检查；失焦、截图过期、几何变化、帧停滞和取消会中断并尝试释放本次按键。
释放失败时保留窗口锁，需显式取消该任务重试清理；不会自动更改项目输入或后台运行策略。

旧坐标点击/拖拽及使用旧计时的截图校准输入，也会在发送异常后尝试释放本次按下的鼠标。
释放失败时返回投递结果不确定并保留窗口锁，可停止或重启 MCP 重试释放清理；先检查实际状态，勿直接重放手势。
停止服务也会取消仍在等待中的旧鼠标手势，阻止后续输入继续发送。

## 架构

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

服务使用 MCP 风格的 HTTP JSON-RPC 2.0，支持 tools、resources、resource templates、prompts、health check 和只读 `/tools` 调试端点。

## 开发

发布改动前可以跑检查：

```bash
npm run check
npm test
npm run docs:check
npm run release:check
npm run pack:dry-run
```

修改 `lib/tool-registry.js` 后可以重新生成工具参考：

```bash
npm run docs:generate
```

生成可上传到 GitHub Release 的扩展包：

```bash
npm run release:package
```

产物会写入 `releases/<version>/`，包含 zip、manifest、生成的 release notes、checksum 和 release README。请上传全部五个文件，确保公开附件可以完整校验。完整流程见 [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md) 和 [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md)。

发布 MCP Registry 前可以验证元数据：

```bash
npm run registry:validate
```

## 协议

MIT License。详见 [LICENSE](./LICENSE)。
