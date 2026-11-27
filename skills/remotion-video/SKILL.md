---
name: remotion-video
description: "口播成片画面生成器——输入一份带时间戳的口播字幕(SRT),先按本集内容定一套美术风格(深浅底皆可,每集独立),再自动切分画面点、判断每点该用什么画面、按时间戳算出每段动画时长,用 Remotion 引擎渲染成一条与口播总时长对齐的成片(拖到剪辑轨0秒对齐即用)。用 /remotion-video [字幕路径] 触发,不传路径时从当前对话判断哪个 Case。当用户说'把这份字幕做成画面/按字幕出片/这条口播配画面成片/用remotion出个视频/字幕转视频'时使用。只做抽象概念/数据/对比/流程/叙事这类能自制的画面,真实素材(新闻截图、产品界面、官方图)不伪造,留占位并登记素材清单。"
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# remotion-video — 口播字幕→整条时间轴成片

你负责把一份**带时间戳的口播字幕(SRT)**,变成一条**和口播总时长完全一样长**的解说画面成片。每期先按内容出一套独立的美术风格(深浅底皆可,不强制跨集一致),每个画面点卡在它对应的字幕时间戳上出现,时长由时间戳算出。用户把它拖到剪辑轨 0 秒对齐,就和真人口播同步。

覆盖全部画面需求——数据/对比/流程/叙事/片头片尾,按时间戳自动定时长,直出 mp4。

`ARGUMENTS` 给了字幕路径就处理那份;为空则从当前对话最近的 Case 判断,判断不出就问用户是哪个 Case、字幕在哪。

## 第 0 步:画幅——用户没说就先问

两套画幅并行,**用户没指定时必须先问一句**(事后换画幅等于整套重排,见 `references/STYLE.md`):

| | 竖版(抖音) | 横版(B站/视频号) |
|---|---|---|
| `meta.width/height` | 1080 × 1920 | 1920 × 1080 |
| `safe` 安全内容区 | x60–930 / y200–1500 | x96–1824 / y54–1026 |
| `pip` 真人位(右上) | x605–1015 / y150–630 | x1224–1824 / y84–422 |

坐标全在 `engine/src/layout.ts` 的 `useLayout()` 里,**场景代码不许再写死尺寸**。
横版的排版差异由引擎自动处理,你只要在 `meta` 里填对 width/height:
- 内容按 `design` 固定尺寸排版后等比缩放进安全区(竖版 870×1300 / 横版 1240×780),横版相当于字号自动放大一档。
- `steps` ≤4 步自动改横排(→);`timeline` >5 点自动切两列;`illustration`/`storyboard`/`image` 图框自动变宽幅;`three` 的文案自动上移。

## 第 0.5 步:美术风格设计——不强制跨集一致,要"好看"

**每集单独出一套美术风格**,不再默认沿用 STYLE.md 或 `theme.ts` 里那套写死的深色琥珀/青绿(那套只是没走这一步时的兜底默认值,老 Case 兼容用,**新 Case 不要选它**)。

**色卡库优先**:`references/palettes/` 攒了一批可直接抄的完整配色方案,比每次从零定配色更快也更可控。

1. 先读 `references/palettes/palettes.md` 的速查表,按本集内容调性挑一条最贴的色卡(严肃/技术/悬念偏深底更有戏剧张力,温暖/生活/教程偏浅底更亲和,拿不准就问用户)。挑到了直接读对应 `references/palettes/<slug>.json`,原样把内容抄进 `<Case>/画面素材/theme.json`,跳过第 2、3 步。
   **默认优先挑带 `"flat": true` 的色卡**(如 `eco-flat-infographic.json`)——扁平矢量风格是本 skill 的默认美术方向,除非用户明确要写实/电影感。理由不只是审美:`flat:true` 会让 `Background.tsx` 跳过渐变辉光,而 8-bit 渐变在视频压缩后容易出色阶断层(banding),扁平纯色底从根上没有这个问题。`flat` 同时决定第 4.5 步插画用哪套提示词,见 `references/scenes.md`。
2. **色卡库里没有合适的**才自己定一套配色。产出 `<Case>/画面素材/theme.json`,字段如下:
   ```json
   { "isDark": true, "flat": false, "bg": "...", "fg": "...", "fgDim": "...", "fgFaint": "...", "accent1": "...", "accent2": "...", "accent3": "...", "card": "...", "font": "...", "illustrationAccents": ["...", "..."] }
   ```
   `isDark` 必须跟 `bg` 实际亮度一致——浅底配深字系(`fg`/`fgDim`/`fgFaint` 用黑色系半透明),深底配白字系,别漏配反了导致看不清。
   `illustrationAccents` 是给插画生成用的 4–6 个同色系 hex(比 UI 的 `accent1/2/3` 更多色阶,营造层次),UI 配色要少而稳定,两者不是同一套变量。
   自己定完建议顺手存进 `references/palettes/` 供以后复用(流程见 `palettes.md`「新增色卡的流程」)。
   *(可选:如果你装了配色检索类工具/skill,可以用它出候选,再翻译成上面这组 hex。本 skill 不依赖任何特定工具。)*
3. 深浅底怎么选(自己定时用):内容调性优先——严肃/技术/悬念类深底更有张力,温暖/生活/教程类浅底更亲和;没有强烈倾向就问用户一句。
4. **用户提供参考图时要记录**——先判断这张图是"网站/UI配色"还是"插画画风"(比如线稿/水彩/蓝图技术图这种画法参考,不是背景色参考):
   - 配色类 → 转 `references/palettes/palettes.md`「新增色卡的流程」。
   - 画风类(会影响第 4.5 步插画怎么画,不影响 `theme.json`)→ 转 `references/palettes/illustration-styles.md`「新增画风的流程」。
   - 拿不准是哪种就都记一份,或者问用户这张图是要给背景配色用还是给插画风格用。
   两种都是存成库文件供以后所有 Case 复用,不是只用一次就丢。
5. 这一步产出的 `theme.json` 只影响当前 Case,不改引擎源码——第 5 步写 deck.json 时原样塞进 `meta.theme`,第 4.5 步生成插画时要读它。

---

## 上岗第一步:定位 `<SKILL_DIR>` + 读风格基线 + 场景清单

**动手前先确定 `<SKILL_DIR>`**——本 skill 的安装路径。下文所有路径和命令里的 `<SKILL_DIR>`
都指这个目录,它可能是用户级的 `~/.claude/skills/remotion-video`,也可能是项目级的
`<项目>/.claude/skills/remotion-video`,两种装法都合法。**别猜、别写死相对路径**:
你此刻正在读的这份 `SKILL.md` 就躺在这个目录的根下,直接从它的实际路径取所在目录即可。
下文 bash 片段里的 `SKILL_DIR="<本 skill 的安装路径>"` 就是填这个绝对路径,填完整段可直接粘贴执行。

开始前先读:
- `<SKILL_DIR>/references/STYLE.md`(视觉风格基线——画幅/安全区/字号层级/视觉层级/构图/动效基调)
- `<SKILL_DIR>/references/scenes.md`(**15 种场景类型 + 每种的 props 规格 + 什么时候用哪种**——选场景/填数据全靠它,别凭记忆)

**输出位置约定**:一条视频的全部产物集中放在它自己的目录下,本 skill 默认按
`<你的项目>/<Case 目录>/画面素材/` 组织——`theme.json`(本集配色)、`deck.json`(场景规格)、
`讲解画面-全片.mp4`(成片)、`素材清单.md`(需要真实素材的清单)都落这里。
Case 目录怎么命名随你的项目习惯,本 skill 只要求"同一条视频的产物在同一个目录里",
下文出现 `<Case>/画面素材/xxx` 时指的就是这个位置。

引擎位置:`<SKILL_DIR>/engine/`(常驻,依赖装一次就行。**别每个 Case 重装**)。图标库在 `<SKILL_DIR>/engine/public/icons/`(124 个 lucide 线性图标,用 `engine/src/Icon.tsx` 引;没有的图标现找/现画 SVG)。
插画生成依赖**本机跑的 ComfyUI**(默认 `127.0.0.1:8188`)——本 skill 不内置调用脚本,按 `references/scenes.md`「生成插画」一节接上你本地的 ComfyUI(想换别的本地/云端文生图方案也行)。ComfyUI 没起就把该画面点降级成 `statement`+图标 或 `image` 占位,别卡住整片。

---

## 工作流程

### 第 1 步:解析字幕

```bash
SKILL_DIR="<本 skill 的安装路径>"   # 见「上岗第一步」,例:~/.claude/skills/remotion-video
node "$SKILL_DIR/scripts/parse-srt.mjs" "<字幕.srt>"
```
输出 `{ totalSec, count, cues:[{i,startSec,endSec,text}] }`。`totalSec` 是全片时长。cue 通常很碎(近乎逐句),**下一步要归并**。
(字幕若是 Markdown 行内 `[00:12]` 格式,自己读出来手工归一化成同样的 cues 结构即可。)

### 第 2 步:切分画面点(beats)——关键判断

把连续 cue 按**语义单元**归并成若干"画面点",每个画面点 = **一个要讲清楚的视觉想法**。
- 每个 beat 的 `startSec` = 它第一条 cue 的 start;`endSec` = 它最后一条 cue 的 end。
- **别把子元素的时间戳丢了**(最常见的翻车点,表现是"提前刨了"):如果这个 beat 会落成
  **多子元素场景**(steps/bullets/compare/bars/gallery/mindmap/timeline/storyboard),归并时要**记住每个子元素
  分别对应哪条 cue**,把那条 cue 的 `startSec` 在第 5 步填进该子元素的 `atSec`。
  只记 beat 首尾时间戳 = 三张卡片一进场全亮,用户还没讲到第二点观众已经看完了。
- 忽略口语碎片("然后呢""呃""对吧")合并进相邻 beat,别为一句语气词单开一屏。
- **一屏一事**:一个 beat 只讲一件事。信息密度低于口播。
- 时长参考:单个画面点约 **6–25 秒**。超过 ~30 秒的连续内容(如复述一整段剧情),用 `timeline`/`steps`/`storyboard` 这类"多条目逐个亮"的场景承载(**逐项配 `atSec`**),别硬塞一屏静态。
- **不必铺满整条时间轴**:没想到合适画面、或纯口语过渡的区间,**留空**——空档处会走氛围背景(真人口播在讲,画面不抢戏)。宁可少而准,别为凑满硬做。

### 第 3 步:分类 A / B(真实素材红线)

每个画面点分两类:
- **A 可自制**——抽象的东西:数据/数字、概念对比、流程步骤、叙事情节、金句、思维导图、方向分叉。→ 选一个场景类型自制。
- **B 需真实素材**——指向**具体真实存在**的东西:新闻截图、产品界面/App录屏、官网截图、真人/发布会画面、官方发布的架构图。
  - **红线:B 类绝不伪造**(见文末「边界」)。用 `image` 场景留占位(带说明),并登记进 `素材清单.md`。判断拿不准 → **默认归 B,在汇报里问用户**。

### 第 4 步:选场景 + 填 props(先读 scenes.md 顶部两条硬规则)

对每个 A 类点,从 `references/scenes.md` 选最贴合的场景类型,按**当段口播原文**填 props。
**动笔前先看 scenes.md 顶部「两条硬规则」**(它们优先于本节的任何摘要),这里只摘要:

- **规则一:文字只写关键词,不写句子。** 用户自己配解说字幕,画面再放一遍口播原句 = 冗余。
  所有文字字段一律**关键词/专有名词/数字,2-8 字**。判据:这句话用户已经说了吗?说了就只留那个词。
  (❌`"AI漫剧的爆发,始于[[Seedance 2.0]]"` → ✅`label:"AI漫剧引爆点"` + `text:"[[Seedance 2.0]]"`)
- **规则二:能上图就别写字。** 叙事/概念/比喻/单场景 → `illustration`;复述剧情/长叙事 → `storyboard`;
  几种类型并列 → `gallery`;这些插画走 ComfyUI 生成(见第 4.5 步)。文字类场景尽量配 `icon`,别整片文字卡。
  **边界拿不准就问**——某个点该不该配图、配什么图,**直接问用户**,别自己定死比例。
- **卡准时机(`atSec`)**:多子元素场景逐项填第 2 步记下的 cue 时间戳;
  `statement` 的 `subAtSec`、`compare` 的 `resultAtSec` 这类"落点"字段尤其要卡——提前亮出来等于替用户把话说了。
  规格见 scenes.md「子元素时机对齐」节。**漏填不报错,只会继续剧透**,写完自己过一遍。
- 要高亮的真重点用 `[[词]]` 包起来上本集 `accent1` 强调色;别整屏花。
- 文案要对得上用户这段在讲什么,不是场景示例里的占位词。
- 片头可用 `title`,片尾收束可用 `three`(3D)。

### 第 4.5 步:生成插画(ComfyUI)

给要上插画的画面点生成示意图,回收进 `engine/public/il/`。命令、提示词铁律、SFW/无字自检、红线,全按 `references/scenes.md`「生成插画」章节——**提示词结尾的背景色描述要读本集 `theme.json` 的 `bg`/`isDark`,不能沿用旧的固定深色底**,否则插画背景跟场景背景对不上会显得拼贴违和。**画风也从 `references/palettes/illustration-styles.md` 里挑**(蓝图技术图/复古航海手绘等,用户持续投喂新的),不是每次都用同一种"cinematic concept illustration, stylized"泛泛描述——库里没有贴合的画风就用泛用描述兜底。**每张生成后必 Read 自检**(Z Image 常塞乱码字、偶尔出裸露/太写实)。本机 ComfyUI 没起就把该点降级为 statement+图标或 image 占位,别卡整片。

### 第 5 步:写 deck.json

写到 `<Case>/画面素材/deck.json`。结构见 `references/scenes.md` 顶部「deck.json 规格」。要点:
- `meta.theme`: 把第 0.5 步产出的 `theme.json` 内容原样塞进去(引擎渲染前会用它整体覆盖默认深色主题;没有这个字段就走默认深色主题,老 Case 不受影响)。
- `meta`: `{title, fps:30, width, height, durationSec:<totalSec>}` —— **width/height 按第 0 步定的画幅填**(竖版 1080×1920 / 横版 1920×1080)。
- `scenes`: 每项 `{type, startSec, endSec, props:{...}}`,按时间顺序排。
- **子元素的 `atSec` 在这一步落地**:把第 2 步记下的"每个子元素对应哪条 cue"填进去
  (`atSec` 用**绝对秒**,直接抄 cue 的 `startSec`,不用减场景起点)。见 scenes.md「子元素时机对齐」。

### 第 6 步:出 Demo 图确认(渲全片前必做,不许跳过)

**先出图,后渲片。** 全片渲染慢(几分钟),demo 图几秒一张——渲完全片才发现风格/构图/剧透问题,重渲成本比先看一眼高得多。这一步产出的是**截图,不是视频**,拿给用户确认。

抽帧命令(不用 `--gl=angle` 以外的参数,`three` 场景照样要加)。**必须先 `cd` 进引擎目录再跑 `npx`**,
否则 npx 在别处找不到 remotion 可执行文件,会报 `could not determine executable to run`:
```bash
SKILL_DIR="<本 skill 的安装路径>"   # 见「上岗第一步」
ENG="$SKILL_DIR/engine"
cd "$ENG"
npx remotion still Deck "$ENG/out/demo-<序号>.png" --frame=<帧号> --props="<deck.json绝对路径>" --gl=angle
```
帧号 = 目标时间(秒) × fps。

**抽哪些帧:**
- **每个画面点中点一帧**——检查:中文字体正常、无出血/压边(内容在当前画幅的 `safe` 内,坐标见第 0 步的表)、文案没占位残留、配色符合本集 `theme.json`、高亮只点在重点上、场景内容跟该段口播对得上、文字是不是收成了关键词(2-8字,规则一)。
- **多子元素场景额外抽边界帧**(光看中点帧看不出剧透):每个子元素 `atSec` 的**前 1 帧**和**后 ~15 帧**各一张,确认前一帧还没出现、后一帧才出来。
  ```bash
  # 例:某卡片 atSec=186.2 → 前1帧 = round(186.2*30)-1 = 5585;出现后 = 5600
  ENG="<本 skill 的安装路径>/engine"
  cd "$ENG"
  npx remotion still Deck "$ENG/out/t1.png" --frame=5585 --props="<deck.json绝对路径>" --gl=angle
  npx remotion still Deck "$ENG/out/t2.png" --frame=5600 --props="<deck.json绝对路径>" --gl=angle
  ```
  一屏里 N 个子元素就抽 N 对。**看到"进场景就全亮"就是 `atSec` 漏填了**,回第 5 步补。
- **安全框自检**(排版有疑问时做):复制一份 deck,在 `meta` 里加 `"guides": true`(**必须挂在 `meta` 下**,写成顶层的 `guides` 引擎不读,是个静默无效的写法),渲同样的代表帧,确认**琥珀虚线框**(`safe`)内容不出框、**白色虚线框**(`pip`)已避开(真人叠加屏)。自检完删掉这份 guides 副本,**成片渲染不能带 `meta.guides`**。

有问题改 `deck.json`(或本集 `theme.json`)重出 demo 图,不用碰引擎代码。

**把 demo 图路径 + 画面点表(序号/时间区间/场景类型/A或B/一句话内容)发给用户,停下等确认。用户没说"可以渲了"之类的话之前,不进入第 7 步。**

### 第 7 步:渲染全片(用户确认 demo 图之后才做)

```bash
SKILL_DIR="<本 skill 的安装路径>"   # 见「上岗第一步」
ENG="$SKILL_DIR/engine"
cd "$ENG"
npx remotion render Deck "<Case绝对路径>/画面素材/讲解画面-全片.mp4" \
  --props="<Case绝对路径>/画面素材/deck.json" --gl=angle
```
- `--props` 传 deck.json 绝对路径;引擎的 `calculateMetadata` 会**按 `durationSec` 自动定全片帧数**,不用你算。
- **有 3D(three)场景必须加 `--gl=angle`**(无头 WebGL)。
- 整片渲染用 `run_in_background`(通常几分钟)。
- **B 类素材文件**(用户已提供的图):拷进 `engine/public/`,`image` 场景的 `props.src` 填**文件名**(引擎用 staticFile 解析)。

### 第 8 步:汇报

给用户:
- 全片路径。
- B 类 / 判断不准的点:说明理由、已登记素材清单、请用户确认(如果第 6 步还没问过)。
- 提示:改哪屏只需说,我改 deck.json 重渲对应段(小改动可以只重出 demo 图确认,不用每次都渲全片)。

**交付到此,停下等审阅。**

---

## 边界

- **不改口播稿/字幕。** 只读字幕、生成画面;写稿/改稿不在本 skill 职责内。
- **不伪造真实素材**(B 类红线)。`image` 只嵌用户提供的图或留占位。
- **一屏一事,文字只放关键词。** 用户自己配解说字幕,画面不复述口播;高亮只点真重点。
- **不许提前剧透。** 子元素跟着 `atSec` 走,用户没说到就别出现。
- **引擎是共享的**,所有 Case 复用 `engine/`;每条视频**唯一的产物是 `deck.json`**(+ 拷进 public 的素材)。别改引擎源码去适配单条片——缺场景类型再来扩 `engine/src/scenes/` + registry。
- **成片是整条时间轴的实心背景**:每集按第 0.5 步的 `theme.json` 定深底或浅底,全屏切走为主,拖到剪辑轨 0 秒和真人口播对齐。另有一套"透明底贴片"形态(Remotion 只出画面固定一小块区域的关键字/数字/脑图,叠在真人素材上),目前**只在 `engine/src/demo/` 有实验实现**(`DemoTransparentOverlay` / `DemoOverlayBox`,样式 token 在 `demo/overlayStyle.ts`),**未并入 `deck.json` 生产管线**——走本 skill 的正式流程时不要按它规划画面。
- **不自动配音频。** 成片是纯画面轨,叠在真人口播上;音频/字幕由剪辑处理。
- **渲全片前必须先出 demo 图给用户确认**(见第 6 步)。理由:全片渲染是分钟级、单帧是秒级,构图/时机/配色的问题在单帧上就能看出来,渲完才发现等于白渲一遍。没经过这一关不许直接跑第 7 步的全片渲染。
