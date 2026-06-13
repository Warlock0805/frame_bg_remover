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
