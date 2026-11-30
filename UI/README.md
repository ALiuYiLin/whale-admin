# UI — 设计文件

对应架构图里的 `UI` 节点：放界面设计与交付素材，不参与构建。

建议组织方式：

```
UI/
├── figma/          # Figma 导出（.fig 或导出的 PDF/PNG）
├── screens/        # 页面截图与标注
├── assets/         # 图标、插画、字体等切图源文件
└── tokens.md       # 颜色、字号、间距等设计变量说明
```

约定：

- 图片体积大的设计稿优先放对象存储/设计平台，仓库里只留版本化的导出图与 token 说明。
- 落地到代码时，设计变量同步到 `packages/components/src/styles/tokens.css`（组件库的设计令牌），不要两份各写一套。

## 当前文件

- `pen/ui.pen`：Pencil 设计稿（若依后台 UI 重构），内含设计变量（accent `#0E7C66`、line `#E4E7EC`、圆角与字号等），组件库的 `tokens.css` 即由此整理而来。
- `pen/ui-assets/`：设计稿引用的截图素材。
