# 布蕾的手绘本 · DSH 主题

奶油纸页、鼠尾草绿书签、40 款动物和植物贴纸，以及六种便利贴样式。非官方 DeepSeek Harness 主题。

**当前为发布候选版 `1.19.0-beta.2`，尚未公开发布。已在 Apple silicon Mac 和单屏 Windows 11 ARM64 虚拟机完成 DSH 客户端验收。Windows 虚拟机运行 x64 仿真客户端。**

仓库按“一个独立主题／插件，一个仓库”管理。本仓库只维护当前主题；未来新主题或功能插件分别建仓，各自版本与发行互不影响。

## 安装

发布后，从 GitHub Releases 下载 `bulei-sketchbook-1.19.0-beta.2.zip`，解压到固定位置。在 DSH 的插件管理中添加解压后的插件目录（含 `package.json` 与 `cordis.patch.yml`），启用通常立即生效，必要时完整退出 DSH 后重启。当前尚无公开下载链接。

普通用户不需要 Node、npm 或开发工具。不要直接选择尚未构建的源码目录，也不要与另一套完整主题同时启用。详细步骤、更新和回退见 [安装说明](docs/INSTALL.md)。

## 使用

右侧蓝／绿／粉书签分别打开搜索、贴纸库、便利贴。双击贴纸可编辑；工具条可拖动。编辑时显示可放区域，完成后隐藏边界。对话页与欢迎页的顶栏分别保存。右侧工具面板打开时，两侧装饰贴纸隐藏；关闭后恢复。窗口适配不会改写用户设定尺寸。

欢迎图文作为整体适配。便利贴独立保存并位于贴纸上层。恢复默认会主动重置对应布局，请先确认是否保留现有搭配。

## 素材预览

![40 款随包贴纸](docs/previews/stickers-40.png)

## 开发与验证

需要 Node.js 22 或更新版本：

```sh
npm ci
npm run build
npm test
npm run check
npx playwright install chromium
npm run test:browser
npm run release:pack
```

[开发说明](docs/DEVELOPMENT.md) · [兼容性与验收范围](docs/COMPATIBILITY.md) · [Mac 原生验收](docs/MAC_ACCEPTANCE.md) · [Windows 最终验收](docs/WINDOWS_ACCEPTANCE.md) · [发布清单](docs/RELEASE_CHECKLIST.md)

主题不自带遥测或远程字体服务。搜索按用户操作读取 DSH 会话；贴纸、欢迎语、便利贴内容保存在客户端本地。见 [数据说明](docs/PRIVACY.md)。

## 授权

代码及文档：[MIT](LICENSE)。插画仅可随主题使用和分发，单独使用须另获授权：[插画条款](ARTWORK-LICENSE.md)。字体：[OFL 1.1](licenses/OFL-WenKai.txt)。因此本项目的代码开源，整套素材并非 MIT 素材库。
