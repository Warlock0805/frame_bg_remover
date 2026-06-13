# 工作集批量删除与导出忙碌态实现计划

> **给智能体执行者：** 必须逐项执行并验证。步骤使用复选框语法跟踪。

**目标：** 复用工作集勾选完成批量删除，并在导出期间置灰其他控件、显示当前导出按钮进行中状态。

**架构：** 在现有单页应用中小范围修改 `index.html` 和 `assets/app.js`。批量删除复用 `FrameStore` 的帧集合和工作集勾选，不新增独立选择态。导出忙碌态用一个共享包装器包住 PNG ZIP、Sprite Sheet、GIF 三个导出入口，并保存/恢复控件原 disabled 状态。

**技术栈：** 静态 HTML/CSS/JavaScript、PowerShell 检查脚本、浏览器 URL 参数自测。

---

### 任务 1：失败检查

**文件：**
- 新建：`tools/check_workset_delete_export_busy.ps1`
- 修改：`package.json`

- [x] **步骤 1：写静态失败检查**

检查 `batch-delete-workset`、`deleteWorksetFrames`、`runBatchDeleteWorksetTest`、`setExportUiBusy`、`runExportOperation`、`runExportBusyStateTest` 等标记。

- [x] **步骤 2：运行检查确认失败**

运行：`npm run check:workset-delete-export`

预期：失败，提示缺少 `batch-delete-workset` 或对应 app marker。

### 任务 2：实现批量删除

**文件：**
- 修改：`index.html`
- 修改：`assets/app.js`
- 修改：`tools/check_app_features.ps1`

- [x] **步骤 1：在工作集工具栏加按钮**

新增 `data-testid="batch-delete-workset"` 按钮，文字为 `批量删除`。

- [x] **步骤 2：增加删除逻辑**

新增 `deleteWorksetFrames()`，读取当前 `store.workset`，为空时提示；非空时 `confirm` 确认；确认后删除工作集帧、清空预览状态、刷新帧列表。

- [x] **步骤 3：增加浏览器自测**

新增 `runBatchDeleteWorksetTest` 和 `?testBatchDeleteWorkset=1`，验证确认后只删除工作集帧。

### 任务 3：实现导出忙碌态

**文件：**
- 修改：`assets/app.js`
- 修改：`docs/TESTING.md`

- [x] **步骤 1：增加导出忙碌 helper**

新增 `setExportUiBusy()` 和 `runExportOperation()`，保存原 disabled 状态，导出完成后恢复。

- [x] **步骤 2：包装三个导出入口**

PNG ZIP、Sprite Sheet、GIF 都通过 `runExportOperation()` 执行，当前按钮显示 `PNG ZIP 导出中`、`Sprite Sheet 导出中`、`GIF 导出中`。

- [x] **步骤 3：增加浏览器自测**

新增 `runExportBusyStateTest` 和 `?testExportBusyState=1`，验证导出中其他控件置灰、当前按钮文字变化、结束后恢复。

- [x] **步骤 4：验证**

运行 `npm run check`，再用浏览器跑 `testBatchDeleteWorkset=1` 和 `testExportBusyState=1`。
