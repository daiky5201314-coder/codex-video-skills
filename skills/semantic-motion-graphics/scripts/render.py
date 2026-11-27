"""Validate a semantic storyboard and render with existing local tools."""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
from pathlib import Path


ENGINE = Path(os.getenv("VIDEO_SKILLS_MOTION_ENGINE",
                        str(Path(__file__).resolve().parents[3] / "templates/semantic-motion")))


def run(*args, env=None, cwd=ENGINE):
    subprocess.run([str(arg) for arg in args], check=True, cwd=cwd, env=env)


def validate(plan):
    if (plan["width"], plan["height"]) not in {(1920, 1080), (1080, 1920)}:
        raise ValueError("Use a supported HD canvas")
    if not math.isfinite(plan["duration"]) or plan["duration"] <= 0:
        raise ValueError("Invalid duration")
    for field in ("scenes", "captions"):
        previous_end = 0
        for row in plan.get(field, []):
            if not previous_end <= row["start"] < row["end"] <= plan["duration"]:
                raise ValueError(f"Overlapping or invalid {field} interval: {row}")
            if field == "scenes" and round(row["end"] * 30) <= round(row["start"] * 30):
                raise ValueError("Scene is shorter than a frame")
            previous_end = row["end"]
    for scene in plan["scenes"]:
        kind = scene["kind"]
        items = scene["items"]
        if kind not in {"bars","line","donut","count","timeline","flow","compare",
                        "structure","map","geometry","keyword","card"}:
            raise ValueError(f"Unknown scene kind: {kind}")
        if scene["mode"] not in {"full", "overlay", "split", "local"} or not items:
            raise ValueError("Scene is missing a valid mode or items")
        limits = {"bars": (1, 6), "line": (2, 6), "donut": (2, 4), "count": (1, 1),
                  "timeline": (2, 4), "flow": (2, 4), "compare": (2, 2), "structure": (2, 4)}
        low, high = limits.get(kind, (1, 12))
        if not low <= len(items) <= high:
            raise ValueError(f"Invalid item count for {kind}")
        if any("at" in item and not scene["start"] <= item["at"] < scene["end"] for item in items):
            raise ValueError("Item reveal time is outside its scene")
        if kind in {"bars", "line", "donut", "count"}:
            values = [item["value"] for item in items]
            if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in values):
                raise ValueError("Invalid chart values")
            if not scene.get("unit") or not scene.get("source"):
                raise ValueError("Chart needs units and a source")
            if kind == "donut" and (min(values) < 0 or sum(values) <= 0):
                raise ValueError("Donut needs nonnegative values and a positive total")
    if "accent" in plan and not re.fullmatch(r"#[0-9a-fA-F]{6}", plan["accent"]):
        raise ValueError("Accent must be a six-digit hex color")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--video", type=Path)
    parser.add_argument("--logo", type=Path)
    parser.add_argument("--backend", choices=["remotion", "free"], default="free")
    parser.add_argument("--test", action="store_true", help="Non-production test render")
    args = parser.parse_args()
    plan = json.loads(args.plan.read_text(encoding="utf-8-sig"))
    validate(plan)
    output = args.output.resolve()
    video = args.video.resolve(strict=True) if args.video else None
    plan.pop("video", None)
    plan.pop("logo", None)
    output.mkdir(parents=True, exist_ok=False)
    if args.backend == "free":
        from free_render import render_free
        (output / "storyboard.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
        render_free(plan, output, video, args.logo.resolve(strict=True) if args.logo else None, run)
        return
    public = output / "public"
    public.mkdir()
    if video:
        run("ffmpeg", "-n", "-v", "error", "-i", video, "-map", "0:v:0", "-an",
            "-vf", "scale=1920:1920:force_original_aspect_ratio=decrease:force_divisible_by=2,fps=30",
            "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", public / "picture.mp4")
        plan["video"] = "picture.mp4"
    if args.logo:
        logo = args.logo.resolve(strict=True)
        if logo.suffix.lower() not in {".png", ".jpg", ".jpeg"}:
            raise ValueError("Use a local PNG or JPEG logo")
        plan["logo"] = "logo" + logo.suffix.lower()
        shutil.copyfile(logo, public / plan["logo"])
    props = output / "storyboard.json"
    props.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    picture = output / ("picture.mp4" if video else "final.mp4")
    flags = ["--is-production=false"] if args.test else []
    scratch = output / "scratch"
    scratch.mkdir()
    env = {**os.environ, "TMP": str(scratch), "TEMP": str(scratch)}
    run("node", "node_modules/@remotion/cli/remotion-cli.js", "render", "semantic-motion.tsx",
        "SemanticMotion", picture, f"--props={props}", f"--public-dir={public}",
        "--concurrency=2", "--muted", "--log=info", *flags, env=env)
    if video:
        run("ffmpeg", "-n", "-v", "error", "-i", picture, "-i", video, "-map", "0:v:0",
            "-map", "1:a:0?", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-t", plan["duration"], "-movflags", "+faststart", output / "final.mp4")


if __name__ == "__main__":
    main()
