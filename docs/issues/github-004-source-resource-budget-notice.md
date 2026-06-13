# GitHub #4 选择素材区域显示资源预算说明

## 状态

- GitHub Issue：https://github.com/Warlock0805/frame_bg_remover/issues/4
- 状态：done
- 类型：功能 / 验证
- 切片类型：AFK
- 前置依赖：无
- 覆盖用户故事：7、48、49

## 目标

在选择素材区域显示资源预算说明，让用户在上传前看到当前浏览器本地处理的硬性限制。说明靠近上传入口，保持简短，不新增登录、远程上传或配置项。

## 验收标准

- [x] 选择素材标题说明下方显示资源预算提示。
- [x] 文案说明最多 300 帧、单帧 1200 万像素、GIF 200MB、累计 12 亿像素、超过 200 帧性能提示。
- [x] 提示说明素材只在本地浏览器处理。
- [x] 验证脚本覆盖稳定 DOM 标记和文案。

## 验证命令

```powershell
npm run check:source-selection
npm run check
```

## 完成记录

- `index.html` 增加 `data-testid="source-resource-budget"`。
- `assets/styles.css` 增加资源预算提示样式。
- `docs/TESTING.md` 记录资源预算说明的检查范围。
