# DSH 人设模式插件（Persona Editor）

一个为 DeepSeek Harness（DSH）准备的**持久化人设插件**：把一段自由文本人设注入系统提示词，类似 Codex 的个性化设置。人设文本存在普通 Markdown 文件里，改文件即生效，进程重启后依然生效。

## 特性

- **持久化**：插件与人设文本都以普通文件落盘，DSH 重启、会话重建都不丢。
- **即时生效**：人设文本在每次系统提示词组装时重新读取，改 `persona.md` 后下一条消息就生效，无需重启。
- **自动上线**：通过「人设模式」agent 预设挂载，新会话自动启用；也可手动选择该预设。
- **安全转义**：文本中的 `{{` / `}}` 会被自动转义，避免误触发 DSH 的提示词变量插值。

## 文件说明

```
.
├── persona-plugin.mjs      # 插件本体（Host 侧，读取 persona.md 并注册提示词段）
├── persona.example.md      # 示例人设文本（复制为 persona.md 后自行编辑）
├── agent.cordis.yml.example # 预设组合文件示例（如何把插件挂进一个预设）
├── .gitignore              # 忽略 persona.md，避免把私房人设传上仓库
└── README.md
```

## 安装步骤

### 1. 放置插件与人设文本

把本仓库（或其中的 `persona-plugin.mjs`）放进一个固定目录，例如：

```
E:\harness\.dsh-persona\
├── persona-plugin.mjs
└── persona.md
```

插件会读取**与它同目录**的 `persona.md`。首次使用：

```powershell
Copy-Item persona.example.md persona.md
# 然后编辑 persona.md，写入你自己的角色设定
```

### 2. 新建「人设模式」预设

DSH 的用户预设位于 `%DSH_HOME%\.agent-presets\<id>\`（默认 `C:\Users\<你>\.dsh\.agent-presets\`）。在 DSH 会话中挂一个临时工具调用 `agentPresets.copy('cordis', 'persona', '人设模式')`，或直接手工复制预设目录。

### 3. 编辑预设组合文件

打开 `agent.cordis.yml`，把其中的 persona 行替换为指向本插件：

```yaml
- id: persona
  name: file:///E:/harness/.dsh-persona/persona-plugin.mjs
```

> 路径按你的实际位置改写，Windows 下用 `file:///` 前缀 + 正斜杠。

同时建议**禁用** `tool-cordis` 行（若从 cordis 预设复制而来），避免与同进程的创造模式预设冲突：

```yaml
- id: tool-cordis
  name: '@deepseek-ai/dsh-tool-cordis'
  disabled: true
```

完整示例见 `agent.cordis.yml.example`。

### 4. 设为默认预设（可选）

在 `%DSH_HOME%\settings.yaml` 中加入：

```yaml
agent-presets:
  default: persona
```

之后每次重启 DSH，新会话都默认使用「人设模式」，自动加载人设。

## 使用方法

- **改人设**：编辑 `persona.md`，下一条消息即生效。
- **停用人设**：会话里切换到其他预设（如 standard），或从预设组合文件中删掉 persona 行。
- **换预设人设**：不同预设可挂不同插件实例，各自读各自的 `persona.md`。

## 上传到 GitHub（网页端）

本仓库不需要 git 命令行，用 GitHub 网页端即可：

1. 打开 GitHub，点 **New repository** 新建仓库（如 `dsh-persona`）；
2. 进入仓库后点 **Add file → Upload files**；
3. 把 `E:\harness\.dsh-persona\` 里的文件**拖进去**——**不要**拖 `persona.md`（那是本地私房人设，已被 `.gitignore` 忽略），上传其余文件即可：`README.md`、`persona-plugin.mjs`、`persona.example.md`、`agent.cordis.yml.example`、`.gitignore`、`LICENSE`；
4. 填写提交说明，点 **Commit changes**，完成。

传完后仓库页面会自动渲染 README，别人即可看到安装说明。

## 注意事项

- `persona.md` 是你本地的私房人设，已被 `.gitignore` 忽略，不会上传到仓库；对外分享请用 `persona.example.md` 或另写一份。
- 插件本体不依赖任何第三方包，纯 Node ESM。
- 该插件注册的是系统提示词的 persona 槽位（`deployment:persona`），会遮蔽部署默认人设。
