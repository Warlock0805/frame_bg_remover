# 验证说明

## 当前可运行命令

项目当前至少运行 harness 文档检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_project_docs.ps1
```

Issue 001 单页工具骨架检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_issue_001.ps1
```

应用功能静态检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_app_features.ps1
```

资源预算回归检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_resource_budget.ps1
```

选择素材状态回归检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_source_selection_controls.ps1
```

播放预览性能回归检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_play_preview_perf.ps1
```

视频 seek 防卡死回归检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_video_seek_resilience.ps1
```

批量去背景预览与撤销回归检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_batch_keyer_preview_history.ps1
```

AI 主体识别去背景回归检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_ai_subject_background_removal.ps1
```

开源启动入口检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_startup_open_source.ps1
```

该脚本检查：

- `AGENTS.md` 存在。
- `docs/design.md` 存在。
- `docs/HARNESS_ENGINEERING_WORKFLOW.md` 存在。
- `docs/issues/ISSUE_TEMPLATE.md` 存在。
- `docs/issues/README.md` 存在。
- `docs/issues/` 下 12 个本地 issue 文件存在。
- `docs/TESTING.md` 存在。
- 入口文档引用的核心文件存在。
- 设计文档包含稳定范围标记：`FrameSource`、`FrameStore`、`Keyer`、`PNG ZIP`、`Sprite Sheet`、`GIF`、`200`。
- 设计文档包含 PRD 关键章节。
- issue 索引中的本地 Markdown 链接能解析到真实文件。
- `004 GIF 解码策略与导入闭环` 保持 `HITL` 记录，并且状态为 `done`。

Issue 001 脚本检查：

- `index.html` 存在。
- 三步流程有稳定 DOM 标记。
- 视频、GIF、图片序列输入入口存在。
- 页面有本地处理提示、空状态、阻塞状态和禁用的后续步骤。

应用功能静态脚本检查：

- 本地依赖文件存在：GIF 解码、GIF 编码、ZIP 打包。
- 页面包含抽帧、工作集、去背景、编辑器和导出所需的稳定 DOM 标记。
- 应用脚本包含帧导入、Keyer、导出、进度和取消相关入口。

资源预算脚本检查：

- 素材导入、批量处理、AI Worker 和导出路径必须有资源预算守卫。
- GIF 文件大小、帧数、单帧像素、总像素和导出 atlas 像素必须有硬上限。
- 浏览器可访问 `http://127.0.0.1:5177/?testResourceBudget=1` 验证资源预算守卫会拒绝超限操作，并显示中文可操作提示。

选择素材状态脚本检查：

- 选择素材区域必须显示资源预算说明。
- 选择任一素材后，其他上传入口必须置灰，当前素材入口显示删除素材操作。
- 浏览器可访问 `http://127.0.0.1:5177/?testSourceSelectionLockClear=1` 验证上传互斥、删除确认和确认后清空界面。

播放预览性能脚本检查：

- 播放预览只更新动画画布和当前帧选中态。
- 播放定时器内不得重建完整帧网格，避免大量帧播放时卡住主线程。
- 浏览器可访问 `http://127.0.0.1:5177/?testSeedFrames=120` 生成合成帧，专门验证播放预览不卡住。
- 浏览器可访问 `http://127.0.0.1:5177/?testAnimationPreviewAspect=1` 生成高素材列表，专门验证左侧动画预览不会被右侧列表拉伸变形。

视频 seek 防卡死脚本检查：

- `seekVideo()` 对视频尾部目标时间做安全夹取。
- 目标时间已在当前帧附近时直接等待下一次绘制，不依赖一定触发 `seeked`。
- 每次 seek 有超时兜底和清理逻辑，避免抽帧卡在 99%。
- 浏览器可访问 `http://127.0.0.1:5177/?testAutoVideoExtract=1` 生成短 WebM 并走正常抽帧路径，专门验证视频抽帧不会卡住。
- 浏览器可访问 `http://127.0.0.1:5177/?testVideoSourcePreview=1` 生成短 WebM，专门验证选择素材区视频预览、起止时间滑块和预览播放。

批量去背景预览与撤销脚本检查：

- 页面必须先提供当前帧去背景预览入口，再提供确认应用到工作集入口。
- 确认应用后才允许批量写入工作集帧。
- 批量去背景必须有独立撤销、重做入口。
- 浏览器可访问 `http://127.0.0.1:5177/?testBatchKeyerPreviewHistory=1` 生成合成图片帧，专门验证预览不写入工作集、确认写入、撤销还原、重做恢复。
- 批量应用区必须有就近进度条；批量执行时其他操作置灰，确认按钮变为停止按钮。
- 浏览器可访问 `http://127.0.0.1:5177/?testBatchApplyProgressCancel=1` 生成合成图片帧，专门验证批量进度、停止和停止后的撤销。
- 浏览器可访问 `http://127.0.0.1:5177/?testBatchDeleteWorkset=1` 验证批量删除会复用工作集勾选，并在确认后只删除工作集帧。

单帧编辑脚本检查：

- 边缘柔化必须能把硬透明边缘两侧变成半透明过渡，并写入编辑历史。
- 浏览器可访问 `http://127.0.0.1:5177/?testEditorSoftenAlpha=1` 生成合成硬边图片，专门验证边缘柔化点击后确实改变透明度。
- 浏览器可访问 `http://127.0.0.1:5177/?testEditorAiSubjectRemoval=1` 使用 mock AI 输出，专门验证单帧编辑器内的 AI 主体识别会写回当前编辑画布并保留撤销历史。
- 浏览器可访问 `http://127.0.0.1:5177/?testEditorOperationBusy=1` 验证填充类、AI 主体识别和边缘柔化共用单帧操作忙碌状态：处理中置灰其他控件，当前按钮显示进行中，完成后恢复。

AI 主体识别去背景脚本检查：

- 页面必须提供 `颜色键` 与 `AI 主体识别` 两种模式。
- AI 模式必须使用本地 vendored Transformers.js、ONNX Runtime Web wasm 和 MVANet q8 模型。
- 应用必须关闭远程模型加载，只从本地 `models/` 读取模型。
- 浏览器可访问 `http://127.0.0.1:5177/?testAiSubjectBackgroundRemoval=1` 生成合成图片帧，专门验证 AI 模式预览、确认、撤销和重做流程。

开源启动入口脚本检查：

- `package.json` 必须声明 `npm start`，用本地 HTTP 服务打开 `http://127.0.0.1:5177/`。
- `package.json` 必须声明本地启动依赖 `http-server`。
- `start.ps1` 和 `start.cmd` 必须先切到脚本所在目录，再安装依赖并启动服务。
- `README.md` 必须写明安装、启动和本地访问地址。
- `.gitignore` 必须忽略 `node_modules/`，但不能忽略 `package-lock.json`。

## 本地依赖策略

第一版允许使用 vendored 前端库，所有库都放在 `lib/`，页面只从本地路径加载：

- `lib/gifuct.bundle.js`：GIF 逐帧解码，来源为 `gifuct-js@2.1.2`。
- `lib/gif.js` 和 `lib/gif.worker.js`：GIF 导出编码，来源为 `gif.js.optimized@1.0.1`。
- `lib/jszip.min.js`：PNG ZIP 和 Sprite Sheet 打包，来源为 `jszip@3.10.1`。
- `lib/transformers.min.js`：AI 主体识别运行时，来源为 `@huggingface/transformers@4.2.0`；`lib/transformers.web.min.js` 保留为同版本备用 bundle。
- `lib/ort-wasm-simd-threaded.jsep.*` 和 `lib/onnxruntime/`：ONNX Runtime Web wasm，来源为 `onnxruntime-web@1.26.0-dev.20260416-b7804b056c`。
- `models/onnx-community/MVANet-ONNX/`：默认 AI 背景移除模型，使用 `model_q8.onnx`，来源为 `onnx-community/MVANet-ONNX`，MIT 许可证。

`onnx-community/BEN2-ONNX` 是高质量重模型备选，但默认权重约 1.2GB，不作为第一版内置模型。

这些依赖只在浏览器本地运行，不上传素材，也不依赖 CDN。

## 实现后的本地验证

推荐通过项目内 npm 脚本启动本地 HTTP 服务：

```powershell
npm install
npm start
```

Windows 也可以运行本地启动脚本。脚本会自动切到脚本所在目录，缺少依赖时自动执行 `npm install`，然后启动服务：

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

或运行：

```cmd
start.cmd
```

`start.cmd` 双击运行时必须保留 CMD 窗口，窗口里显示依赖安装和网站运行状态。服务启动后会自动打开网页；关闭 CMD 窗口必须停止本地网站。

然后访问：

```text
http://127.0.0.1:5177/
```

AI 主体识别模式依赖本地 Worker、wasm 和模型文件读取。AI 模式必须通过本地 HTTP 服务打开，不能使用 `file://` 直接访问。

## 手工验收清单

### 输入与抽帧

- 能导入视频。
- 能导入 GIF。
- 能导入图片序列。
- 视频可设置起止时间和 FPS。
- 页面显示预估帧数。
- 超过 200 帧时给性能提示。

### 批量去背景

- 能自动从四角取样。
- 能手动补点和删除采样点。
- 能调整容差、羽化、去边缘污染。
- 浏览器可访问 `http://127.0.0.1:5177/?testKeyerPreserveSourceAlpha=1` 验证颜色键不会把原图已透明像素重新变成不透明黑色。
- 能先预览当前帧效果，确认后再对工作集逐帧重新计算去背景。
- 批量去背景后能撤销、重做。
- 能切换到 AI 主体识别模式，避免主体内部相似背景色被颜色键误删。
- 预览支持棋盘格、纯色背景、原图对比。
- 修改参数后能从原始帧重新计算，避免画质反复劣化。

### 单帧编辑器

- 能打开单帧编辑器。
- 画笔、橡皮、填充、换色、矩形、椭圆、边缘柔化可用。
- 撤销、重做、还原、保存、保存并关闭可用。
- 单帧编辑只影响当前帧，不隐式批量重放手绘轨迹。

### 整理

- 能勾选工作集。
- 能删除帧。
- 能减帧。
- 能排序。
- 能播放动画预览。

### 导出

- PNG ZIP 能导出并保留 alpha。
- Sprite Sheet 能导出 PNG 图集和 JSON 描述。
- GIF 能导出，并提示透明边缘会退化。
- 浏览器可访问 `http://127.0.0.1:5177/?testGifTransparencyExport=1` 验证 GIF 导出的透明区域不会被编码成不透明绿色。
- 导出只包含工作集帧。
- 自定义文件名和分辨率设置生效。

## 导出文件检查

导出 ZIP 后至少检查：

- 文件数量与工作集帧数一致。
- PNG 文件可打开。
- 透明背景在支持 alpha 的查看器中保留。

导出 Sprite Sheet 后至少检查：

- 图集 PNG 可打开。
- `metadata.json` 存在。
- `spritesheet.json` 存在。
- JSON 中帧坐标数量与工作集帧数一致。
- 浏览器可访问 `http://127.0.0.1:5177/?testSpriteSheetDefaultExactSize=1` 验证两帧 2160×3840 在原图缩放 20%、默认参数下导出尺寸为 864×768。
- 浏览器可访问 `http://127.0.0.1:5177/?testSpriteSheetCompactWidth=1` 验证 Sprite Sheet 图集宽度按已摆放帧的实际占用计算，而不是直接使用图集最大尺寸。
- 浏览器可访问 `http://127.0.0.1:5177/?testSpriteSheetOversizeGuard=1` 验证 Sprite Sheet 图集尺寸超限时显示可操作的中文提示，而不是底层 `Canvas export failed`。
- 浏览器可访问 `http://127.0.0.1:5177/?testExportBusyState=1` 验证导出期间其他控件置灰，当前导出按钮显示导出中，结束后恢复。
- 浏览器可访问 `http://127.0.0.1:5177/?testExportSourceScale=1` 验证导出区原图分辨率、原图缩放百分比和缩放后尺寸显示一致，并且导出尺寸会先按百分比缩放。

## 验证回复要求

完成任务时，回复必须列出：

- 运行过的命令。
- 命令结果。
- 未能运行的验证及原因。
- 仍需用户手工检查的项目。
