# 画风库(给 ComfyUI 插画生成用,不是 UI 配色)

跟同目录 `palettes.md` 是两回事:`palettes.md` 管场景背景/文字/强调色(`theme.json`),这份管**插画本身长什么画风**——ComfyUI 生成 `illustration`/`storyboard`/`gallery` 素材时,提示词里加哪段风格描述。SKILL.md 第 4.5 步生成插画时先来这里挑一条贴合本集调性的画风,拼进提示词。

## 用法

生成插画时,提示词 = "画面内容描述" + 下面挑中那条的 `styleSuffix` + `references/scenes.md`「生成插画」章节规定的背景色/SFW/无字铁律(`solid <深/浅> studio background color <本集theme.json的bg主色hex>, no text, no watermark, tasteful, safe for work, fully clothed`)。**背景色铁律不可省**,画风描述只是补在它前面。

| 名称 | 适合的内容 | styleSuffix(拼进提示词) |
|---|---|---|
| 蓝图技术图(blueprint-schematic) | 拆解结构/原理/工程感强的概念 | `technical blueprint schematic illustration, monochrome ink line art, cross-hatching, engineering annotations and measurement marks, compass rose, aged technical drawing aesthetic` |
| 复古航海手绘(vintage-nautical-ink) | 冒险/探索/叙事性强的比喻画面 | `vintage nautical ink and watercolor illustration, aged map paper texture, compass rose and sea-monster motifs, painterly detailed maritime aesthetic, weathered vintage chart style` |

## 新增画风的流程

跟 `palettes.md` 的新增流程一样:用户提供一张参考图,提炼出这张图**画法上**(不是配色上)的关键特征——是线稿/水彩/剪影/像素/3D渲染?有没有标志性元素(蓝图的网格标注、航海图的罗盘)?写成一句能直接拼进 ComfyUI 提示词的 `styleSuffix`,加进上面的表。
