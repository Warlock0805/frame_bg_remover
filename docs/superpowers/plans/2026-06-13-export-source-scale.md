# 导出原图缩放与分辨率显示实现计划

> **给智能体执行者：** 必须逐项执行并验证。步骤使用复选框语法跟踪。

**目标：** 导出区显示当前选中帧原图分辨率，并允许用户设置原图缩放百分比；所有导出先按百分比缩放，再执行现有分辨率选项和后续处理。

**架构：** 在导出参数区新增 `原图缩放 %` 输入、`原图分辨率` 显示和 `缩放后` 显示。`scaleCanvas()` 增加前置百分比缩放步骤，PNG ZIP、Sprite Sheet、GIF 继续调用同一个函数。

**技术栈：** 静态 HTML/CSS/JavaScript、PowerShell 检查脚本、浏览器 URL 参数自测。

---

### 任务 1：失败检查

**文件：**
- 新建：`tools/check_export_source_scale.ps1`
- 修改：`package.json`

- [x] **步骤 1：写静态失败检查**

检查 `export-source-scale`、`export-source-resolution`、`export-scaled-resolution`、`getExportSourceScale`、`updateExportResolutionInfo`、`testExportSourceScale` 等标记。

- [x] **步骤 2：运行检查确认失败**

运行：`npm run check:export-source-scale`

预期：失败，提示缺少新增 HTML 或 app marker。

### 任务 2：实现 UI 与缩放逻辑

**文件：**
- 修改：`index.html`
- 修改：`assets/app.js`
- 修改：`tools/check_app_features.ps1`

- [x] **步骤 1：新增导出参数控件**

导出区增加原图缩放百分比输入和两个显示项。

- [x] **步骤 2：修改缩放函数**

`scaleCanvas()` 先按 `getExportSourceScale()` 缩放原图，再执行现有 `original / fixed / custom` 分辨率规则。

- [x] **步骤 3：刷新显示**

选中帧变化、导出百分比变化、导出分辨率变化、自定义宽高变化后刷新显示。

### 任务 3：验证

**文件：**
- 修改：`assets/app.js`
- 修改：`docs/TESTING.md`

- [x] **步骤 1：增加浏览器自测**

新增 `runExportSourceScaleTest` 和 `?testExportSourceScale=1`，验证显示尺寸和实际缩放 canvas 尺寸。

- [x] **步骤 2：运行验证**

运行 `npm run check`，再用浏览器跑 `testExportSourceScale=1`。
