# 010 Sprite Sheet 导出闭环

## 状态

- 状态：done
- 类型：功能
- 切片类型：AFK
- 前置依赖：005 FrameStore 与工作集整理闭环；006 Keyer 批量去背景最小闭环
- 覆盖用户故事：39、44、45、46、47

## 上下文入口

- 必读文档：
  - `AGENTS.md`
  - `docs/design.md`
  - `docs/TESTING.md`
- 相关文件：
  - `index.html`
  - `docs/TESTING.md`

## 目标

实现 Sprite Sheet 导出闭环。用户可以设置图集尺寸、间距、2n 对齐和是否去除透明边距，导出图集 PNG 以及 JSON 描述文件。

## 非目标

- 不实现 `spritesheet.plist`。
- 不实现引擎专属导入插件。
- 不实现自动多图集分页，除非单图集尺寸超限时给出明确提示。

## 允许改动

- 修改 Sprite Sheet 布局、裁切、JSON 描述和下载逻辑。
- 补充 Sprite Sheet 文件检查说明。

## 禁止改动

- 禁止丢失透明 alpha。
- 禁止 JSON 坐标与图集像素不一致。
- 禁止导出非工作集帧。

## 验收标准

- 用户能设置图集尺寸。
- 用户能设置帧间距。
- 用户能选择 2n 对齐。
- 用户能选择是否去除透明边距。
- 导出 PNG 图集保留透明 alpha。
- 导出 `metadata.json`。
- 导出 `spritesheet.json`。
- JSON 至少包含帧名、图集坐标、帧尺寸、源尺寸、是否裁切、裁切偏移。
- JSON 中帧数量等于工作集帧数。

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

- 导出 Sprite Sheet。
- 打开图集 PNG，确认透明区域存在。
- 打开 JSON，确认坐标数量等于工作集帧数。
- 切换去除透明边距，确认裁切信息变化合理。

## 回归风险

- 坐标偏移导致引擎播放错位。
- 裁切透明边距后无法还原源尺寸。
- 图集尺寸不足时失败提示不清楚。
