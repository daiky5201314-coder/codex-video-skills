---
name: aipacking
description: Use when packaging a talking-head MP4 and matching SRT with a chapter timeline, semantic motion, presenter layouts, and verified MP4 delivery.
---

# aipacking

## 包装风格

- **风格 3 V2（默认）**。未指定风格，或指定「风格3」「风格 3」「JIN」，使用 JIN 语义教学动画。必读 [JIN 语义教学动画](../smart-video-editor/references/style-3-jin.md) 和 [JIN 工程规范](../../templates/jin-portrait/README.md)。工作区只上传一条待剪真人原片即可完整出片。无需另交参考或字幕。示例仅供观察风格，不能复用示例的文案、素材或时钟。
- **风格 1（指定时）**。用户说「风格1」或「风格 1」时沿用原包语义动效编导、画幅和预检。
- **风格 2（指定时）**。用户说「风格2」或「风格 2」时，按 [榜单式知识口播包装](../smart-video-editor/references/style-2.md) 与原包流程执行。
- 当次明确指令优先。参考片、只分析、只粗剪、只做字幕或仅预览按指定阶段交付。

## 风格 3 V2 执行

只有待剪原片时，先按 [smart-video-editor](../smart-video-editor/SKILL.md) 粗剪校对。已有同版无字幕竖屏粗剪和剪后字幕时直接开始包装。按本片原声编写 storyboard.json 与 highlights.json，使用独立的 [JIN 模板](../../templates/jin-portrait/README.md)。在新作业内预检，抽查真人和连续图解的实渲画面，核对字幕、关键词、结论停留和单层章节轴。保留粗剪原声，完成导出和全片解码质检。此模板自带预检，不要向其中安装旧模板。

## 风格 1、2 与原包

Use this skill with the user's 16:9 talking-head MP4, matching SRT, and a compatible Motion Studio / Remotion job workspace.

Open the original SKILL.md in the single package directory under `original/` and follow it as the execution workflow. Treat the directory containing that file as the skill root when resolving its references, scripts and assets. Use the original compatibility check and installer there, then integrate the original global timeline into the job composition as directed.

The existing job workspace supplies the Remotion dependencies and render entry. Keep the skill files separate from the job and follow the original workflow for planning, previews and export.

For knowledge-focused talking-head footage, apply the collection's [semantic direction guide](../semantic-motion-graphics/references/semantic-motion-direction.md). Hold the presenter window steady across the teaching chapters and reveal the diagram on the corresponding spoken points. The collection's `templates/knowledge-portrait` directory provides a standalone vertical Remotion starting point.
