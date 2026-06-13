# AI 主体识别去背景设计

## 目标

在现有颜色键去背景之外，新增“AI 主体识别”模式，用通用背景移除模型识别主体，避免主体内部与背景相似的颜色被误删。

## 方案

- 默认模型使用 `onnx-community/MVANet-ONNX` 的 `q8` 权重，许可证为 MIT，权重约 134MB。
- `onnx-community/BEN2-ONNX` 作为文档中的高质量重模型备选，不作为默认内置模型，因为默认权重约 1.2GB。
- Transformers.js 和 ONNX Runtime Web 运行时放在 `lib/`，模型文件放在 `models/onnx-community/MVANet-ONNX/`。
- 页面关闭远程模型加载，只从本地路径读取模型和 wasm。
- UI 在批量去背景区域提供模式选择：`颜色键` 与 `AI 主体识别`。
- 现有“预览当前帧效果 -> 确认应用到工作集 -> 批量撤销/重做”流程保持不变。

## 数据流

颜色键模式沿用现有 `Keyer.apply(originalCanvas, samples, params)`。

AI 模式新增 `SubjectSegmenter`：

1. 首次使用时动态导入 `lib/transformers.web.min.js`。
2. 设置 `env.allowRemoteModels = false`、`env.allowLocalModels = true`、`env.localModelPath = "./models/"`。
3. 设置 `env.backends.onnx.wasm.wasmPaths` 指向本地 `lib/onnxruntime/` 文件。
4. 加载 `pipeline("background-removal", "onnx-community/MVANet-ONNX", { dtype: "q8" })`。
5. 对输入 canvas 生成透明背景结果 canvas。
6. 预览和确认应用继续通过现有批量历史快照恢复。

## 错误处理

- 如果浏览器无法加载模型或 wasm，状态提示模型加载失败，不修改工作集。
- 如果 AI 模型不可用，用户仍可切回颜色键模式处理。
- 批量过程中取消任务时，沿用现有取消逻辑。

## 验收

- 页面能选择 `AI 主体识别` 模式。
- AI 模式会显示模型状态。
- 应用代码包含本地 Transformers.js、ONNX Runtime wasm 和 MVANet 模型路径。
- 浏览器自测入口可验证 AI 模式的预览、确认、撤销和重做流程。
- 原有颜色键模式、播放预览、视频 seek 回归继续通过。
