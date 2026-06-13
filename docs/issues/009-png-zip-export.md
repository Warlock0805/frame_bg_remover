# 009 PNG ZIP 导出闭环

## 状态

- 状态：done
- 类型：功能
- 切片类型：AFK
- 前置依赖：005 FrameStore 与工作集整理闭环；006 Keyer 批量去背景最小闭环
- 覆盖用户故事：38、42、43、47、48

## 上下文入口

- 必读文档：
  - `AGENTS.md`
  - `docs/design.md`
  - `docs/TESTING.md`
- 相关文件：
  - `index.html`
  - `docs/TESTING.md`

## 目标

实现 PNG ZIP 导出闭环。用户可以选择工作集帧，设置文件名和分辨率，导出每帧一个透明 PNG 的 ZIP 文件。

## 非目标

- 不实现 Sprite Sheet 导出。
- 不实现 GIF 导出。
- 不做云端压缩或上传。

## 允许改动

- 修改导出设置、PNG 编码、ZIP 打包和下载逻辑。
- 如引入前端打包库，记录用途、来源和替代方案。
- 补充导出文件检查说明。

## 禁止改动

- 禁止导出非工作集帧。
- 禁止丢失透明 alpha。
- 禁止上传素材到远程服务打包。

## 验收标准

- 用户能设置导出文件名。
- 用户能选择原始、64、128、256、512 或自定义分辨率。
- 导出前显示帧数和性能风险。
- ZIP 文件只包含工作集帧。
- ZIP 中每帧是 PNG。
- PNG 保留透明 alpha。
- 未编辑帧使用原始图，已编辑帧优先使用编辑图。

## Harness 要求

- 行为变更先给 RED 证据，再实现 GREEN。
- 只改当前 issue 需要的文件。
- 如果试跑暴露流程缺口，回写到 `AGENTS.md`、`docs/TESTING.md`、本模板或检查脚本。
- 回复中列出真实运行过的验证命令和结果。

## 验证命令

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_project_docs.ps1
```

## 手工验证

- 勾选部分工作集帧后导出 PNG ZIP。
- 解压 ZIP，确认文件数量等于工作集帧数。
- 打开 PNG，确认透明 alpha 保留。
- 修改分辨率后重复导出。

## 回归风险

- ZIP 依赖不可离线使用。
- 缩放时 alpha 被破坏。
- 导出包含被取消勾选的帧。
