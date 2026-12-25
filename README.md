# Codex 视频剪辑技能包

用 Codex 整理真人口播、制作知识图解、剪工作或旅行 Vlog、做音乐卡点，并检查成片。仓库提供可安装技能、原声优先的本地流程，以及知识讲解的 Remotion 工程模板。

## 下载和安装

在 GitHub 仓库页面点击 **Code → Download ZIP**，或克隆：

```bash
git clone https://github.com/daiky5201314-coder/codex-video-skills.git
```

在自己的 Codex 工作项目下建立 `.agents/skills`，把需要的整个技能目录从本仓库的 `skills` 复制进去。也可让 Codex 直接读取克隆目录中的相应 `SKILL.md`。Python 工具建议使用 Python 3.11+ 的虚拟环境。安装 FFmpeg 并确保 `ffmpeg` 和 `ffprobe` 可从命令行运行，再执行：

```bash
python -m pip install -r requirements.txt
```

第一次运行口播转录会下载 Whisper 模型；视频在本机转录。中文图解使用本机中文字体。如果系统没有常见字体，设置 `VIDEO_SKILLS_FONT` 指向已安装的字体文件。使用独立 Remotion 模板需要 Node.js、可用的浏览器及符合使用目的的 Remotion 许可。

## 默认口播剪辑

直接把本仓库作为 Codex 工作区，上传一条待剪的真人口播原片即可。Codex 默认用 **风格 3 V2（JIN）** 做本地粗剪和字幕校对，按原声设计语义动画，预检并导出 1080×1920 成片。可指定风格 1（原包）或风格 2（榜单），也可只做粗剪、字幕或预览。

使用其他工作区时，保留仓库的 `skills` 与 `templates` 相对位置，在该项目的 AGENTS.md 中指向两个技能入口和模板。只复制技能目录时还需提供模板所在位置。详见[画面与节奏](skills/smart-video-editor/references/style-3-jin.md)和[JIN 工程安装及导出](templates/jin-portrait/README.md)。

## 手动调用示例

| 想做什么 | 可直接发给 Codex |
| --- | --- |
| 真人口播粗剪 | 请用 `$smart-video-editor` 剪附件里的口播，交付未烧字幕的 MP4 和剪后时间轴 SRT。 |
| 知识讲解成片 | 先用 `$smart-video-editor` 粗剪，再用 `$aipacking` 按默认风格 3 包装。正文人物窗固定，图解按台词逐项展开。 |
| 工作日常 Vlog | 请用 `$work-vlog-editor` 剪这批素材，保留现场声和叙事主线。 |
| 旅行或车辆卡点 | 用 `$travel-vlog-autoedit` 剪旅拍，或用 `$vehicle-beat-autoedit` 按提供的音乐剪车辆短片。 |
| 音乐混剪 | 请用 `$viral-video-edits` 剪成卡点短片。可按需调用 `$song-edit-analysis`、`$beat-synced-montage-builder`。 |
| 剪辑质检 | 请用 `$edit-delivery-qa` 检查附件成片，重点看字幕、黑帧和音轨。 |

知识讲解的固定人物窗、图解展开和验收规则见[语义动效编导](skills/semantic-motion-graphics/references/semantic-motion-direction.md)。原有模板输入见[知识口播工程](templates/knowledge-portrait/README.md)。

## 技能目录和来源

仓库收录 60 个技能目录。包含本地口播、语义动效、旅行与工作 Vlog、车辆和音乐卡点、交付质检，以及 aipacking、乔木剪辑、HyperFrames、Remotion 和乘风的相关技能文件。各上游目录保留随附的许可证和作者说明。发布者原创部分见 [LICENSE](LICENSE)。

乘风的 Studio、插件连接和 ASR Runtime 通过乘风原渠道配置。HyperFrames 与 Remotion 工程按各技能要求安装对应运行时。aipacking 原包随技能目录提供，独立知识讲解模板的安装和渲染说明见上方链接。仓库中的配套音频库用于制作时按库内说明选择。
