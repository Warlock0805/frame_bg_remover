# GitHub #1 素材导入增加硬性资源预算

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/1
- 状态：done
- 类型：功能 / 验证
- 切片类型：AFK
- 前置依赖：无
- 覆盖用户故事：7、47、48

## 目标

为视频抽帧、GIF 导入和图片序列导入增加硬性资源预算，在分配大量 Canvas 或 ImageData 前先估算帧数、单帧像素、累计像素和 GIF 文件大小。超过预算时停止导入并显示中文错误，避免浏览器卡死。

## 验收标准

- [x] 图片序列导入在文件数、单帧像素或累计像素超过预算时拒绝继续处理。
- [x] 视频抽帧在 FPS、时间范围推导出的帧数或累计像素超过预算时拒绝继续处理。
- [x] GIF 导入在文件大小、逻辑画布像素、解码帧数或累计像素超过预算时拒绝继续处理。
- [x] 超过 200 帧仍保留性能提示；超过硬预算才阻断。
- [x] 回归检查能在不制造超大素材的情况下验证预算守卫。

## 验证命令

```powershell
npm run check:resource-budget
npm run check
```

## 完成记录

- `assets/app.js` 增加 `ResourceBudget` 和导入前预算校验。
- `tools/check_resource_budget.ps1` 覆盖资源预算静态标记。
- `docs/TESTING.md` 记录浏览器测试入口 `http://127.0.0.1:5177/?testResourceBudget=1`。
