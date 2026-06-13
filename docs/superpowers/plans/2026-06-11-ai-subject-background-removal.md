# AI Subject Background Removal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a local AI subject-recognition background removal mode that preserves subject colors similar to the background.

**Architecture:** Keep the existing keyer flow intact and add `SubjectSegmenter` as a second background-removal engine. Both engines feed the same preview, confirm, batch undo, and batch redo pipeline.

**Tech Stack:** Static HTML, browser canvas, Transformers.js 4.2.0, ONNX Runtime Web, `onnx-community/MVANet-ONNX` q8 ONNX model.

---

### Task 1: Static Harness

**Files:**
- Create: `tools/check_ai_subject_background_removal.ps1`
- Modify: `docs/TESTING.md`

- [ ] **Step 1: Write a failing static check**

The check must assert the UI mode selector, local runtime files, model files, `SubjectSegmenter`, and browser self-test URL.

- [ ] **Step 2: Run the check and verify it fails**

Run:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_ai_subject_background_removal.ps1
```

Expected: failure because UI and runtime files do not exist yet.

### Task 2: Vendor Runtime And Model

**Files:**
- Create: `lib/transformers.web.min.js`
- Create: `lib/ort-wasm-simd-threaded.jsep.mjs`
- Create: `lib/onnxruntime/ort-wasm-simd-threaded.asyncify.mjs`
- Create: `lib/onnxruntime/ort-wasm-simd-threaded.asyncify.wasm`
- Create: `lib/onnxruntime/ort-wasm-simd-threaded.mjs`
- Create: `lib/onnxruntime/ort-wasm-simd-threaded.wasm`
- Create: `models/onnx-community/MVANet-ONNX/config.json`
- Create: `models/onnx-community/MVANet-ONNX/preprocessor_config.json`
- Create: `models/onnx-community/MVANet-ONNX/onnx/model_q8.onnx`

- [ ] **Step 1: Copy Transformers.js browser files from npm package**

Copy `dist/transformers.web.min.js` and `dist/ort-wasm-simd-threaded.jsep.mjs`.

- [ ] **Step 2: Copy ONNX Runtime wasm files from npm package**

Copy the threaded asyncify and Safari fallback `.mjs/.wasm` files.

- [ ] **Step 3: Download MVANet q8 model files**

Download `config.json`, `preprocessor_config.json`, and `onnx/model_q8.onnx` from Hugging Face.

### Task 3: UI And Engine Integration

**Files:**
- Modify: `index.html`
- Modify: `assets/app.js`
- Modify: `assets/styles.css`

- [ ] **Step 1: Add removal mode controls**

Add radio controls for `颜色键` and `AI 主体识别`, plus a model status line.

- [ ] **Step 2: Add `SubjectSegmenter`**

Implement local-only dynamic import, local wasm paths, local model path, q8 pipeline loading, and canvas output conversion.

- [ ] **Step 3: Route preview and commit through selected engine**

`prepareKeyerPreview` and `commitKeyerPreviewToWorkset` should call the selected engine while keeping batch history unchanged.

- [ ] **Step 4: Add browser self-test**

Add `?testAiSubjectBackgroundRemoval=1` to verify AI mode preview, confirm, undo, and redo.

### Task 4: Verification

**Files:**
- Modify: `docs/TESTING.md`
- Modify: `tools/check_app_features.ps1`

- [ ] **Step 1: Run syntax and static checks**

```powershell
node --check .\assets\app.js
powershell -ExecutionPolicy Bypass -File .\tools\check_ai_subject_background_removal.ps1
powershell -ExecutionPolicy Bypass -File .\tools\check_app_features.ps1
```

- [ ] **Step 2: Run old regressions**

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_batch_keyer_preview_history.ps1
powershell -ExecutionPolicy Bypass -File .\tools\check_play_preview_perf.ps1
powershell -ExecutionPolicy Bypass -File .\tools\check_video_seek_resilience.ps1
```

- [ ] **Step 3: Run browser self-test**

Open:

```text
http://127.0.0.1:5177/?testAiSubjectBackgroundRemoval=1
```

Expected: `document.body.dataset.aiSubjectBackgroundRemovalTest` becomes `passed` and console has no errors.
