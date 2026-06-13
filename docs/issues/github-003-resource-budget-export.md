# GitHub #3 导出流程增加资源预算估算

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/3
- 状态：done
- 类型：功能 / 验证
- 切片类型：AFK
- 前置依赖：GitHub #1
- 覆盖用户故事：38、39、40、43、44、45、47

## 目标

为 PNG ZIP、Sprite Sheet 和 GIF 导出增加资源预算。导出前基于原图缩放百分比、导出尺寸、裁切选项和选中帧估算输出尺寸；超过单画布、总像素或 atlas 预算时停止导出并显示中文错误。

## 验收标准

- [x] PNG ZIP 导出在缩放后单帧或总像素超过预算时拒绝导出。
- [x] Sprite Sheet 在生成中间 Canvas 前先估算并拒绝明显超限的导出。
- [x] GIF 导出在缩放后尺寸或累计像素超过预算时拒绝导出。
- [x] 导出中的按钮置灰/导出中状态保持现有行为，预算错误后恢复可操作状态。
- [x] `npm run check` 纳入资源预算检查，`docs/TESTING.md` 记录验证命令和测试入口。

## 验证命令

```powershell
npm run check:resource-budget
npm run check
```

## 完成记录

- 导出流程改为先计算目标尺寸，再创建导出 Canvas。
- Sprite Sheet 在非裁切模式提前估算 atlas，裁切模式按实际裁切结果校验。
- `tools/check_export_source_scale.ps1` 同步到新的导出尺寸函数名。
