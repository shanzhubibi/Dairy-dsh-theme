# 兼容性边界

| 项目 | 当前证据 | 边界 |
|---|---|---|
| 原实现 DSH 0.2.2-rc.3 | 既有客户端验收与 v8 回归基线 | 原基线，不扩大至其他系统 |
| 候选版 macOS 27.2.1 / arm64 / DSH 0.2.2-rc.5 | 独立客户端安装、使用、退出重启、升级与回退通过 | 见 MAC_ACCEPTANCE.md；日常主题未替换 |
| beta.6 macOS / arm64 / DSH 0.3.0-rc.2 | 安装、启用、重启和便利贴内容恢复通过 | 独立桌面配置；Windows 和 Linux 客户端未在此版本复验 |
| 发行候选版逻辑 | 本仓库回归检查 | DOM 模拟不是客户端真机 |
| Windows 平台标记、字体与标题栏保护 | 专项自动检查及 Chromium 合成页面 | 在 macOS 执行，非 Windows 系统 |
| Windows / macOS / Linux CI | 2026-11-24 基线三平台检查通过 | 最新候选提交检查状态见 GitHub Actions |
| Windows 11 ARM64 单屏 VM / DSH 0.2.2-rc.5 x64 仿真 | 客户端与发现页安装验收通过 | 不覆盖 x64 真机和跨屏 |
| Linux 客户端及其余 DSH 版本 | 尚未验证 | 仅声明已有的自动检查覆盖 |

使用同一份 Web UI 插件，按 DSH 的 `data-platform` 与 `data-windows-titlebar` 标记适配，不制作伪装成 Windows 安装器的文件。Windows 顶部原生标题栏按 DSH 提供的实际高度保护；手写字使用随包字体，其他文字回退至系统字体。

DSH 为 Electron 桌面宿主；原生窗口行为由 DSH 管理，主题只适配。DSH 自动收起侧栏的断点不由主题修改。新插件尽量继承主题色，但不能承诺所有未来插件和客户端 DOM 变化均无需更新。

正式兼容声明只能随真实验证结果升级。浏览器合成截图使用虚构页面，不能作为 DSH Windows 客户端截图。
