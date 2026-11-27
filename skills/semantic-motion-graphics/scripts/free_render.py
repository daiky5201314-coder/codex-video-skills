"""Local Pillow + FFmpeg alternative with a restrained fade per scene."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def panel(scene, output, accent):
    bg, fg, muted = "#101116", "#f8f6f1", "#b7b4ae"
    image = Image.new("RGBA", (900, 660))
    paint = ImageDraw.Draw(image)
    font_path = Path("C:/Windows/Fonts/msyh.ttc")

    def label(x, y, text, size=28, color=fg, anchor="lt"):
        font = ImageFont.truetype(str(font_path), size)
        paint.text((x, y), str(text), font=font, fill=color, anchor=anchor)

    def box(x, y, w, h, item):
        paint.rounded_rectangle((x, y, x+w, y+h), radius=15, fill="#24252c")
        label(x+w/2, y+29, item["label"], 26, anchor="mt")
        if item.get("detail"):
            label(x+w/2, y+64, item["detail"], 20, muted, anchor="mt")

    paint.rounded_rectangle((0, 0, 899, 659), radius=28, fill=bg, outline="#393941", width=2)
    paint.rectangle((57, 56, 105, 60), fill=accent)
    label(58, 93, scene["title"], 52)
    label(59, 164, scene.get("unit", ""), 26, muted)
    label(59, 599, scene.get("source", ""), 21, muted)
    items = scene["items"]
    kind = scene["kind"]
    if kind in {"bars", "line"}:
        values = [item["value"] for item in items]
        low, high = min(0, *values), max(1, *values)
        gap = 680 / len(items)
        to_y = lambda v: 524 - (v-low)/(high-low)*220
        paint.line((105, to_y(0), 798, to_y(0)), fill="#595b65", width=3)
        points = [(105+gap*(i+.5), to_y(value)) for i, value in enumerate(values)]
        if kind == "line":
            paint.line(points, fill=accent, width=7)
        for i, (x, y) in enumerate(points):
            if kind == "bars":
                paint.rounded_rectangle((x-gap*.25, min(y,to_y(0)), x+gap*.25, max(y,to_y(0))),
                                        radius=7, fill=accent)
            else:
                paint.ellipse((x-7,y-7,x+7,y+7), fill=accent)
            label(x, y-34, values[i], 26, fg, "mt")
            label(x, 548, items[i]["label"], 25, muted, "mt")
    elif kind == "donut":
        total = sum(item["value"] for item in items)
        angle = -90
        for i, item in enumerate(items):
            share = item["value"] / total
            paint.arc((113, 291, 389, 567), angle, angle+share*360,
                      fill=[accent,"#ad7451","#777985","#52545f"][i], width=43)
            angle += share*360
            label(460, 320+i*48, f'{item["label"]}  {share:.0%}', 28)
    elif kind in {"timeline", "flow", "compare", "structure"}:
        root = items[0] if kind == "structure" else None
        nodes = items[1:] if root else items
        step = 730 / len(nodes)
        paint.line((101, 365, 798, 365), fill=accent, width=5)
        if root:
            box(316, 236, 270, 104, root)
            paint.line((450, 340, 450, 365), fill=accent, width=5)
        for i, item in enumerate(nodes):
            x = 84 + i*step
            paint.ellipse((x+step/2-11, 354, x+step/2+11, 376), fill=accent)
            box(x+4, 398, step-8, 120, item)
    elif kind == "map":
        points = [tuple(point) for point in scene.get("points", [])]
        if len(points) > 1:
            paint.line(points, fill=accent, width=6)
        for (x, y), item in zip(points, items):
            paint.ellipse((x-7,y-7,x+7,y+7), fill=accent)
            label(x+12, y-18, item["label"])
    elif kind == "geometry":
        paint.polygon([(450, 276), (600, 378), (450, 490), (300, 378)],
                      outline=accent, width=6)
        paint.line((300,378,450,550,600,378), fill=accent, width=6)
        label(450, 558, items[0]["label"], 27, fg, "mt")
    else:
        focus = items[0]["value"] if kind == "count" else items[0]["label"]
        label(450, 363, focus, 88, accent, "mt")
        label(450, 484, items[0].get("detail", ""), 29, fg, "mt")
    image.save(output)


def stamp(seconds):
    cs = round(seconds * 100)
    return f"{cs//360000}:{cs//6000%60:02d}:{cs//100%60:02d}.{cs%100:02d}"


def render_free(plan, output, video, logo, run):
    width, height = plan["width"], plan["height"]
    portrait = height > width
    duration = plan["duration"]
    fmt = f"{width}x{height}"
    inputs = ["-i", video] if video else ["-f", "lavfi", "-i", f"color=0x101116:s={fmt}:r=30"]
    filters = [
        f"[0:v]fps=30,scale={width}:{height}:force_original_aspect_ratio=decrease:force_divisible_by=2,"
        f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:0x101116,setsar=1[v0]"
    ]
    previous = "v0"
    scenes = plan.get("scenes", [])
    for index, scene in enumerate(scenes, 1):
        source = output / f"graphic-{index:03}.png"
        panel(scene, source, plan.get("accent", "#ff861f"))
        inputs += ["-loop", "1", "-framerate", "30", "-i", source]
        start, end = scene["start"], scene["end"]
        enable = f"between(t,{start},{end - .017})"
        layout = scene["mode"] if video else "full"
        if layout in {"full", "split"}:
            base = f"base{index}"
            filters.append(f"[{previous}]drawbox=x=0:y=0:w=iw:h=ih:color=0x101116:t=fill:enable='{enable}'[{base}]")
            previous = base
            if layout == "split":
                sw, sh = (width, round(height*.38)) if portrait else (round(width*.48), height)
                filters.append(f"[0:v]fps=30,scale={sw}:{sh}:force_original_aspect_ratio=decrease[small{index}]")
                filters.append(f"[{previous}][small{index}]overlay=x=0:y=0:enable='{enable}'[split{index}]")
                previous = f"split{index}"
        panel_width = int(width * (.86 if layout == "full" and portrait else
                                  .67 if layout == "full" else .87 if portrait else .45)) // 2 * 2
        panel_height = round(panel_width * 660 / 900)
        x = (width-panel_width)//2 if portrait or layout == "full" else width-panel_width-int(width*.045)
        y = (height-panel_height)//2 if layout == "full" else (
            round(height*.39) if portrait and layout == "split" else round(height*.10))
        filters.append(f"[{index}:v]scale={panel_width}:{panel_height},format=rgba,"
                       f"fade=t=in:st={start}:d=0.40:alpha=1[g{index}]")
        filters.append(f"[{previous}][g{index}]overlay=x={x}:y={y}:enable='{enable}'[v{index}]")
        previous = f"v{index}"
    if logo:
        source = len(scenes) + 1
        inputs += ["-i", logo]
        filters.append(f"[{source}:v]scale={round(width*.10)}:-1[logo]")
        filters.append(f"[{previous}][logo]overlay=x={round(width*.04)}:y={round(height*.04)}[branded]")
        previous = "branded"
    cues = list(plan.get("captions", []))
    if cues or plan.get("demo"):
        ass = output / "captions.ass"
        header = (
            f"[Script Info]\nScriptType: v4.00+\nPlayResX: {width}\nPlayResY: {height}\n"
            "[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
            f"Style: Default,Microsoft YaHei,42,&H00FFFFFF,&H00FFFFFF,&H00222222,&H80000000,0,0,0,0,100,100,0,0,1,3,0,2,75,75,{round(height*.075)},1\n"
            "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
        )
        events = []
        for cue in cues:
            value = cue["text"].replace("\\", "").replace("{", "").replace("}", "").replace("\n", r"\N")
            events.append(f'Dialogue: 0,{stamp(cue["start"])},{stamp(cue["end"])},Default,,0,0,0,,{value}\n')
        if plan.get("demo"):
            events.append(f"Dialogue: 0,0:00:00.00,{stamp(duration)},Default,,0,80,46,,{{\\an9\\fs24}}合成测试 · 示例信息\n")
        ass.write_text(header + "".join(events), encoding="utf-8")
        filters.append(f"[{previous}]ass=captions.ass[captions]")
        previous = "captions"
    args = ["ffmpeg", "-nostdin", "-n", "-v", "error", *inputs, "-filter_complex",
            ";".join(filters), "-map", f"[{previous}]"]
    if video:
        args += ["-map", "0:a:0?", "-c:a", "aac", "-b:a", "192k"]
    args += ["-t", duration, "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart", output / "final.mp4"]
    run(*args, cwd=output)
