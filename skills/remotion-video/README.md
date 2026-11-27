# remotion-video

> 一个 Claude Code skill。仓库：https://github.com/EVZheng-Lab/remotion-video

把一份**带时间戳的口播字幕(SRT)**,自动切分成若干"画面点",按每点内容选场景类型(数据/对比/流程/叙事/插画……)、按字幕时间戳精确算出每段动画时长,用常驻的 [Remotion](https://remotion.dev) 引擎渲染成**一条和口播总时长完全对齐的解说画面成片**——剪辑时把它拖到轨道 0 秒对齐,就和真人出镜口播同步,不用逐帧手动做动画。

## 产出什么

| 输入 | 输出 |
|---|---|
| 一份 SRT 字幕(或带 `[mm:ss]` 时间戳的文本) | `deck.json`(场景规格,人工可读可改)+ 一条 mp4/mov 成片,时长严格等于字幕总时长 |
| 每期一套独立的 `theme.json`(配色) | 画面配色跟随主题,不强制每期视觉一致 |

15 种内置场景类型:标题、判断句、数字递进、对比、柱状图、要点列表、步骤、时间轴、分叉、思维导图、插画(ComfyUI/其他文生图生成)、连环插画、图集、真实素材占位、3D 装饰片尾。

## 安装

用户级(所有项目共用):

```bash
git clone https://github.com/EVZheng-Lab/remotion-video.git ~/.claude/skills/remotion-video
cd ~/.claude/skills/remotion-video/engine
npm install
```

或项目级(只给当前项目用):

```bash
git clone https://github.com/EVZheng-Lab/remotion-video.git <项目>/.claude/skills/remotion-video
cd <项目>/.claude/skills/remotion-video/engine
npm install
```

两种装法都可以,下文统一把安装目录称作 `<skill 安装路径>`;`SKILL.md` 里的 `<SKILL_DIR>` 指的也是它。

引擎(`engine/`)是常驻的 Remotion + React 项目,依赖装一次,之后每期视频复用同一个引擎实例,只是换 `deck.json` 输入,不用重新初始化项目。

## 快速开始

仓库自带一份可直接跑通的示例(`examples/`:一份 40 秒左右的中文 SRT、一份完整 `deck.json`、一份独立主题文件),
装完依赖就能出图出片。**所有 `npx remotion` 命令都要先 `cd` 进 `engine/`**——`npx` 在别处找不到 remotion 可执行文件;
`--props` 也是相对当前目录解析的,所以示例写作 `../examples/...`:

```bash
cd <skill 安装路径>/engine

# 1. 抽一张静态帧(几秒钟,用来看构图/配色/时机)
npx remotion still Deck out/hello.png --frame=60 --props="../examples/deck.example.json" --gl=angle

# 2. 渲成整条 mp4(时长由 deck 的 meta.durationSec 决定)
npx remotion render Deck out/hello.mp4 --props="../examples/deck.example.json" --gl=angle

# 3. 想边改边看,开 Remotion Studio 交互预览
npm run dev
```

示例的字段逐条讲解见 [`examples/README.md`](examples/README.md)。跑通之后,正式流程就是让 Claude 读你自己的字幕、
按 `SKILL.md` 生成属于你这期的 `deck.json`。

## 依赖

- Node.js + npm(Remotion 本身的要求)
- 渲染 3D 场景(`three` 类型)需要无头 Chrome,Remotion 会自动下载,渲染时加 `--gl=angle`
- **插画生成是可选外部依赖**:场景类型 `illustration`/`storyboard`/`gallery` 需要文生图,默认假设你在**本机跑 ComfyUI**(`127.0.0.1:8188`,见 `references/scenes.md`「生成插画」一节);想换别的本地或云端方案也行,不生成插画则只用纯文字类场景也能出片

## 用法

在 Claude Code 里对着一份字幕文件说,或直接触发 slash command:

```
/remotion-video <字幕.srt路径>
```

不传路径时会从当前对话上下文判断是哪一份字幕,判断不出来会先问你。完整工作流程(画幅选择→美术风格→切分画面点→分类可自制/需真实素材→选场景填内容→出插画→写 deck.json→**先出静态 demo 图确认，再渲全片**→交付)见 `SKILL.md`。

## 目录结构

```
SKILL.md                          — 工作流程编排：从字幕到成片的完整 8 步流程 + 硬性规则
CONTRIBUTING.md                   — 本地开发/扩展场景类型的约定
examples/                         — 开箱即跑的示例：sample.srt + deck.example.json + theme.example.json
engine/                           — 常驻 Remotion 引擎(React + TypeScript),吃 deck.json 渲染成片
  src/scenes/                     — 15 种场景类型的组件实现 + registry.ts 注册表
  src/theme.ts                    — 配色/字号 token 系统(applyTheme 覆盖机制)
  src/layout.ts                   — 画幅/安全区/横竖版自适应布局
  src/demo/                       — 实验性 demo composition(贴片形态、模板缩略图墙),不参与生产管线
  public/icons/                   — 124 个 lucide 线性图标(CSS mask 染色)
  public/il/                      — 插画产物存放位置(仓库里是空的,按需自己生成)
scripts/parse-srt.mjs             — SRT/时间戳文本 → 结构化 cues 解析脚本
references/scenes.md              — 15 种场景类型的完整 props 规格 + 选型规则 + 插画生成指南
references/STYLE.md               — 视觉基线(配色/字体/安全区规范)
references/palettes/              — 色卡库(每套一个 json:isDark/bg/fg/accent1-3/card/font),挑一套直接抄进 theme.json
references/motion-lib-research.md — 设计说明：为什么引擎不用 GSAP/Lenis/Vanta,以及可借鉴的部分
references/community-templates/   — 第三方 Remotion 模板参考库(81个,非原创,见下方来源与许可)
```

## 设计要点

- **一次搭好的引擎,N 次复用**:所有视频共用同一个 `engine/`,每条视频唯一的产物是一份 `deck.json` + 拷进 `public/` 的素材,不为单条视频改引擎源码——缺场景类型就扩 `engine/src/scenes/` + `registry.ts`。
- **时间戳精确对齐,不是估算时长**:每个画面点、乃至场景内部的子元素(多条目列表/步骤/时间轴节点),都可以卡具体的字幕时间戳(`atSec`)精确出现,不会提前剧透或整屏一次性弹出。
- **真实素材红线**:新闻截图、产品界面、官方发布图这类"指向真实存在事物"的素材绝不用 AI 生成伪造,只留占位 + 登记素材清单,由使用者自己补真图。
- **色卡库优先于现查配色工具**:`references/palettes/` 攒了一批可直接抄的完整配色方案,比每次现问设计工具更快也更可控;库里没有合适的再退回你自己的设计决策工具/流程。
- **渲全片前必须先出静态 demo 帧确认**:全片渲染慢(几分钟级),`npx remotion still` 出单帧只要几秒——先看构图/时机/配色对不对,再进入耗时的全片渲染,是 `SKILL.md` 里的硬性步骤,不能跳过。

## 参与贡献

想加场景类型、改动效、补色卡,先读 [`CONTRIBUTING.md`](CONTRIBUTING.md)(本地怎么跑、扩展的硬性约定、提交前的自检)。

## 来源与许可

本项目自身代码与文档以 **MIT 协议**发布,见根目录 [`LICENSE`](LICENSE)。

### 随本项目分发的第三方内容

`references/community-templates/reactvideoeditor/` 下的 **81 个模板文件不是本项目原创**,来自
[reactvideoeditor/remotion-templates](https://github.com/reactvideoeditor/remotion-templates)。
该仓库没有 LICENSE 文件,但在其 README 中明确以 MIT 协议授予个人与商业用途使用权
(并表示希望适当署名)。来源、许可依据原文引用、署名与移除方式,见
[`references/community-templates/reactvideoeditor/NOTICE.md`](references/community-templates/reactvideoeditor/NOTICE.md)。

**这批模板不只是"放在文档目录里参考"——`engine/src/demo/GridShowcase.tsx` 直接 import 了全部 81 个文件**,
渲染成缩略图墙(`Root.tsx` 里的三个 `DemoGridPage*` composition)。除此之外,本项目的
生产管线(`Deck` composition,即 `engine/src/Deck.tsx` + `engine/src/scenes/`)、`scripts/`、
`SKILL.md`、`references/scenes.md` 等均为原创,不含第三方仓库的内容。
如果你的合规要求不接受这批文件,删掉 `references/community-templates/` 与
`GridShowcase.tsx`、以及 `Root.tsx` 里那三个 composition 即可,生产管线不受影响。

### 借鉴过手法、但未分发其代码的来源

[ali-abassi/remotion-templates](https://github.com/ali-abassi/remotion-templates) —— 本项目的
文字入场(逐字模糊揭示)与部分场景转场思路借鉴自该仓库,**代码为自行实现**。该仓库没有
LICENSE 文件且 README 中无明确许可授予声明,默认保留所有权利,因此本项目不分发其任何文件。

### 关于源码里那些"看着可以简化"的写法

`engine/src/` 的注释里记了不少踩过的坑,几处反直觉的写法都是有理由的,别顺手优化回去:
为什么大半径 `blur` 不能和 `rotate` 叠加、为什么不用 `filter: blur()` 做辉光柔化、
为什么装饰性颜色必须读 `theme` 不能写死 hex、为什么 `Title` 的高亮语法是 `{}` 而不是 `[[]]`。
改这些之前先读那段注释。

`engine/package.json` 里的 `use-sync-external-store` 看起来没被任何文件 import,
**但不能删**——它是 `zustand`(经 `@react-three/fiber` 引入)运行时要用、却没自己声明的依赖,
删了打包会直接报 `Can't resolve 'use-sync-external-store/shim/with-selector.js'`。

## 已知局限 / 待办

- 插画生成默认以 ComfyUI 为例给出命令模板,换用别的文生图方案需要自己改 `references/scenes.md` 里的调用脚本部分。
- 竖版(抖音等)画幅经过大量实测调校;横版(B站/视频号)的坐标基线定得较晚,细节可能仍需按你自己的素材位置微调 `layout.ts` 的 `overlayBox`。
- 目前只支持整屏不透明背景的成片形态;透明底叠加真人素材的"贴片"模式仍在实验阶段(`engine/src/demo/` 下的 `DemoTransparentOverlay` / `DemoOverlayBox` 是它的样例,共用 `demo/overlayStyle.ts` 这套独立的贴片样式 token),未合并进正式的 `deck.json` 生产管线。
- `engine/public/il/`(插画产物目录)不随仓库分发具体图片,只有一个说明文件;所有插画类场景需要你自己按 `references/scenes.md` 的流程生成后放进去。
- `npx tsc --noEmit` 目前会报 **1 条**错误,来自第三方模板 `references/community-templates/reactvideoeditor/ken-burns.tsx`:它用了 `<style jsx>`(Next.js 的 styled-jsx 语法),在普通 React/Remotion 环境下不是合法属性。这是上游文件自身的问题,本项目未修改第三方代码;渲染不受影响(该模板只出现在 `DemoGridPage*` 缩略图墙里),`engine/src/` 自己的代码零类型错误。
