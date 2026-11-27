# 竖屏知识讲解模板

需要 Node.js、浏览器、FFmpeg 和已有粗剪 MP4。复制本目录到新作业目录，灵活修改标题和图解。输出是 1080×1920 竖屏，顶部章节轴全程保留。

1. 在作业目录执行 `npm install`。建立 `public` 和 `plan` 目录，把未烧字幕的粗剪保存为 `public/presenter.mp4`。
2. 将 `plan.example.json` 和 `cues.example.json` 分别复制为 `plan/plan.json` 和 `plan/cues.json`，再用当前口播替换其中的时间、台词和图解文案。所有时间均为剪后时间轴的秒数，`meta.frames` 为粗剪帧数。标题类型 `Scope` 用于开场，`Focus` 标记回到真人总结的位置；第二场起使用稳定讲解构图。图解 `Fork` 接收按时间排列的分支，`Route` 接收家庭目标、就业、读研、研发说明和考公考编五个元素。字幕换行可用 JSON 的 `\n`。
3. 执行 `npx remotion studio knowledge.tsx` 检查图解与字幕。画面轨用 `npx remotion render knowledge.tsx KnowledgePortrait pictures.mp4 --muted --codec=h264` 渲染。
4. 用 `ffmpeg -i pictures.mp4 -i public/presenter.mp4 -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart final.mp4` 合入粗剪原声。交付前检查全片解码、时长、画面裁切、字幕同步和顶部章节轴。

分镜取舍与质检方法见 [语义动效编导](../../skills/semantic-motion-graphics/references/semantic-motion-direction.md)。
