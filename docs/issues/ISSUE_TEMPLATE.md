# Issue 模板

## 状态

- 状态：
- 类型：功能 / 修复 / 文档 / harness / 验证
- 切片类型：AFK / HITL
- 前置依赖：
- 覆盖用户故事：

## 上下文入口

- 必读文档：
  - `AGENTS.md`
  - `docs/design.md`
  - `docs/TESTING.md`
- 相关文件：

## 目标

-

## 非目标

-

## 允许改动

-

## 禁止改动

-

## 验收标准

-

## Harness 要求

- 行为变更先给 RED 证据，再实现 GREEN。
- 只改当前 issue 需要的文件。
- `AFK` issue 可直接实现；`HITL` issue 必须先确认阻塞决策。
- 如果试跑暴露流程缺口，回写到 `AGENTS.md`、`docs/TESTING.md`、本模板或检查脚本。
- 回复中列出真实运行过的验证命令和结果。

## 验证命令

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\check_project_docs.ps1
```

## 手工验证

-

## 回归风险

-
