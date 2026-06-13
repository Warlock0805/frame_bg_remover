# 单帧编辑操作忙碌态实现计划

> **给智能体执行者：** 必须逐项执行并验证。步骤使用复选框语法跟踪。

**目标：** 单帧编辑执行填充、AI 主体识别、边缘柔化时，禁止同时触发其他编辑操作。

**架构：** 在 `assets/app.js` 增加一个编辑器级别的忙碌状态；填充类工具、AI 主体识别、边缘柔化统一经过同一个操作包装器；继续复用现有按钮禁用样式，只补画布忙碌态。

**技术栈：** 静态 HTML/CSS/JavaScript、PowerShell 检查脚本、浏览器 URL 参数自测。

---

### 任务 1：忙碌态检查

**文件：**
- 新建：`tools/check_editor_operation_busy.ps1`
- 修改：`package.json`

- [x] **步骤 1：写失败检查**

新增 PowerShell 检查，要求出现 `editorOperation`、`runEditorOperation`、`testEditorOperationBusy` 等标记。

- [x] **步骤 2：运行检查并确认失败**

运行：`npm run check:editor-busy`

预期：失败，并显示 `assets/app.js missing content: app marker editorOperation`。

### 任务 2：编辑器忙碌态实现

**文件：**
- 修改：`assets/app.js`
- 修改：`assets/styles.css`
- 修改：`docs/TESTING.md`

- [x] **步骤 1：增加共享忙碌态 helper**

增加 `EDITOR_OPERATION_BUSY_LABELS`、`setEditorOperationBusy`、`runEditorOperation`。

- [x] **步骤 2：把相关操作接入包装器**

填充、透明填充、换色、AI 主体识别、边缘柔化都经过 `runEditorOperation`。

- [x] **步骤 3：增加浏览器自测**

增加 `runEditorOperationBusyTest` 和 `?testEditorOperationBusy=1`，验证操作中禁用其他控件、当前按钮改为进行中、完成后恢复。

- [x] **步骤 4：验证**

运行 `npm run check`，并在浏览器执行 `testEditorOperationBusy=1`、`testEditorSoftenAlpha=1`、`testEditorAiSubjectRemoval=1`。
