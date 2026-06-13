# GitHub #2 批量与 AI 素材处理增加预算校验

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/2
- 状态：done
- 类型：功能 / 验证
- 切片类型：AFK
- 前置依赖：GitHub #1
- 覆盖用户故事：20、32、47、48

## 目标

为批量去背景、单帧 AI 主体识别和 AI Worker 增加资源预算。主线程在提交处理前校验画布尺寸，Worker 内部再次校验宽高、像素数和 ImageData 长度，避免绕过 UI 造成本地浏览器内存暴涨。

## 验收标准

- [x] 批量去背景在当前工作集超过帧数、单帧像素或总像素预算时拒绝执行。
- [x] 单帧 AI 主体识别在当前帧超过单帧像素预算时拒绝执行并显示中文错误。
- [x] AI Worker 对 width、height、像素数和 ImageData 长度做防御性校验。
- [x] 预算错误不破坏撤销/重做历史，也不会留下操作进行中的按钮状态。
- [x] 回归检查覆盖主线程和 Worker 预算标记。

## 验证命令

```powershell
npm run check:resource-budget
npm run check
```

## 完成记录

- `assets/app.js` 在批量处理和单帧 AI 操作前执行预算校验。
- `assets/ai-worker.js` 增加 Worker 侧资源预算防线。
- `tools/check_resource_budget.ps1` 校验主线程和 Worker 预算标记。
