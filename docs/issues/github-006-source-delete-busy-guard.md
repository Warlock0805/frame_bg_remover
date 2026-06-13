# GitHub #6 处理中禁用删除素材避免异步写回旧帧

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/6
- 状态：done
- 类型：修复 / 验证
- 切片类型：AFK
- 前置依赖：GitHub #5
- 覆盖用户故事：49、50

## 目标

修复选择素材删除操作与异步处理任务之间的竞态。素材导入、视频抽帧、GIF 解码、批量去背景或导出任务进行中时，删除素材操作必须不可触发，避免用户清空界面后旧任务继续完成并写回帧列表。

## 验收标准

- [x] 视频抽帧、图片导入、GIF 解码等素材处理进行中时，删除素材按钮禁用。
- [x] 批量去背景或导出进行中时，删除素材按钮禁用。
- [x] 任务结束后，删除素材按钮恢复可用。
- [x] 浏览器回归测试覆盖“进行中删除素材不可触发”。

## 验证命令

```powershell
npm run check:source-selection
npm run check
```

## 完成记录

- `assets/app.js` 增加 `state.sourceProcessing`。
- `runWithProgress` 开始和结束时刷新选择素材状态。
- 选择素材状态测试覆盖处理中禁用删除按钮。
