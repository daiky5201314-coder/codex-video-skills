# 分镜计划

时间单位秒，固定 30 fps，默认输出为源时间轴，画幅用 1080×1920 或 1920×1080。场景不得重叠，允许空档。输入示例：

```json
{
  "duration": 5,
  "width": 1920,
  "height": 1080,
  "accent": "#ff861f",
  "scenes": [
    {"kind":"flow","mode":"full","start":0.5,"end":4.5,"title":"加工顺序","items":[{"label":"输入"},{"label":"处理"},{"label":"输出"}],"source":"已校对口播，第 1 句"}
  ],
  "captions": [{"start":0.5,"end":4.5,"text":"先输入，接着处理，最后输出。"}]
}
```

可用 mode 为 full、overlay、split、local。素材为空时仅显示独立动画。bars/line/donut/count 的 items 使用有限数字 value，标明 unit 和 source；donut 仅限非负、总和大于零的互斥分类。compare 固定两个 items，structure 首项是根节点，后面至多三项。flow、timeline 默认 2–4 节点，可用 detail 标记日期或动作。map 的 geometry 是本地投影成 900×660 画布坐标的 SVG 路径，可省略并制作示意路径。points 是按顺序排列的二维点坐标，items 是对应地名。geometry 是原创线框示例，复杂真实 3D 应另写本地 Three.js 场景。关键词和卡片字段尽量简短，复杂内容需扩展组件后重新抽查。

在 Remotion 后端，bars、line 的点和文字、timeline、flow、compare、structure 的卡片、count、keyword 及 card 可在单项设置 `at`，使用剪后全局时间的秒数。例如口播到 12.3 秒才揭晓某个数值时，把该柱的 `at` 设为 12.3。Pillow/FFmpeg 备选按整张卡片淡入，若要逐节点揭晓，可将同一画面拆成连续场景。
