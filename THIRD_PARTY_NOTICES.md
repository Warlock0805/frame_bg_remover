# 第三方声明

本项目整体使用 MIT License。项目中随仓库分发的第三方运行时库、模型文件和开发依赖仍遵循各自原始许可证。

## 随仓库分发的运行时文件

| 组件 | 本地文件 | 来源 | 许可证 |
| --- | --- | --- | --- |
| gifuct-js | `lib/gifuct.bundle.js`、`lib/gifuct-js.LICENSE` | `gifuct-js@2.1.2` | MIT |
| gif.js.optimized / gif.js | `lib/gif.js`、`lib/gif.worker.js`、`lib/gif.js.optimized.README.md` | `gif.js.optimized@1.0.1` | MIT |
| JSZip | `lib/jszip.min.js`、`lib/jszip.LICENSE.markdown` | `jszip@3.10.1` | MIT 或 GPLv3，项目按 MIT 使用 |
| Transformers.js | `lib/transformers.min.js`、`lib/transformers.web.min.js` | `@huggingface/transformers@4.2.0` | Apache-2.0 |
| ONNX Runtime Web | `lib/ort-wasm-simd-threaded.jsep.*`、`lib/onnxruntime/` | `onnxruntime-web@1.26.0-dev.20260416-b7804b056c` | MIT |
| MVANet-ONNX | `models/onnx-community/MVANet-ONNX/` | `onnx-community/MVANet-ONNX` | MIT |

## 开发依赖

`package.json` 中的开发依赖只用于启动本地 HTTP 服务。它们不会被打包进本项目源代码许可证中；具体许可证以 `package-lock.json` 和上游 npm 包声明为准。

## 发布注意

- 分发本项目时应保留根目录 `LICENSE`。
- 分发 `lib/` 和 `models/` 下的第三方文件时，应同时保留本文件和已有的第三方许可证文件。
- 如果后续替换模型或新增 vendored 库，需要同步更新本文件。
