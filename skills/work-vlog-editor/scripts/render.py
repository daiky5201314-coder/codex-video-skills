"""Render a local, versioned Vlog from an editor-authored shot list."""
import argparse
import json
import math
import shutil
import subprocess
from pathlib import Path


def ffmpeg(*args, cwd):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-n", *args],
        cwd=cwd, check=True,
    )


def probe(path):
    return json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)]
    ))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    plan_path = args.plan.resolve(strict=True)
    plan = json.loads(plan_path.read_text(encoding="utf-8-sig"))
    output = args.output.resolve()
    width, height = {"landscape": (1920, 1080), "portrait": (1080, 1920)}[
        plan.get("orientation", "landscape")
    ]
    shots = []
    for shot in plan["shots"]:
        source = (plan_path.parent / shot["file"]).resolve(strict=True)
        metadata = probe(source)
        start, end = float(shot["start"]), float(shot["end"])
        gain = float(shot.get("gain_db", 0))
        if not (0 <= start < end <= float(metadata["format"]["duration"]) + 0.02):
            raise ValueError(f"Invalid shot interval for {source}: {start}–{end}")
        if not math.isfinite(gain) or not -60 <= gain <= 12:
            raise ValueError(f"Invalid gain for {source}")
        if not any(stream["codec_type"] == "video" for stream in metadata["streams"]):
            raise ValueError(f"Video stream missing in {source}")
        has_audio = any(stream["codec_type"] == "audio" for stream in metadata["streams"])
        shots.append((source, start, end - start, gain, has_audio))
    if not shots:
        raise ValueError("The plan has no shots")
    music = (plan_path.parent / plan["music"]).resolve(strict=True) if plan.get("music") else None
    captions = (plan_path.parent / plan["ass"]).resolve(strict=True) if plan.get("ass") else None
    output.mkdir(parents=True, exist_ok=False)
    work = output / "segments"
    work.mkdir()
    shutil.copyfile(plan_path, output / "edit-plan.json")
    for index, (source, start, duration, gain, has_audio) in enumerate(shots):
        video = (
            f"scale={width}:{height}:force_original_aspect_ratio=decrease:force_divisible_by=2,"
            f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,"
            "eq=contrast=1.025:saturation=1.045,format=yuv420p"
        )
        fade = min(0.035, duration / 3)
        audio = (
            f"aresample=48000,aformat=channel_layouts=stereo,volume={gain}dB,apad,"
            f"afade=d={fade},afade=t=out:st={duration-fade}:d={fade}"
        )
        inputs = ["-ss", str(start), "-i", str(source)]
        if not has_audio:
            inputs += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        ffmpeg(
            *inputs, "-t", str(duration), "-map", "0:v:0", "-map",
            "0:a:0" if has_audio else "1:a:0", "-vf", video, "-af", audio,
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
            "-c:a", "aac", "-b:a", "192k", f"shot-{index:04}.mp4", cwd=work,
        )
    (work / "concat.txt").write_text(
        "".join(f"file 'shot-{index:04}.mp4'\n" for index in range(len(shots))),
        encoding="ascii",
    )
    ffmpeg("-f", "concat", "-safe", "1", "-i", "concat.txt", "-c", "copy",
           "assembly.mp4", cwd=work)
    duration = float(probe(work / "assembly.mp4")["format"]["duration"])
    final = ["-i", "segments/assembly.mp4"]
    if music:
        fade_out = min(1.0, duration / 2)
        final += [
            "-stream_loop", "-1", "-i", str(music), "-filter_complex",
            f"[0:a]asplit[original][key];[1:a]volume=-22dB,"
            f"afade=d=0.5,afade=t=out:st={duration-fade_out}:d={fade_out}[music];"
            "[music][key]sidechaincompress=threshold=0.02:ratio=5:attack=20:release=300[ducked];"
            "[original][ducked]amix=inputs=2:duration=first:normalize=0,"
            "loudnorm=I=-16:TP=-1.5:LRA=11[mix]", "-map", "[mix]",
        ]
    else:
        final += ["-map", "0:a:0", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11"]
    if captions:
        shutil.copyfile(captions, output / "titles.ass")
        final += ["-vf", "ass=titles.ass", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19"]
    else:
        final += ["-c:v", "copy"]
    ffmpeg(*final, "-map", "0:v:0", "-c:a", "aac", "-ar", "48000", "-b:a", "192k",
           "-movflags", "+faststart", "final.mp4", cwd=output)


if __name__ == "__main__":
    main()
