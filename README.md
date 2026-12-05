# Astra 星舟

> 一个入口，调用你电脑上**已经登录**的 WorkBuddy、千问办公、Kimi、小艺。
> 本地运行、零密钥、用你自己的额度；带记忆与技能闭环，学 Hermes Agent 的长期搭档思路。

## 设计取舍

这个项目站在三个肩膀上：

- **Hermes Agent**：学习闭环——记忆、技能自动生成、跨会话召回。
- **xueao / 灵枢**：国产 AI 一等公民，直接驱动本地已登录的 CLI，不碰账号密钥。
- **prism / 棱镜**：三端共用一套 Web UI，Electron + Capacitor 打包，官网与 CI 同源。

和它们相比，Astra 星舟只做一件事：**把“你电脑上已经配置好的模型”变成一个统一、会成长的智能体**。
名字取自星与帆：载着你已有的模型，继续往前走。

## 架构

```text
apps/desktop (Electron)   apps/mobile (Capacitor)   website (静态官网)
            \                     |                       /
             \____________ dist/ Web UI ____________/
                              |
                        agent/ 核心
        ┌─────────────────────┼──────────────────────┐
   providers.js          cli-bridge.js          memory.js / skills.js
   (4 个本地 CLI)      (spawn + stdin/prompt)   (记忆、技能、全文检索)
                              |
        codebuddy / qoderclicn / kimi / xiaoyi  ← 你本机已登录
```

核心是纯 Node.js ESM，零第三方运行时依赖。所有数据默认落在 `~/.astra-agent/`。

## 快速开始

要求本机已经登录至少一个 CLI：

```bash
codebuddy        # WorkBuddy Code
qoderclicn login # 千问办公
kimi             # Kimi Code
xiaoyi           # 小艺（实验性）
```

运行：

```bash
npm run agent
```

交互命令：

```text
/models              列出本机可用模型
/model <id>          切换模型
/swarm <问题>        并行询问所有可用模型
/skills              查看已沉淀技能
/memory <关键词>      搜索记忆
/exit                退出
```

单次问答：

```bash
node agent/src/index.js "帮我总结这段笔记"
```

## 配置文件

复制 `config.example.json` 到 `~/.astra-agent/config.json` 即可覆盖默认命令。
例如你的 Kimi 不是 `kimi -p ...` 而是别的写法，只改 `promptArgs` 就行。

**不读取、不保存 API Key。** 只启动你本机已登录的 CLI，消耗的是你自己的订阅额度。

> 从 Nomad Agent 升级：把 `~/.nomad-agent/` 改名为 `~/.astra-agent/`，记忆和技能即可保留。

## 构建

```bash
npm install
npm test
npm run build:web
npm run build:desktop   # 需要 electron-builder
npm run build:android   # 需要 Android SDK / Gradle
```

三端二进制由 `.github/workflows/release.yml` 在 GitHub Actions 上构建，**未签名**：

- Windows：`Astra-Agent-Windows-x64.exe`（NSIS）
- macOS：`Astra-Agent-macOS-arm64.dmg`、`Astra-Agent-macOS-x64.dmg`
- Android：`Astra-Agent-Android.apk`（debug 签名，允许未知来源安装）

## 官网

源码在 `website/`，视觉参考 `nomadai.cc/zh-CN`：深色底、渐变光晕、玻璃拟态卡片、中英文可切换。
`npm run build:web` 输出到 `dist/`，可直接静态托管。

## 应用控制台

桌面端与安卓端打开后是同一个 **Astra 控制台**（源码在 `console/`），不是官网页面：
- 对话、模型切换、并行询问、技能库、记忆检索、设置，两端功能一致；界面固定为桌面级双栏布局，安卓端不做手机/平板重排。
- 桌面端通过 IPC 直接调用本地 CLI，并在启动时开放局域网网关 `0.0.0.0:8787`（设置环境变量 `ASTRA_GATEWAY=0` 可关闭）。
- 安卓端在「设置」中填入桌面版显示的地址（需在同一 Wi-Fi），即可用同一套 API 调用你电脑上的模型；未连接时仍可浏览完整界面与历史记录。

## 协议

MIT © justningjx
