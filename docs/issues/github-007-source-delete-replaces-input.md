# GitHub #7 选中素材后用删除按钮替代文件选择控件

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/7
- 状态：done
- 类型：修复 / 验证
- 切片类型：AFK
- 前置依赖：GitHub #6
- 覆盖用户故事：49、50

## 目标

修复选择素材入口的视觉交互偏差。选中视频、GIF 或图片序列后，当前入口应由文件选择控件切换为“删除素材”按钮，而不是同时显示一个禁用的文件选择控件和删除按钮。

## 验收标准

- [x] 选择素材后，当前素材入口隐藏文件选择控件，仅显示“删除素材”。
- [x] 其他素材入口保持置灰且不能选择文件。
- [x] 删除素材确认清空后，三个文件选择控件恢复显示。
- [x] 浏览器回归测试覆盖当前文件选择控件隐藏和删除后恢复。

## 验证命令

```powershell
npm run check:source-selection
npm run check
```

## 完成记录

- `assets/styles.css` 增加 `.source-option.is-selected .file-input { display: none; }`。
- `runSourceSelectionLockClearTest()` 覆盖 file input 隐藏和恢复。
- `tools/check_source_selection_controls.ps1` 增加对应静态标记。
