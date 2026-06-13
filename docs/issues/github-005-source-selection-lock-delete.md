# GitHub #5 选中素材后支持删除并锁定其他上传入口

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/5
- 状态：done
- 类型：功能 / 验证
- 切片类型：AFK
- 前置依赖：GitHub #4
- 覆盖用户故事：49、50

## 目标

选择任一素材后，将该素材类型的入口切换为“删除素材”，并将其他上传入口置灰。点击删除素材时先确认；确认后清空当前上传素材、视频预览、预估帧数、进度提示、已生成帧列表、工作集、去背景预览和批量历史，然后恢复所有上传入口可选。

## 验收标准

- [x] 选择视频、GIF 或图片序列后，其余上传选项置灰且不能继续选择文件。
- [x] 当前已选素材入口显示“删除素材”操作。
- [x] 点击删除素材会弹出确认；取消确认不改变当前素材状态。
- [x] 确认删除后清空上传素材、预览、估算、帧列表、工作集和去背景相关状态。
- [x] 回归检查覆盖上传互斥、删除确认和清空界面。

## 验证命令

```powershell
npm run check:source-selection
npm run check
```

## 完成记录

- `assets/app.js` 增加 `updateSourceSelectionState`、`setActiveSourceFiles`、`clearSelectedSource`。
- `index.html` 为上传入口增加 source option 标记和删除按钮。
- 浏览器测试入口：`http://127.0.0.1:5177/?testSourceSelectionLockClear=1`。
