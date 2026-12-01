# 构建与维护

Node.js >=22，npm。运行 `npm ci` 安装锁定的开发依赖。`npm run build` 只读取 `src` 并生成根目录 `client.js` 与 `theme.css`，构建不联网。`npm ci` 的 prepare 会执行同一构建。

- `src/runtime.template.js`：宿主生命周期、主题呈现、反馈。
- `src/features`：搜索、便利贴、插件兼容。
- `src/stickers`：区域测量、保存状态、临时投影和编辑；`src/legacy` 仅用于历史数据与命中兼容。
- `src/assets`：已批准插画与字体；`art.json`、`css-assets.json` 是唯一资源映射。
- `tests`：合成数据回归，不包含用户 profile、照片或会话。

添加贴纸时保留旧 ID。只更新资源目录与目录模型，不改区域投影规则。保存用户位置、用户尺寸及参考画布；临时缩放只由测量结果计算。左右区域独立，右侧工具面板开启时两侧隐藏；不得将隐藏投影写回保存状态。

执行 `npm test`、`npm run check`、`npm run test:browser` 后再打包。浏览器测试需先 `npx playwright install chromium`；可用 `PLAYWRIGHT_BROWSERS_PATH` 指定缓存位置。输出位于 `artifacts`，安装包位于 `dist`，均不提交。

CI 配置包含 Ubuntu、macOS、Windows。2026-11-24 三平台实际执行通过，见 VALIDATION.md；后续变更仍须按风险检查实际任务结果。本地 macOS 上的 win32 页面模拟不验证 Windows 的原生标题栏、系统输入法、DPI、安装器或退出重启。

`npm run release:pack` 使用 npm 的文件清单构建 TGZ 和 ZIP，并生成校验和。普通用户解压 ZIP 后使用插件根目录，无需安装开发依赖。首次公开发布前必须完成人工检查表；流水线不会自动发布。
