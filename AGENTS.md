# AGENTS.md

## 默认协作规则

- 所有回答、文档、提交说明使用中文。
- 先读真实项目文件，再做计划或改动。
- 改动保持最小，禁止顺手重构无关代码。
- 发现需求不清时先问；能从仓库确认的问题先读仓库。
- 用户未要求时，不创建登录、注册、上传服务器、云端处理功能。

## 必读入口

- `docs/design.md`：当前 PRD、用户故事、实现决策、测试决策、验收标准和非目标。
- `docs/HARNESS_ENGINEERING_WORKFLOW.md`：本项目智能体开发流程。
- `docs/TESTING.md`：当前可执行验证命令和手工验证清单。
- `docs/issues/README.md`：本地 issue 索引，按依赖顺序列出可领取的纵向切片。
- `docs/issues/ISSUE_TEMPLATE.md`：拆任务或写本地 issue 时使用。

## 项目边界

- 项目目标是一个浏览器本地运行的单页视频帧去背景工具。
- 默认交付主文件为 `index.html`。
- 默认不上传素材、不引入后端、不做账号系统。
- 默认优先支持 200 帧以内的浏览器本地处理。
- 批量去背景只覆盖颜色键、羽化、去边缘污染等去背景相关操作。
- 自由画笔、橡皮、矩形、椭圆等单帧编辑轨迹不做批量重放。

## 文件与产物规则

- 可编辑：`index.html`、`docs/`、`tools/`，以及后续明确创建的 `assets/` 或 `lib/`。
- 谨慎编辑：设计文档中的已确认范围；变更范围前先说明取舍。
- 禁止提交：浏览器下载物、导出的 ZIP/GIF/PNG/Sprite Sheet、临时测试素材、缓存目录。
- 如需保存样例素材，放入专门的测试目录并在文档中说明用途。

## 本地 Issue 规则

- 默认从 `docs/issues/README.md` 领取任务。
- `ready-for-agent` 且 `AFK` 的 issue 可以直接实现。
- `needs-decision` 或 `HITL` 的 issue 先停下确认，不要自行替用户做依赖、架构或产品取舍。
- `004 GIF 解码策略与导入闭环` 已确认：GIF 导入和导出依赖使用本地 vendored 前端库，放在 `lib/`，不走 CDN。
- 完成 issue 后，如发现依赖、验收标准或验证命令不准，回写具体 issue 和索引。

## 验证命令

当前 harness 检查：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_project_docs.ps1
```

实现 `index.html` 后，至少执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_project_docs.ps1
```

并按 `docs/TESTING.md` 完成本地浏览器手工验证。

## 开发流程

- 行为变更先写可验证目标，再实现。
- 修 bug 时先给出复现或失败证据，再修复。
- 实现后运行相关检查，并在回复中写明真实运行过的命令和结果。
- 试跑中发现流程缺口，回写到 `AGENTS.md`、`docs/TESTING.md`、issue 模板或检查脚本。
