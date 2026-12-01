# 安装、更新和回退

本说明针对 DSH 桌面客户端插件管理。原实现基线为 DSH 0.2.2-rc.3；本候选版已在 Mac / arm64 / DSH 0.2.2-rc.5 完成原生验收；也已在单屏 Windows 11 ARM64 虚拟机的 x64 仿真客户端完成验收。DSH 处于开发预览阶段，界面结构更新可能影响主题。

## 首次安装

1. 正式发布后下载 Releases 中的安装 ZIP，并核对同版本 `SHA256SUMS.txt`。不要将 GitHub 自动生成的 Source code ZIP 当作已构建安装包。
2. 解压到长期保留的目录，Windows 路径可以包含中文。插件根目录直接包含 `package.json`、`client.js`、`cordis.patch.yml`、`index.js`。
3. 打开 DSH → 插件 → 添加插件，使用本地插件目录。若当前版本显示“安装来源”输入框，填写目录的完整路径。按 DSH 自身确认界面完成安装。
4. 启用主题通常立即生效；若界面未更新，完整退出 DSH 后再启动。不要同时启用其他完整主题。

ZIP 只是便于解压的容器，不宣称 DSH 可直接安装 ZIP。另附 npm TGZ 供支持 tarball 来源的 DSH 或维护者使用。目录／tarball 来源依据 DSH 插件管理源码文档；本候选版另通过自建测试索引的发现、搜索、安装和启用流程。见 [分发验收](MARKET_ACCEPTANCE.md)。

## 更新

先退出布局编辑并保存。保留旧插件目录与 DSH 当前 profile 的备份，在新的固定目录解压新版本，通过插件管理替换旧版，重新加载窗口。不要同时安装同名的两个版本。目录安装不是自动更新渠道。

本主题沿用模块名 `@local/dsh-theme-bulei-sketchbook`，以兼容现有安装。不要手动修改模块名以“并行安装”。布局迁移保留旧 v6/v7 记录，v8 独立保存；临时窗口缩放不写成用户尺寸。

## 回退与卸载

禁用新版并切回保留的旧插件目录，重新加载。卸载主题不承诺删除浏览器本地记录，也不要通过清空全部 DSH 数据来卸载主题。若旧版无法读取新格式，请使用升级前的 profile 备份。不要将整个 profile 上传到问题报告。

## 检查

确认欢迎页显示、40 款贴纸、六种便利贴、双击编辑、保存重载、右栏两侧隐藏与关闭恢复均正常。安装受 DSH 版本差异影响时，先禁用主题，确认 DSH 本身工作正常，再提交脱敏问题报告。

官方依据：`@deepseek-ai/dsh-plugin-manager/README.md` 的 inspect/installBundle 目录及 tarball 来源规则，来自 DeepSeek Harness 源码。Windows 原生安装流程以 [验收表](WINDOWS_ACCEPTANCE.md) 实测为准。
