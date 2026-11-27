# 场景目录 + deck.json 规格(remotion-video 引擎)

选场景、填 props、拼 deck.json 全看这份。文案里 `[[词]]` = 琥珀色高亮(克制用)。

---

## 两条硬规则(先看这个再挑场景)

### 规则一:文字只写关键词,不写句子

**用户自己配解说字幕**,画面上再放一遍口播原句 = 冗余,还抢注意力。所有文字字段
(`text`/`label`/`sub`/`name`/`tag`/`note`/`caption`/标题 等)一律**只放关键词、专有名词、数字,2-8 字**。

| ❌ 整句(旧写法) | ✅ 关键词(现在) |
|---|---|
| `text: "AI漫剧的爆发,始于[[Seedance 2.0]]"` + `sub: "门槛就一个:让观众看懂剧情"` | `label: "AI漫剧引爆点"` + `text: "[[Seedance 2.0]]"` |
| `label: "以前:复杂工作流拼场景"` + `note: "耗时耗力"` | `label: "复杂工作流"` + `note: "几个月"` |
| `text: "内置[[导演智能体]],不懂影视语言也能自动调度镜头"` | `text: "[[导演智能体]]"` + `sub: "不懂影视语言也能拍"`(sub 也要压到 ≤12 字) |
| `note: "画质/物理/流体拉满,但提示词遵循差、对白语言瞎切换"` | `note: "提示词遵循差"`(一个卡片只留最要命的那一点) |

判据:**这句话用户已经在口播里说了吗?说了就别写全,只留他说的那个词。**
画面负责"钉住关键词",不负责复述。

### 规则二:"板书"留给结构类内容,其余一律翻译成具象插画,不配文字说明

分界线比"能上图就上图"更清晰:

- **只有展示流程图、脑图、层级图这类"结构关系"的内容,才需要文字类场景**(`statement`/`compare`/`bullets`/`steps`/`timeline`/`diverge`/`mindmap`/`bars`/`countup`)——这类场景本质是"板书",负责画出信息之间的结构/顺序/对比关系,文字是这类场景不可替代的部分。
- **除此之外的内容**(概念、比喻、事件、判断、氛围……)**一律尽量翻译成具象插画**(`illustration`/`storyboard`/`gallery`),不是"能上图就上图"这种偏好,是默认动作。
- **插画类场景默认不配 `caption`/`sub` 文字说明**——用户自己配的解说字幕已经在承担"这张图是什么意思"这个功能,画面下面再放一行字幕内容的复述是双重冗余(比规则一说的"整句冗余"更进一步:连关键词复述都不需要,因为图已经把意思画出来了)。只有在插画本身**不足以说清楚指代对象**时(比如同一张图里有多个元素、需要点名指哪个)才补极简的关键词标注,不是常规操作。

判据一句话:**这条内容是"结构"还是"画面"?结构用板书,画面用插画,插画上不再摞字幕。**

例:"Seedance霸榜半年"是一个可以被画出来的画面(领奖台+奖杯+鲜花),直接生成插画、不配文字；"可灵→Sora→Veo3依次落败→H3应战"是一个有先后顺序的结构关系,才用`steps`场景配文字。

---

## deck.json 规格

```json
{
  "meta": { "title": "AI编剧节点", "fps": 30, "width": 1080, "height": 1920, "durationSec": 240.5 },
  "scenes": [
    { "type": "title", "startSec": 0.0, "endSec": 3.7, "props": { "title": "AI编剧{节点}", "subtitle": "AI影视自动化工作流" } },
    { "type": "statement", "startSec": 4.3, "endSec": 7.7, "props": { "label": "最难一环", "text": "[[编剧节点]]" } }
  ]
}
```
- `startSec`/`endSec` 来自字幕时间戳;引擎自动换算 `帧 = 秒 × fps`,场景时长 = `(endSec-startSec)×fps`。
- 场景可留空档(某段没画面点):空档处走氛围背景,不用填。
- `calculateMetadata` 按 `meta.durationSec`(或最后一个 scene 的 endSec)定全片长度。
- 所有 `props` 里的文字支持 `[[高亮]]`(标题场景用 `{高亮}`,见下)。

---

## 子元素时机对齐:`atSec`(别提前剧透)

一个场景里有多个子元素时(steps 的卡片、bullets 的条目、storyboard 的图……),
**口播是一个个念到的,画面就不能一进场景全刷出来**——那等于替用户把后面的话先说了。

**`atSec` = 该子元素对应字幕 cue 的绝对开始秒**(直接抄 `parse-srt.mjs` 输出的 `startSec`,
不用减场景起点,引擎自己换算)。

```json
{ "type": "steps", "startSec": 144.2, "endSec": 198.3, "props": {
  "title": "半年,没人踢得动",
  "flow": false,
  "steps": [
    { "label": "可灵 V3 Omni", "note": "提示词遵循差", "state": "fail", "atSec": 150.8 },
    { "label": "Sora",         "note": "3月弃牌",       "state": "fail", "atSec": 186.2 },
    { "label": "Veo3",         "note": "太贵",          "state": "fail", "atSec": 194.1 }
  ] }}
```
→ 可灵卡片 150.8s 出、Sora 186.2s 才出、Veo3 194.1s 才出,跟口播念到的节奏严丝合缝。
(旧写法三张卡在 144.2s 进场后 1 秒内全亮完,口播还没开口讲 Sora,观众已经看到了。)

**哪些字段吃 `atSec`:**

| 场景 | 带 `atSec` 的位置 |
|---|---|
| `steps` / `bullets` / `compare` / `bars` / `gallery` / `mindmap` / `timeline` | 每个 item / step / branch / beat |
| `compare` | 额外有 `resultAtSec`(结论行——**最容易剧透的地方,必卡**) |
| `storyboard` | 每个 panel(决定这张图从几秒放到几秒) |
| `statement` | `textAtSec`(主关键词)、`subAtSec`(补充/落点——**同样容易剧透**) |
| `diverge` | `straight.atSec` / `branch.atSec`(两条路一般一前一后被讲到) |

**规则:**
- 场景里子元素 ≥2 个、且它们在口播里**分先后被念到** → **逐个必填 `atSec`**。
- 子元素是一口气带过的(少见)→ 可不填,走默认索引错峰。
- 不填 `atSec` 行为跟以前完全一样(向后兼容),所以**"忘了填"不会报错,只会继续剧透**——
  写完 deck.json 自己过一遍:每个多元素场景是不是都填了。
- `storyboard` 尤其注意:不填 `atSec` 时是按场景总时长**均分**切图,只有"几张图节奏确实均匀"
  才对得上;口播讲述有快有慢时必须逐张填。

---

### 画幅:竖版 / 横版

`meta.width/height` 填 **1080×1920(竖版)** 或 **1920×1080(横版)**,其余全自动——
安全区、背景、图框比例、字号档位都由 `engine/src/layout.ts` 的 `useLayout()` 按画幅派生,
**场景代码里不许再写死尺寸**。横版下这些场景会自动换排布:

| 场景 | 横版下的变化 |
|---|---|
| 全部 | 内容按 1240×780 排版后等比放大进安全区(竖版是 870×1300),等于字号放大一档 |
| `steps` | ≤4 步改**横排**(箭头朝右);>4 步仍竖排 |
| `timeline` | >5 个点自动切**两列**(仍按时间先左后右) |
| `illustration` | 图框按 `frame` 变体走宽幅,尺寸见下方「插画/图集画框尺寸」 |
| `storyboard` | 画框 740×740(图区 630)→ **1000×520**(图区 450) |
| `gallery` | 卡片竖框 → **宽幅**(≤2 张 560×315 / ≥3 张 380×214,插画本来就是 16:9) |
| `image` | 占位/嵌图框改宽扁(界面截图本来就是横的) |
| `compare` | 卡片放宽(2 张 380 / ≥3 张 330) |
| `three` | 片尾文案上移(横版只有 1080 高) |

**插画/图集画框尺寸**(生成插画时按这里的宽高比算 `--width`/`--height`,别抄示例里的正方形):

| 画框 | 竖版 1080×1920 | 横版 1920×1080 |
|---|---|---|
| `illustration` `frame:"boxed"`(默认) | 780×810 | 1060×490 |
| `illustration` `frame:"full-bleed"` | 850×1180 | 1200×740 |
| `illustration` `frame:"polaroid"` | 700×620 | 720×460 |
| `illustration` `frame:"canvas"` | 整个画布 1080×1920 | 整个画布 1920×1080 |
| `storyboard` 单张图区 | 740×630 | 1000×450 |
| `gallery` ≤2 张 | 400×540 | 560×315 |
| `gallery` ≥3 张 | 270×380 | 380×214 |

> 这张表是 `Illustration.tsx` / `Storyboard.tsx` / `Gallery.tsx` 里 `boxW`/`boxH`/`imgH` 的当前值,
> 改过场景代码就以代码为准。

---

## 15 种场景

### title — 片头/大标题
逐字上浮 + 描边线 + 副标题。**高亮用 `{}` 包**(整词,不是 `[[]]`)。
```json
{ "type":"title", "props":{ "title":"AI编剧{节点}", "subtitle":"整个工作流最难的一环" } }
```
用于:开篇、章节大标题。副标题也要短,别写成一句解说词。

### statement — 关键词 / 核心判断
大字居中,`[[]]` 高亮,可选上标签 `label` + 下补充 `sub` + 顶部图标 `icon`。
时机:`textAtSec` / `subAtSec`。
```json
{ "type":"statement", "props":{ "label":"根本原理", "text":"预测[[下一个词]]", "sub":"给个种子就往下推", "subAtSec":88.4, "icon":"brain" } }
```
用于:钉住一个关键词、点一个原理。一条片的主力场景。
**注意**:`text` 放关键词不是判断句(规则一);`sub` ≤12 字,且它常是落点,记得卡 `subAtSec`(规则见 atSec 节)。

### countup — 数字递进
大数字 count-up(占场景约 65% 时长后定格)。
```json
{ "type":"countup", "props":{ "label":"上下文窗口", "value":1000000, "suffix":"tokens", "tail":"约 [[7 本《三体》]]" } }
```
用于:强调一个关键数字/量级。`value` 是数字。

### compare — 并列对比卡
N 个选手,`win:true` 者青绿高亮;可带结论行 `result`。
每张卡 `atSec`,结论行 `resultAtSec`(**结论最容易剧透,必卡**)。
```json
{ "type":"compare", "props":{ "title":"两种做法", "items":[
  {"name":"人工骨架","tag":"定结构","win":true,"atSec":42.1},
  {"name":"AI 填肉","tag":"补细节","atSec":47.8} ],
  "result":"骨架给[[人]],填充给[[AI]]", "resultAtSec":53.2 } }
```
用于:A vs B、几方横评、角色分工对比。

### bars — 条形图
逐条生长 + 数值 count-up,`win` 高亮。每条可带 `atSec`。
```json
{ "type":"bars", "props":{ "title":"编程能力", "items":[ {"name":"K3","value":92,"win":true,"atSec":61.0}, {"name":"Claude","value":88,"atSec":66.5} ], "max":100 } }
```
用于:打分/排名/量化对比。`max` 可省(默认取最大值)。

### bullets — 要点列表
逐条回弹入场,`ordered:true` 显示序号。每项可带 `atSec`。
```json
{ "type":"bullets", "props":{ "title":"三类骨架库", "ordered":false, "items":[
  {"text":"情感片","atSec":30.2}, {"text":"卡通片","atSec":33.6}, {"text":"搞笑片","sub":"各有套路","atSec":37.1} ] }}
```
用于:并列要点、分类罗列。

### steps — 流程/迭代步骤
竖排节点 + 箭头,每步可标状态 `state`: `"ok"`(✓青绿)/`"fail"`(✕红)/`"active"`(琥珀)/省略(编号)。
每步可带 `atSec`。
```json
{ "type":"steps", "props":{ "title":"试了很多次", "steps":[
  {"label":"单一提示词","state":"fail","atSec":70.4},
  {"label":"拆多节点","state":"fail","atSec":76.9},
  {"label":"skill + 知识库","state":"ok","note":"好了一些","atSec":83.5} ] }}
```
用于:演进过程、"试了A不行→试了B"、操作步骤。
**`"flow": false` 关掉连接箭头**——几项是**并列**关系时必须关(如"这个通道有、那两个还没有"),否则箭头会被读成先后顺序。
**横版 >4 步会竖排堆叠,5 步就会顶出安全区**——超过 4 步拆成两屏(实测)。

### timeline — 故事/流程时间线
左侧竖轴 + 圆点,情节点逐个亮起。适合**较多条目**(6-10)的叙事复述。每点可带 `atSec`。
```json
{ "type":"timeline", "props":{ "title":"俗套的英雄救美", "beats":[
  {"label":"女友被抓","atSec":12.0}, {"label":"闯地宫","atSec":16.4}, {"label":"见女主被打倒","atSec":21.9},
  {"label":"濒死觉醒","atSec":27.2}, {"label":"反杀救人","atSec":32.8} ] }}
```
用于:复述剧情、讲一串事件、长流程。**长段落(>30s)首选**,避免一屏静态。

### diverge — 分叉对比
同一起点,一条直走(AI/向量走它认为对的方向),一条向上分叉(我们真正想要的)。两条各带 `atSec`。
```json
{ "type":"diverge", "props":{ "title":"两条相反的路",
  "straight":{"label":"开源 → [[闭源]]", "atSec":229.6},
  "branch":{"label":"闭源 → [[开源]]", "atSec":236.7} }}
```
用于:"不是A而是B"、方向相悖、预期落差。

### mindmap — 思维导图
中心核心 + 放射分支(建议 3-6 个)。每个分支可带 `atSec`(连线和节点一起跟着走)。
```json
{ "type":"mindmap", "props":{ "core":"骨架库", "branches":[
  {"label":"情感","atSec":50.1}, {"label":"卡通","atSec":53.4}, {"label":"搞笑","atSec":56.8} ] }}
```
用于:一个核心 + 若干并列维度/分类。

### image — 素材位(B 类去处)
有 `src`(放进 `engine/public/` 的文件名,或 http/data URI)→ 嵌入;无 `src` → 显眼占位卡。**红线:绝不伪造真实素材。**
```json
{ "type":"image", "props":{ "src":"kimi-benchmark.png", "caption":"官方跑分截图(用户提供)" } }
{ "type":"image", "props":{ "note":"此处需:AI编剧工具界面截图" } }
```
用于:新闻截图/产品界面/官方图。用户有图就嵌,没有就占位 + 进素材清单。

### three — 3D 片头/片尾
旋转多面体(真 WebGL)+ 收束文案。**渲染时命令要加 `--gl=angle`。**
```json
{ "type":"three", "props":{ "caption":"模型还在[[加速迭代]]", "subcaption":"片尾副标题占位" } }
```
用于:片尾收束、片头氛围。一条片用 1-2 处即可,别滥用。

---

## 画面类场景(ComfyUI 生成插画)——"能上图就别写字"的主力

> 见规则二:**叙事/概念/比喻类的屏优先用插画**(调 ComfyUI 生成深色底示意图),列表/步骤/对比/关键词类配图标。生成规范见文末「生成插画」。

### illustration — 单张插画
大图近满幅 + 缓慢 Ken-Burns 推近(不静止)。**默认不配文字说明**(见规则二)——
只有插画本身说不清指代对象时才补极简 `caption`/`sub`,不是常规操作。
```json
{ "type":"illustration", "props":{ "src":"il/concept-node.png", "frame":"full-bleed" } }
```
用于:一个概念/比喻/单场景配一张图。`src` = `il/<名>.png`(放 engine/public/il/)。

**`frame` 四选一,同一集里按内容情绪换着用,别每张都用同一个壳子**(全用同一种会出现"怎么构图都是中间一个框贴图片"的观感):
- `boxed`(默认)——圆角卡片居中,克制稳重,原有效果。
- `full-bleed`——铺得更满,四边径向渐变蒙版柔化融进背景,没有边框/阴影,更沉浸,适合"这就是全部画面"的高光时刻。
- `polaroid`——白色相纸边框(底部留白更厚)+ 轻微倾斜 + 从上方掉落入场,随性亲切感,适合温暖/轻松调性,用多了会跟boxed一样腻,别整集都用同一种。
- `canvas`——真正整屏铺满、不受安全区约束,**必须在 deck.json 该场景实例上同时写 `"full": true`** 才生效;平台 UI 会盖住四角,重要内容要避开。

各 `frame` 的实际画框尺寸见上文「插画/图集画框尺寸」——**生成插画前先定用哪种 frame**,尺寸按它的宽高比算。

### storyboard — 故事板/连环插画
多张图顺序播放(交叉淡入 + 轻推近)+ 每张说明。**把长叙事变成"看图讲故事"**。
**每张的 `atSec` 决定它从几秒放到几秒**(放到下一张的 atSec);不填则按总时长均分,
只有节奏确实均匀时才对得上——口播有快有慢就必须逐张填。
```json
{ "type":"storyboard", "props":{ "title":"俗套的「英雄救美」", "panels":[
  {"src":"il/hero1.png","label":"女友被抓","atSec":28.4},
  {"src":"il/hero2.png","label":"闯地宫","atSec":39.2},
  {"src":"il/hero3.png","label":"反杀救人","atSec":52.1} ] }}
```
用于:复述剧情、多步演绎、长段落(>25s)。panels 建议 4-6 张。

### gallery — 图集
2-3 张插画并排,逐个回弹入场 + 标签。每张可带 `atSec`。
```json
{ "type":"gallery", "props":{ "title":"三类骨架库", "items":[
  {"src":"il/genre-romance.png","label":"情感片","atSec":30.2},
  {"src":"il/genre-cartoon.png","label":"卡通片","atSec":33.6},
  {"src":"il/genre-comedy.png","label":"搞笑片","atSec":37.1} ] }}
```
用于:几种类型/几个例子并列展示。

---

## 图标(给文字场景加图,不手搓)

`statement` / `bullets` / `steps` / `compare` 都支持图标字段,用 lucide 线性图标(CSS mask 自动染主题色):
- `statement`: `"icon":"brain"`(顶部大图标)
- `bullets` item: `"icon":"sprout"`(替换项目符号圆点里的内容)
- `steps` step: `"icon":"wand-sparkles"`(无 state 时显示在节点圆里)
- `compare` item: `"icon":"pen-tool"`(卡片名称上方)

已拉取可用图标(124 个)在 `engine/public/icons/`,**完整索引见 `engine/public/icons/README.md`**(那里按用途分类,还写了 `Icon.tsx` 的用法和染色纪律)。
缺图标就补拉:`curl -sL "https://unpkg.com/lucide-static@latest/icons/<名>.svg" -o engine/public/icons/<名>.svg`(lucide 约 1500 个)。

---

## 生成插画(本机 ComfyUI)

叙事/概念/比喻类的画面点,调**本机跑的 ComfyUI**(默认 `127.0.0.1:8188`)生成示意插画,回收进 `engine/public/il/`。
本 skill 不内置调用脚本——用 ComfyUI 自带的 Web UI 手动出图、或用你自己的 API 调用脚本都行。
下面这行只是示意"一条命令出一张图"的形态,`<你的调用脚本>` 换成你本地实际的那个:

```bash
# 本机 ComfyUI(127.0.0.1:8188);模型以 Z Image 为例,换别的文生图模型同理
node "<你的调用脚本>" zimage --prompt "<英文提示词>" --width <按目标画框比例算> --height <按目标画框比例算>
# 出图后拷进 engine/public/il/<名>.png,deck.json 里用 il/<名>.png 引用
```
铁律:
- **生成尺寸必须按目标画框的宽高比来算,不能无脑用一个固定尺寸**(典型翻车:统一用 1088×1088 正方形生成,塞进 `illustration` 场景横版 `boxed` 画框 1060×490(约 2.16:1)后,`objectFit:cover` 把奖杯上半截连同话柄一起裁掉了)。先看清楚要填的是哪个场景、哪个画幅(竖版/横版)、哪种 `frame`,对着上文「插画/图集画框尺寸」那张表(或直接读 `Illustration.tsx`/`Storyboard.tsx`/`Gallery.tsx` 里当前的 `boxW`/`boxH`/`imgH`)算出比例,`--width`/`--height` 按这个比例出图,不要不看目标框直接抄示例里的正方形。构图时也要把主体(比如奖杯)留在画面中央偏下,别顶到画框上沿,给裁切留余量。
- **提示词英文**,结尾必带:`, cinematic concept illustration, stylized, solid <深/浅> studio background color <本集theme.json的bg主色hex>, no text, no watermark, tasteful, safe for work, fully clothed`——**颜色跟本集 `theme.json` 走,不再固定 `#0e1420`**:`isDark:true` 用 `solid dark studio background color <hex>`,`isDark:false` 用 `solid light studio background color <hex>`(纯色底免抠像 + SFW + 无裸露)。插画背景色跟场景背景色不一致会显得违和拼贴,务必对上本集风格。
- **`theme.flat:true` 时整套画风换成扁平矢量插画,不再是写实/电影感**(参考方向是扁平城市插画 / ECO Infographic 那一路,配套色卡见`references/palettes/eco-flat-infographic.json`;**扁平是所有新 Case 的默认风格,不是某一集的一次性尝试**)。提示词结尾改用:`, flat vector illustration, flat design style, solid flat colors only, no gradients, no shadows, no lighting effects, simple geometric shapes, thick clean outlines, minimalist corporate infographic art style, rich color palette using <本集色卡的illustrationAccents数组,4-6个协调色>, no text, no watermark, tasteful, safe for work, fully clothed`。**配色要丰富,别只用accent1/2/3三个色糊弄**——色卡json里专门加了`illustrationAccents`字段(4-6个同色系但深浅/色相有变化的hex,跟UI用的accent1/2/3是两套东西:UI要少而稳定,插画可以多而有层次),写插画提示词时读这个数组,不要只读accent1/2/3。**实测效果很好**(出图是干净的纯色块矢量插画,配色精确落在给定色卡上,没有一丝渐变)——Z Image对"flat design/no gradients/no shadows"这类明确风格指令的服从度很高,不是"隐约暗示"就能出效果,要把"扁平""纯色块""无渐变无阴影"这几个关键词直白地写进提示词。**别再混用写实和扁平**:同一集选定`flat:true`后,这集所有插画都要用扁平提示词重新生成,不能新旧两种画风混在一张deck里,那样比配色不搭还违和。
- **别指望它不出字**:Z Image 常无视 "no text" 硬塞乱码字母——**生成后必 Read 每张自检**,出乱码字/裸露/太写实就调提示词重跑(秒级)。
- **红线**:只生成**示意图**,绝不生成真实新闻截图/产品界面/官方图/真人/已知角色(同第 3 步的 B 类红线)。
- **连环插画**:走 silhouette/剪影/dramatic 风格,跨图风格更统一(角色一致性 zimage 保不住,剪影可掩盖)。
- **默认不配 caption/文字说明**(见规则二)——插画本身要能把意思画清楚,用户的解说字幕负责讲清楚,别再摞一行复述。
- **可选:把关键短语直接烧进插画里当海报字**(实测可行,别被"Z Image 中文不行"的旧印象劝退)——"不想要字它硬塞"和"明确指定要画什么字"是两种完全不同的表现,后者实测中文短语(4-8字)也能清晰渲染。提示词里直接写:`, the Chinese text '<关键词>' in huge bold modern sans-serif characters integrated into the composition as a design element` (英文关键词同理,示例见下)。**这是高光时刻的加分选项,不是默认动作**,有代价要清楚:
  - 字被烧进图里之后**不再受 `atSec` 精确时机控制**,也不是账号统一字体栈,是模型自己选的字重字形——用"视觉整合感"换"精确控制力"。
  - **自检要求比平时更高**:平时自检是防止"不想要的乱码"意外出现,这里字本身就是内容的一部分,写错一个字就是实打实的内容错误,不是装饰性瑕疵,生成后要逐字核对,不确定就多跑几版。
  - 适合"这句话就是本场景唯一要传达的核心判断"这种场合(比如milestone感想、结论性判断句),不是常规操作,常规场景仍然是"插画不配字"或者"插画+Remotion单独渲染的文字叠加"。
- 本机 ComfyUI 没起/出图失败:该点降级为 `statement`+图标 或 `image` 占位,别卡住整片。

---

## 选型速查

| 口播在做什么 | 用哪个场景 |
|---|---|
| 一个概念/比喻/单场景 | **illustration**(插画优先)/ statement+图标 |
| 复述剧情/一串事件/长叙事 | **storyboard**(连环插画优先)/ timeline |
| 几种类型/几个例子并列 | **gallery**(图集优先)/ bullets+图标 |
| 开篇/章节标题 | title |
| 抛观点、钉关键词、讲原理 | statement(+icon) |
| 强调一个数字 | countup |
| A vs B、几方对比、分工 | compare(+icon) |
| 打分/排名 | bars |
| 并列要点、分类罗列 | bullets(+icon) |
| 试了A不行→试了B(演进) | steps(+icon) |
| "不是A而是B"、方向相悖 | diverge |
| 一个核心 + 若干分支 | mindmap |
| 要真实截图/界面/官方图 | image(B类,不伪造) |
| 片头/片尾氛围 | three |

> **交稿前自查两条**(对应本文顶部两条硬规则):
> 1. 每个文字字段是不是都收成了关键词(2-8字),有没有残留整句判断句?
> 2. 每个多元素场景(steps/bullets/compare/bars/gallery/mindmap/timeline/storyboard)是不是逐项填了 `atSec`?
>    `statement` 的 `subAtSec`、`compare` 的 `resultAtSec` 这些"落点"字段有没有卡?漏填不会报错,只会继续剧透。

## 扩场景

缺类型就加:`engine/src/scenes/NewScene.tsx`(参考现有场景,吃 props + 可选 `durationInFrames`)→ 在 `engine/src/scenes/registry.ts` 注册 `type`(需要全屏加 `full:true`)→ 在本文件补一条。
