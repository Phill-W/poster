# Festival SVG Assets

共 22 个 SVG 素材，均已处理为 `fill="currentColor"`，默认颜色为 `#ec008c`。

## 修改颜色方式

```tsx
<img src="/shapes/festival/qixi_valentines_day.svg" />
```

如果你以内联 SVG 或 ReactComponent 方式引入，可以通过 CSS 的 `color` 修改：

```tsx
<div style={{ color: "#ff0000" }}>
  {/* inline svg */}
</div>
```

如果你直接用 `<img>` 引入，浏览器不会继承 `currentColor`，建议：
1. 将 SVG 内容内联渲染；或
2. 在代码中读取 SVG path，使用 Konva.Path 的 `fill` 传入颜色；或
3. 批量替换 SVG 内部 `style="color:#ec008c"` 为目标颜色。

## 推荐放置路径

`client/src/assets/shapes/festival/`
