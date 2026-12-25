# JIN 语义教学动画 · 风格 3 V2

本目录是独立竖屏工程。Codex 按[剪辑和排版规范](../../skills/smart-video-editor/references/style-3-jin.md)从原声规划动画。手动运行下列命令时，需要先准备同版的粗剪、字幕、分镜和高亮。横屏素材先按人物位置设计竖屏构图，明确要求其他画幅时须另做排版。不要把新素材放入模板源码目录。

## 准备

需要 Node.js 22.12 或更高版本、npm、支持 libx264 的 FFmpeg、ffprobe 和系统中文字体（优先微软雅黑或 Noto Sans CJK SC）。在仓库根目录新建作业，例如在 PowerShell 中执行

```powershell
$job = Join-Path (Get-Location) ('output/JIN-' + (Get-Date -Format yyyyMMdd-HHmmss))
New-Item -ItemType Directory -Path $job -ErrorAction Stop
Copy-Item -Recurse -LiteralPath templates/jin-portrait -Destination "$job/project"
Set-Location "$job/project"
npm ci
npm test
```

也可以直接将模板目录复制到新作业的 project 子目录，再于其中运行相同的 npm 命令。准备一条 1080×1920、单音轨、未烧字幕的粗剪 MP4 和对应的 UTF-8 SRT。按下方规范制作两个 JSON 文件。每条原片使用独立作业。

## V2 分镜与动画

Codex 负责阅读剪后校对稿、组织分镜和实现定制动画。用户只需上传原片。每次选择关系和对象，不从样片推定章节数量或套用固定时长。优先选 lesson；老的 split、track、flow、ratio 等只用于兼容和确实适合文字表格的部分。不要把所有内容都排成逐行卡片。

1. 生成 storyboard.json，顶层含 meta、chapters、scenes。meta 含 fps（默认 30）与 cropY（默认 320，在 1080×1920 的粗剪上截取 1080×1048 人像再缩放，检查转头时面部）。prepare-jin.mjs 自动写入 style=3、jinVersion=2、video 和探测的时长。chapters 为升序的 {at,label}，从 0 开始，1–8 个短标签。scenes 从 0 到实际粗剪片尾无间隙覆盖，全片时间含 at、start、end 都是剪后绝对秒数。
2. 每场写 id、type、tag（口径）、title（当前问题）、start、end、items。live 是全屏真人，items 用 {at,title} 更新顶部短句。若口播有概览，附 overview 对象 {at,end,title}，逐项显示本片章节。切章时顶部导航常驻。默认保留录音中的告别，不补口号。outro 仅在素材允许时选用。
3. lesson 需要 relation（本段要解释的关系）、takeaway（结论）、tip（左下提示名）、note（初始短句，用 | 分行）、graphic 对象和 items 数组。每个 item 至少有 at 和 title，duration 为运动秒数，缺省 0.65。可加 notes 数组 [{at,words}] 更新左下判断，result 对象 {at,text} 在主图底部总结。source 仅用于真实可追溯的来源。不要让标题、图内说明、结论、字幕四处重复同一句。highlights.json 为与 SRT 等长的字符串数组，逐条挑选字幕行内的连续原文或空串。优先选数字连单位、否定词、条件和重要动作。
4. 以真实台词决定对象和动作。支撑台词的视觉状态可提前建立，结果随相应词出现。保持同图演示，结果建议留 1.5–3 秒。下表各行为 graphic.kind，其他参数写在 graphic 内。时间参数遵循同一剪后时钟。

| kind | 语义与数据 |
| --- | --- |
| count | 增量格阵。两项依次为基数和增量，各含正整数 value，可带 prefix（如“最多”）。columns 默认为 10，范围 3–16。上下分别至多 6 排、2 排。unit 为计数单位，限制写在 result 和 notes。 |
| limit | 同基准减量。baseline、base、baseAt、unit，两项 value 为正降幅，resultAt 指明各自计算结果出现时刻。建议先讲降幅再代入例子。riseAt 仅在口播确实说明实际值可能更高时添加。 |
| calendar | 同月时距。两项 date 为 YYYY-MM-DD，title 为事件，spanAt 展示间隔。自动计算月长、周一对齐和相隔天数。可加 label。此布局下方已显示跨度，请用 notes 补充。跨月或跨年用定制时间轴。 |
| path | 两阶段与条件。三项分别是第一阶段、考核、第二阶段。前后项 value 为 1–6 的阶段长度，detail 为说明，unit 为时间单位。中项 title 用短词，detail 写条件名。passAt 在考核后、第二阶段前，passLabel 可选。 |
| parts | 总量组成。label、total（含单位的字符串）、before、valueAt。2–4 个 item 各有 icon、title。只说明用途，不推算份额。 |
| ring | 两项有依据的百分比。label 为总体，正数 value 之和必须等于 100。 |
| matrix | 同维度对照。headings 为 2–3 列，items 含 2–4 行。每行 title 是最左列，cells 为余下列的 {at,text} 数组，支持用竖线分两行。 |
| network | 3–4 个条件或方向汇入 label，适合决策、条件、分支。 |
| route | 2–4 个图标节点与连接箭头，label 为主题，item 可给 icon 和 detail。确有反馈时再加 loopAt、loopLabel。 |
| recap | 用 3–6 项 icon 和 title 收束已讲内容。 |
| custom | 为设备、运行原理、动态案例等在新作业 src/jin/CustomLesson.tsx 中实现 SVG，接收 s 和 t，并在 motionBeats 逐项声明 {time,duration,action}。不可交付占位。 |

图标从 school、book、bed、bowl、doc、cross、cap、check、test、math、science、lock、cal、run 中选。src/jin/drawing.tsx 提供画图方法。局部坐标宽 828、高 610，主合成负责起点 (98,448)、全局导航、结论、人物窗和字幕。有 result 时留出局部 Y 531–597。如需额外动作，在作业内实现，动态时间区间要登记，不能只写起始帧。Remotion 与本地 FFmpeg 共用 Frame.tsx。脚本在每个动作内按帧计算，只有图形静止时才复用图层。

### 数据示例（只演示结构，时间与语句均须重写）

```json
{
  "id":"example","start":0,"end":9,"type":"lesson",
  "tag":"示意计算","title":"两个部分怎样组成总数？",
  "relation":"两项合计为整体","takeaway":"说明两个部分的相对大小",
  "tip":"读图方法","note":"看清各自对应的颜色。",
  "graphic":{"kind":"ring","label":"合计"},
  "items":[{"at":1,"title":"第一项","value":60},{"at":4,"title":"第二项","value":40}],
  "result":{"at":6,"text":"两项合计 100%"}
}
```

### 验收

检查 qa/jin-style.json。数字需有原稿依据，核对条件和否定。按语义解释间隔超过 5 秒的停留，普通文字页占图解时长超过 30% 时逐段复审。静音看中部主物体能否说明关系，再带声查关键词、脸部、转场及结果停留。proof 仅生成透明图层样张，实渲后检查成片。自动检测不替代视觉验收。问答和资料充分时无需强制增加特效。

## 交接与导出

在 project 的上一级目录内准备 rough.mp4、final.srt、storyboard.json、highlights.json。以下命令在新作业 project 内执行。预览和成片分别指定未用过的英文文件名，无扩展名。预览后修改作业中的 plan/plan.json 或 plan/cues.json，再预检并重建 layers。prepare 只在空作业首次运行。临时图层按内容哈希区分，勿覆盖旧成片。原风格使用原有导出入口。

```powershell
node scripts/prepare-jin.mjs ../rough.mp4 ../final.srt ../storyboard.json ../highlights.json
node scripts/skill-render-preflight.mjs
node scripts/jin-render.cjs proof proof01
node scripts/jin-render.cjs layers
node scripts/jin-render.cjs preview preview01 40
node scripts/jin-render.cjs final final01
```

all 等于 layers 加 final。结果位于 out。preview 后依次是输出名、秒数、可选的起点秒数。prepare 生成 plan/analysis.md 和 plan/design.md，核对并补全。如已有同版本 Remotion CLI，可在 prepare 后用 `npx --no-install remotion studio index.tsx` 检查 JinPortrait。默认 FFmpeg 渲染无需浏览器。风格 3 预检检查分镜覆盖、动作、章节、字幕、比例、阅读停留等，以 qa/jin-style.json 为准。查看预警并处理。原包中按 Tech、参考库、工作台来源与模板次数校验的规则适用于使用那些模板的旧路线，本风格允许相同版式跨章复用。对成片完整解码，检查黑帧、响度、时长、音轨、剪点与原片哈希，抽看每章及边界，回听关键段落。交付成片、无字幕粗剪、字幕、校对稿、修字表、工程及记录。

## 自动回归和成片检查

在工程目录运行 `node scripts/test-jin-v2.cjs` 可验证内建关系图、非法输入与字幕采样。full 导出使用 `all` 或 `final`，完成后自动运行 verify-jin.cjs，保存 qa 下的解码日志与 verified.json，检查尺寸、总帧数、时长、粗剪声轨一致性、黑帧和响度并记录成片哈希。需要单独复核时用 `node scripts/verify-jin.cjs out/final01.mp4`。preview 只用于试看片段。
