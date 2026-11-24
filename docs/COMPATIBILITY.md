# 兼容性边界

| 项目 | 当前证据 | 边界 |
|---|---|---|
| 原实现 DSH 0.2.2-rc.3 | 既有客户端验收与 v8 回归基线 | 原基线，不扩大至其他系统 |
| 候选版 macOS 27.2.1 / arm64 / DSH 0.2.2-rc.5 | 独立客户端安装、使用、退出重启、升级与回退通过 | 见 MAC_ACCEPTANCE.md；日常主题未替换 |
| 发行候选版逻辑 | 本仓库回归检查 | DOM 模拟不是客户端真机 |
| Windows 平台标记、字体与标题栏保护 | 专项自动检查及 Chromium 合成页面 | 在 macOS 执行，非 Windows 系统 |
| Windows / macOS / Linux CI | 2026-11-24 三平台构建、回归、Chromium 与打包检查通过 | Windows DSH 原生客户端仍待真机验收 |
| Windows 11 x64 DSH | 最终人工验收待完成 | 正式发布阻断项 |
| Windows ARM64、其他 DSH 版本、Linux | 未验证 | 不宣称支持 |

使用同一份 Web UI 插件，按 DSH 的 `data-platform` 与 `data-windows-titlebar` 标记适配，不制作伪装成 Windows 安装器的文件。Windows 顶部原生标题栏按 DSH 提供的实际高度保护；手写字使用随包字体，其他文字回退至系统字体。

DSH 为 Electron 桌面宿主；原生窗口行为由 DSH 管理，主题只适配。DSH 自动收起侧栏的断点不由主题修改。新插件尽量继承主题色，但不能承诺所有未来插件和客户端 DOM 变化均无需更新。

正式兼容声明只能随真实验证结果升级。浏览器合成截图使用虚构页面，不能作为 DSH Windows 客户端截图。
