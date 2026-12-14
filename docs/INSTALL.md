# 安装、更新和回退

**当前公开预发行版为 `1.19.0-beta.6`，支持 DSH `0.2.2-rc.5` 和 `0.3.0-rc.2`。** beta.2 基线已在 Apple silicon Mac 真机和单屏 Windows 11 ARM64 虚拟机的 x64 仿真客户端验收。Linux 仅通过自动检查。

## 从「发现」页安装

在 DSH「插件」中启用「自定义插件索引」，进入「发现」，添加[项目索引](https://shanzhubibi.github.io/Dairy-dsh-theme/market/index.json)。搜索 `Dairy-DSH-Theme`，安装并启用。

## 从 GitHub 下载 ZIP

1. 从 [GitHub 预发行页](https://github.com/shanzhubibi/Dairy-dsh-theme/releases/tag/v1.19.0-beta.6) 下载安装 ZIP，并核对同版本 `SHA256SUMS.txt`。不要将 GitHub 自动生成的 Source code ZIP 当作已构建安装包。
2. 解压到长期保留的目录，Windows 路径可以包含中文。插件根目录直接包含 `package.json`、`client.js`、`cordis.patch.yml`、`index.js`。
3. 打开 DSH → 插件 → 添加插件，使用本地插件目录。若当前版本显示“安装来源”输入框，填写目录的完整路径。按 DSH 自身确认界面完成安装。
4. 启用主题通常立即生效；若界面未更新，完整退出 DSH 后再启动。不要同时启用其他完整主题。

ZIP 只是便于解压的容器，不宣称 DSH 可直接安装 ZIP。另附 npm TGZ 供支持 tarball 来源的 DSH 或维护者使用。目录／tarball 来源依据 DSH 插件管理源码文档；本候选版另通过自建测试索引的发现、搜索、安装和启用流程。见 [分发验收](MARKET_ACCEPTANCE.md)。

## 更新

先退出布局编辑并保存。保留旧插件目录与 DSH 当前 profile 的备份，在新的固定目录解压新版本，通过插件管理替换旧版，重新加载窗口。不要同时安装同名的两个版本。目录安装不是自动更新渠道。

新版软件包地址为 `@local/dairy-dsh-theme`。从旧的目录安装升级时，先完成布局编辑并保存，在同一 DSH 配置中通过插件管理卸载旧主题，再安装并启用新版。布局迁移保留旧 v6/v7 记录，v8 独立保存；临时窗口缩放不写成用户尺寸。

## 回退与卸载

禁用新版并切回保留的旧插件目录，重新加载。卸载主题不承诺删除浏览器本地记录，也不要通过清空全部 DSH 数据来卸载主题。若旧版无法读取新格式，请使用升级前的 profile 备份。不要将整个 profile 上传到问题报告。

## 检查

确认欢迎页显示、40 款贴纸、六种便利贴、双击编辑、保存重载、右栏两侧隐藏与关闭恢复均正常。安装受 DSH 版本差异影响时，先禁用主题，确认 DSH 本身工作正常，再提交脱敏问题报告。

官方依据：`@deepseek-ai/dsh-plugin-manager/README.md` 的 inspect/installBundle 目录及 tarball 来源规则，来自 DeepSeek Harness 源码。Windows 原生安装流程以 [验收表](WINDOWS_ACCEPTANCE.md) 实测为准。

beta.4 的浅色和深色边框修复通过本地回归及 Chromium 检查。beta.6 在 macOS 的 DSH 0.3.0-rc.2 上通过安装、启用、重启并恢复便利贴的检查。Windows 原生验收记录对应 beta.2 基线。
