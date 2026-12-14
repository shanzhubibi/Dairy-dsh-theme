# Dairy-DSH-Theme

一本有小狗陪伴的非官方 DeepSeek Harness 手绘本主题。右侧三枚书签可以查找会话、挑贴纸和写便签。

[English](README.en.md)

## 安装

当前版本为 `1.19.0-beta.6`，支持 DeepSeek Harness `0.2.2-rc.5` 和 `0.3.0-rc.2`。

- 在 DSH 的插件页启用「自定义插件索引」，进入「发现」，添加本项目的 [索引地址](https://shanzhubibi.github.io/Dairy-dsh-theme/market/index.json)，搜索 `Dairy-DSH-Theme` 后安装并启用。
- 也可在 [GitHub Releases](https://github.com/shanzhubibi/Dairy-dsh-theme/releases/tag/v1.19.0-beta.6) 下载 ZIP，解压后在 DSH 中添加包含 `package.json` 的目录。

beta.2 基线通过 Apple silicon macOS 真机和 Windows 11 ARM64 虚拟机（x64 仿真客户端）桌面验收。Linux 已通过自动检查，桌面尚未实测。

[源码及开发文档](https://github.com/shanzhubibi/Dairy-dsh-theme/tree/release/1.19.0-beta.6-acceptance) · [安装、更新和回退](docs/INSTALL.md) · [数据说明](docs/PRIVACY.md) · [素材授权](ARTWORK-LICENSE.md)

beta.4 的浅色和深色边框修复通过本地回归及 Chromium 检查。beta.6 在 macOS 的 DSH 0.3.0-rc.2 上通过安装、启用、重启并恢复便利贴的检查。Windows 原生验收记录对应 beta.2 基线。
