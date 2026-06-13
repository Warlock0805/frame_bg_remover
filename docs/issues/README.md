# 本地 Issue 索引

这些 issue 来自 `docs/design.md` 的第一版 PRD，按依赖顺序发布。每个 issue 都是一个可验证的纵向切片，完成后应能独立演示或检查。

| Issue | 类型 | 状态 | 前置依赖 |
| --- | --- | --- | --- |
| [001 单页工具骨架与本地验证闭环](001-single-page-shell.md) | AFK | done | 无 |
| [002 视频抽帧最小闭环](002-video-frame-extraction.md) | AFK | done | 001 |
| [003 图片序列导入与自然排序](003-image-sequence-import.md) | AFK | done | 001 |
| [004 GIF 解码策略与导入闭环](004-gif-import-decision.md) | HITL | done | 001 |
| [005 FrameStore 与工作集整理闭环](005-framestore-organizer.md) | AFK | done | 001，002 或 003 |
| [006 Keyer 批量去背景最小闭环](006-keyer-batch-background-removal.md) | AFK | done | 005 |
| [007 去背景预览与参数交互](007-keyer-preview-controls.md) | AFK | done | 006 |
| [008 单帧编辑器修补闭环](008-single-frame-editor.md) | AFK | done | 005，006 |
| [009 PNG ZIP 导出闭环](009-png-zip-export.md) | AFK | done | 005，006 |
| [010 Sprite Sheet 导出闭环](010-sprite-sheet-export.md) | AFK | done | 005，006 |
| [011 GIF 导出与透明退化提示](011-gif-export.md) | AFK | done | 005，006 |
| [012 200 帧性能提示、进度与取消体验](012-performance-progress-cancel.md) | AFK | done | 002，005，006 |

## GitHub 后续 Issue 镜像

这些 issue 已发布到 GitHub，用于跟踪第一版之后的资源预算和选择素材状态加固。文件名不占用本地 001-012 编号，避免破坏第一版 harness 检查。

| GitHub Issue | 本地镜像 | 类型 | 状态 | 前置依赖 |
| --- | --- | --- | --- | --- |
| [#1 素材导入增加硬性资源预算](https://github.com/Warlock0805/frame_bg_remover/issues/1) | [github-001-resource-budget-import.md](github-001-resource-budget-import.md) | AFK | done | 无 |
| [#2 批量与 AI 素材处理增加预算校验](https://github.com/Warlock0805/frame_bg_remover/issues/2) | [github-002-resource-budget-processing-ai.md](github-002-resource-budget-processing-ai.md) | AFK | done | #1 |
| [#3 导出流程增加资源预算估算](https://github.com/Warlock0805/frame_bg_remover/issues/3) | [github-003-resource-budget-export.md](github-003-resource-budget-export.md) | AFK | done | #1 |
| [#4 选择素材区域显示资源预算说明](https://github.com/Warlock0805/frame_bg_remover/issues/4) | [github-004-source-resource-budget-notice.md](github-004-source-resource-budget-notice.md) | AFK | done | 无 |
| [#5 选中素材后支持删除并锁定其他上传入口](https://github.com/Warlock0805/frame_bg_remover/issues/5) | [github-005-source-selection-lock-delete.md](github-005-source-selection-lock-delete.md) | AFK | done | #4 |
| [#6 处理中禁用删除素材避免异步写回旧帧](https://github.com/Warlock0805/frame_bg_remover/issues/6) | [github-006-source-delete-busy-guard.md](github-006-source-delete-busy-guard.md) | AFK | done | #5 |
| [#7 选中素材后用删除按钮替代文件选择控件](https://github.com/Warlock0805/frame_bg_remover/issues/7) | [github-007-source-delete-replaces-input.md](github-007-source-delete-replaces-input.md) | AFK | done | #6 |
