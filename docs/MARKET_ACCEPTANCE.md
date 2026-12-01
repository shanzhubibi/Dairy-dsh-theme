# DSH 发现页分发验收

2026-12-01，候选版 1.19.0-beta.2，官方 DSH 0.2.2-rc.5。

| 环境 | 安装与启用结果 |
|---|---|
| Apple silicon 真机，macOS 27.2.1 | 清除隔离配置中的原有目录安装，添加自建测试索引，搜索 Dairy DSH Theme，核对版本与注册表，安装并启用。欢迎语 Start anywhere 和三枚书签可见。 |
| Parallels 单屏 Windows 11 ARM64，x64 仿真客户端，200% | 移除隔离配置中的原有目录安装，添加同格式的测试索引，搜索 Dairy，核对版本与注册表，安装并启用。书框、书签、欢迎语、原有测试贴纸和合成会话条目可见。 |

两端使用同一 TGZ，SHA-256 为 `20aa558d9948b75e5e4a89452560b6f28a001ccc359ed40d532372a19124d41f`。两端实际安装的 `client.js` SHA-256 均为 `2b17c31b3c82d6d1f9cfbcccc864b374751dded1d5801cb1d86fca587a41d269`。测试源限于 Mac 回环及现有 Parallels 虚拟网络，未访问日常配置。

测试索引采用 DSH 格式 1 的 npm 注册表来源。正式分发还须配置公开可访问的 HTTPS 索引和安装来源，使用同一候选运行时代码验证匿名下载，再提交社区目录。仓库内的 `private: true` 会被官方索引生成器跳过，也阻止公开 npm 发布，正式分发配置须随选定来源处理。参见 [官方插件索引文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.zh.md)。

Windows x64 真机、跨屏和 Linux 图形客户端未覆盖。三平台自动检查通过情况以对应提交的 GitHub Actions 为准。
