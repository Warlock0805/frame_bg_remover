# Frame BG Remover

浏览器本地运行的视频帧提取、AI 去背景、编辑整理与导出工具。素材只在本机浏览器处理，不上传服务器，不依赖登录或注册。

## 快速开始

需要先安装 Node.js 和 npm。

```powershell
git clone <your-repo-url>
cd frame-bg-remover
npm install
npm start
```

启动后访问：

```text
http://127.0.0.1:5177/
```

Windows 也可以直接运行本地启动脚本。脚本会自动切到脚本所在目录，缺少依赖时自动执行 `npm install`，然后启动本地 HTTP 服务：

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

更推荐双击或运行：

```cmd
start.cmd
```

`start.cmd` 会保留 CMD 窗口，窗口里能看到依赖安装和网站运行状态。服务启动后会自动打开 `http://127.0.0.1:5177/`；关闭这个 CMD 窗口就会停止本地网站。

如果再次运行启动脚本时提示端口 `5177` 已被占用，或看到 `EADDRINUSE`，说明本地网站通常已经在另一个 CMD/PowerShell 窗口里运行。启动脚本会直接打开已有的 `http://127.0.0.1:5177/`。如果打开的不是本工具页面，请先关闭占用 5177 端口的旧进程，再重新运行启动脚本。

## 为什么必须用本地 HTTP 服务

AI 主体识别模式会加载本地 Worker、wasm 和模型文件。浏览器在 `file://` 页面下会把页面来源视为 `null`，无法访问 `assets/ai-worker.js`，因此 AI 模式必须通过 `http://127.0.0.1:5177/` 打开。

## 本地依赖

`npm install` 只安装启动本地 HTTP 服务所需的开发依赖：

- `http-server`：把当前目录作为静态网站服务到 `http://127.0.0.1:5177/`。

运行时前端库和模型文件已经随项目放在本地目录中：

- `lib/`：GIF、ZIP、Transformers.js、ONNX Runtime Web wasm。
- `models/`：默认 AI 背景移除模型。

这些文件不会在运行时从 CDN 拉取。

## 验证

```powershell
npm run check
```

常用单项检查：

```powershell
npm run check:startup
npm run check:features
npm run check:ai
npm run check:resource-budget
npm run check:source-selection
```

浏览器自测地址：

```text
http://127.0.0.1:5177/?testAiSubjectBackgroundRemoval=1
http://127.0.0.1:5177/?testResourceBudget=1
http://127.0.0.1:5177/?testSourceSelectionLockClear=1
```

## 功能范围

- 视频抽帧、GIF 导入、图片序列导入。
- 选择素材后锁定其他上传入口，并支持确认后删除当前素材、清空工作界面。
- 素材导入、批量处理、AI 识别和导出都有本地资源预算保护。
- 当前帧预览后再批量去背景。
- 颜色键去背景和 AI 主体识别去背景。
- 批量去背景后的撤销、重做。
- 单帧编辑、整理、播放预览。
- PNG ZIP、Sprite Sheet、GIF 导出。

## 许可证

本项目使用 MIT License，详见 `LICENSE`。

随仓库分发的第三方运行时库和模型文件遵循各自原始许可证，详见 `THIRD_PARTY_NOTICES.md`。

## GitHub 提交建议

应提交：

- `package.json`
- `package-lock.json`
- `LICENSE`
- `THIRD_PARTY_NOTICES.md`
- `start.ps1`
- `start.cmd`
- `README.md`
- `.gitignore`
- `index.html`
- `assets/`
- `lib/`
- `models/`
- `docs/`
- `tools/`

不应提交：

- `node_modules/`
- 临时缓存目录
- 浏览器导出的 ZIP/GIF/PNG/Sprite Sheet 成品
