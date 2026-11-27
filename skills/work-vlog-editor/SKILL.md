---
name: work-vlog-editor
description: 工作日常 Vlog 剪辑师。用户提供办公、创业日常、工作记录或公司活动素材，要求筛选镜头、组织叙事、混音、调色及导出约 2～3 分钟 Vlog 时使用。使用免费本地工具。单条真人口播精剪用 smart-video-editor。
---

# 工作日常 Vlog 剪辑师

收到素材就制作。默认 120–180 秒，素材不足时交付更短的完整故事。根据多数素材构图和平台选横屏 1920×1080 或竖屏 1080×1920，30 fps。默认高级、自然、真实，保留有信息量的现场声音和反应。

1. 在新建版本目录工作。建立素材清单，记录路径、时长、时间线、方向、音轨、曝光及拍摄事件。原文件只读，输出不得覆盖。读取全局 `travel-vlog-autoedit/SKILL.md` 的素材筛选、分段叙事和交付方法。用 `beat-synced-montage-builder/scripts/scan_video_sources.py` 探测源库，必要时用 `viral-video-edits/scripts/scan_shot_quality.py` 生成镜头评分。该扫描器会将 shot_map.json 写到 --root，请将 --root 指向新建的分析目录，使用 --also 指向原始素材目录；抽看联系表并听同期声，结合画面内容去除重复、误拍和模糊段。自动评分只辅助判断，保留独一的关键事件。文件哈希识别完全重复，近重复通过联系表比较。
2. 读取 `editing-videos/recipes/vlog.md` 和其 `references/` 下节奏、音频、调色方法。用最有信息的实拍片段开场，交代当天目标，用行动、转折或过程推进，在结果或复盘处结束。用一个剪辑清单记录每个入选镜头的源时间码、用途、音频和删除理由。自然硬切、动作匹配和声桥优先；音乐重拍只强调有动作的少数节点。
3. 本地有授权 BGM 时使用 `song-edit-analysis/scripts/analyze_song_for_editing.py` 提取节拍。没有可靠节拍时按动作及乐句剪辑。如无指定配乐，可用 `editing-videos/library` 内适合语气并在 LICENSES.md 有条目的 CC0 音乐，也可只保留现场声。配乐遇人声要下压，保持对白可辨；需要字幕才用本机 faster-whisper，校对姓名、时间和地点。日期地点必须来自素材或用户。混合光源先匹配白平衡、亮度和肤色，再统一低强度调色；HDR 先做经过验证的 SDR 转换。避免密集字幕、花哨转场及上游音乐 MV 特效。
4. 基础本地渲染用 `scripts/render.py PLAN NEW_OUTPUT`。PLAN 为 UTF-8 JSON，字段 `orientation` 取 landscape/portrait，`shots` 按成片顺序列出 `{"file":"path.mp4","start":0.5,"end":7.5,"gain_db":0}`，可选 `music` 和 `ass`。相对路径以 PLAN 所在目录为基准，允许绝对路径。ASS 时间以成片为准，支持极简标题、时地和必要对白。默认等比留边、轻微统一对比和饱和度、各段原声防爆音淡化、BGM 自动闪避、响度归一。需要逐镜色彩匹配、J/L cut、叠化、裁切重构或复杂混音时按剪辑清单用 FFmpeg 扩展，先做局部预览。
5. 用 `travel-vlog-autoedit/scripts/verify_video.py` 跑全片解码、黑场和静音检测，或结合 `edit-delivery-qa/scripts/qa_video_edit.py` 和联系表验收。核对尺寸、时长、字幕可读性、剪点、声画同步和授权。交付 MP4、剪辑清单、字幕或标题文件、检查报告及素材许可记录。

Windows 本地 Python 使用 `当前虚拟环境中的 python`，FFmpeg 和 FFprobe 使用 PATH。上述上游路径相对于全局 `技能安装目录`。口播专用 ASR 复用 `当前虚拟环境中的 python`。只使用免费本地工具及授权本地素材，禁止付费 API、收费素材、在线生成和付费渲染。

