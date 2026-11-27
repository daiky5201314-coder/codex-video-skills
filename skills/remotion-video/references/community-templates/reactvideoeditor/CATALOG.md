# reactvideoeditor/remotion-templates 全量目录（81个组件）

> 来源：https://github.com/reactvideoeditor/remotion-templates 。许可依据与署名见同目录 `NOTICE.md`。
> 本地全量代码在同目录下，文件名即组件名（如 `card-flip.tsx`）。按用途分类，方便挑选，
> 不是每个都要用——先按分类找方向，再进对应文件看实现。

## 图表/数据 (10)
`area-chart` `line-chart` `donut-chart` `pie-chart` `comparison-chart` `chart-animation`
`progress-bars` `progress-steps` `circular-progress` `stat-counter`

对应引擎现有的 Bars/CountUp/Compare 场景，可以对比抄一遍看有没有更好的动效实现。

## 文字动效 (13)
`animated-text` `bounce-text` `bubble-pop-text` `floating-bubble-text` `glitch-text` `popping-text`
`pulsing-text` `slide-text` `text-highlight` `title-split` `typewriter-subtitle` `chapter-title`
`cinematic-title-intro`

对应引擎 Title/Statement 场景的文字入场,已经借了 ali-abassi 仓库的 BlurReveal 手法(该仓库未随本项目分发,见 NOTICE.md),这批可以补充更多花样。

## Logo动效 (9)
`logo-blur-reveal` `logo-bounce-drop` `logo-fade-reveal` `logo-glitch-reveal` `logo-scale-rotate`
`logo-spin-reveal` `logo-split-reveal` `logo-stroke-draw` `logo-typewriter`

片头/片尾用,跟引擎的 ThreeAccent/three 场景是同一类需求。

## 转场 (13)
`blinds-transition` `cross-dissolve` `fade-through-black` `iris-transition` `morph-transition`
`pixel-transition` `push-transition` `slide-wipe` `whip-pan` `zoom-pulse` `zoom-through`
`letterbox-reveal` `clock-wipe`

对应引擎 SceneWrapper 的场景入场——这批是场景与场景之间切换用,跟 ali-abassi 仓库的
transitions.tsx 是同一类(该仓库未随本项目分发),选几种补进 `ui.tsx`。

## 图片/图集 (11)
`gallery-grid` `masonry-gallery` `image-carousel` `image-comparison-slider` `image-zoom-reveal`
`photo-stack` `polaroid-frame` `ken-burns` `rotating-carousel` `split-screen` `picture-in-picture`

对应引擎 Illustration/Storyboard/Gallery 场景,`ken-burns`这个引擎已经在用了(Illustration.tsx的缓慢推近),
其余是没试过的图片呈现方式。

## 卡片/列表 (3)
`card-flip` `animated-list` `quote-card`

`quote-card`适合"金句/核心判断"类场景,`animated-list`适合bullets场景,`card-flip`适合两面对照/翻转揭示。

## 氛围/背景特效 (14)
`bokeh-circles` `camera-shake` `film-burn` `geometric-patterns` `gradient-shift` `grid-pulse`
`liquid-wave` `matrix-rain` `noise-grain` `particle-explosion` `spotlight-reveal` `starfield`
`vignette-pulse` `parallax-pan`

对应引擎的 Background.tsx(常驻背景),现在只有一套深色渐变,这批是背景氛围的候选升级方向。

## UI提示/结束语 (7)
`notification-pop` `subscribe-reminder` `end-card` `credits-roll` `countdown-intro` `countdown-timer` `lower-third`

`lower-third`(下三分之一字幕条)是引擎生产管线目前没有的形态,想加字幕条时可以从它起步;`end-card`/`credits-roll`
是片尾候选。

## 音频 (1)
`sound-wave`

音频可视化组件,可直接用于音频波形类画面。

---

**怎么用这份目录**：不是要把81个全部搬进引擎——按用户当下的实际需要（比如"这次想升级转场"）来这份目录里挑对应分类，
打开具体文件看实现，觉得合适再借鉴/移植进 `engine/src/` 对应位置。跟色卡库同一个使用逻辑：库存着，按需取。
（这批文件是原样 vendor 进来的第三方代码，**不要就地修改**，见同目录 `NOTICE.md`。）
