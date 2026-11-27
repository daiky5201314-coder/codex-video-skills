---
name: semantic-motion-graphics
description: 语义动画设计师。根据真人口播视频、逐词稿或 SRT 理解全文，选出值得可视化的内容，设计与口播对齐的 MG、数据图、时间轴、流程图、知识结构、地图和关键词动画，并用本地代码合成。用于独立调用或 smart-video-editor 的动画阶段。
---

# 语义动画设计师

1. 先用 smart-video-editor 的本地 Whisper 转录，已有字幕则复用。校对数字、专名、单位、否定和条件。确定剪辑后时间轴，优先从已校对的逐词时间定位动画入场，字幕与画面共用一份时间基准。
2. 通读全文并提炼核心观点。只选图比分句文字更清楚的段落，针对每个候选写下原文、证据、观众应看到的关系、入出时间和呈现方式。普通串场保留真人。重大观点用全屏，需同时观察讲解者时用分屏，简短强调用叠加或留白局部。先抽查真实肤色、脸部、安全区与字幕位置，再锁定布局。
3. 语义选型：数值比较用 bars，趋势用 line，互斥同口径占比用 donut，演变用 timeline，操作或因果用 flow，同维度对照用 compare，层级用 structure，单一数字用 count，词语或定义用 keyword/card，空间关系用 map，抽象或空间概念用 geometry 或按需创作。地图采用有授权的本地 GeoJSON 或明确写作示意的自制路径。图表必须有原始数据出处、单位和口径；无可靠数值就用定性对照。没有证据的政策、院校信息和事实不出现在画面。
4. 优先深底、米白、橙色单强调，短入场后留出阅读时间。橙色可在 plan.accent 自定；只在用户提供官方 LOGO 文件时设置 logo，避免遮挡真人及内容。默认克制，无模板水印或通用炫技。
5. 生成 plan.json 后调用 `scripts/render.py PLAN OUTPUT [--video INPUT] [--logo LOGO]`。独立动画可省略视频，混合模式用已锁定的粗剪视频。有 Remotion 免费使用资格时，使用 `当前虚拟环境中的 python` 运行 Remotion 后端，测试用 `--test`。资格未确认或浏览器不可用时，用 `当前虚拟环境中的 python` 运行同一命令并加 `--backend free`。免费后端用 Pillow 画卡片、FFmpeg 按分镜时间淡入并合成原声及字幕，复杂逐元素动效用本地 SVG/Canvas 另作。
6. 质检成片完整解码、时长帧率尺寸、音轨、取逐场入场及结束关键帧，检查字幕与动画同步及局部版式。交付 MP4、逐词稿/SRT、分镜 JSON 和素材证据清单。版本目录必须是新目录。

计划字段和示例见 [计划格式](references/plan.md)。参考全局 `chart-animation`、`diagram-animation`、`kinetic-typography`、`talking-head-b-roll`、`map-animation`、`threejs-animation`，仅使用本地分支。EV 的 `remotion-video` 可独立输出整条画面轨，统一项目中根据需要采用组件思路，避免先输出重复画面轨。JC 的 `remotion-assembly` 等采用 CC BY-NC 4.0，仅明确非商业任务使用，商业或性质未定时采用本 Skill 原创模板与 MIT 参考。禁止调用收费生成服务、远程 iArt、ElevenLabs 或上传源素材。
