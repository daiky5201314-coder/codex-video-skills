#!/usr/bin/env python3

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Optional


def find_tool(name: str, override: Optional[str] = None) -> str:
    if override:
        path = Path(override).expanduser()
        if path.is_file():
            return str(path)
        raise FileNotFoundError(f"Could not find {name} at {path}")
    tool = shutil.which(name)
    if tool:
        return tool
    candidates = {
        "ffmpeg": [
            Path.cwd() / "node_modules/ffmpeg-static/ffmpeg",
        ],
        "ffprobe": [
            Path.cwd() / "node_modules/ffprobe-static/bin/darwin/arm64/ffprobe",
            Path.cwd() / "node_modules/ffprobe-static/bin/darwin/x64/ffprobe",
        ],
    }
    for candidate in candidates[name]:
        if candidate.is_file():
            return str(candidate)
    raise FileNotFoundError(f"Could not find {name}")


def run(command: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, text=True, capture_output=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify a rendered travel vlog.")
    parser.add_argument("video", type=Path)
    parser.add_argument("--black-min", type=float, default=0.4)
    parser.add_argument("--silence-min", type=float, default=0.4)
    parser.add_argument("--silence-db", default="-45dB")
    parser.add_argument("--ffmpeg", help="Path to the ffmpeg executable")
    parser.add_argument("--ffprobe", help="Path to the ffprobe executable")
    args = parser.parse_args()

    if not args.video.is_file():
        parser.error(f"File does not exist: {args.video}")

    ffmpeg = find_tool("ffmpeg", args.ffmpeg)
    ffprobe = find_tool("ffprobe", args.ffprobe)

    probe = run(
        [
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "stream=index,codec_type,duration,width,height,r_frame_rate,"
            "sample_rate,channels,codec_name",
            "-show_entries",
            "format=duration,size",
            "-of",
            "json",
            str(args.video),
        ]
    )
    if probe.returncode:
        print(probe.stderr, file=sys.stderr)
        return 1

    metadata = json.loads(probe.stdout)
    streams = metadata.get("streams", [])
    video = next((s for s in streams if s.get("codec_type") == "video"), None)
    audio = next((s for s in streams if s.get("codec_type") == "audio"), None)
    duration_delta = None
    if video and audio and video.get("duration") and audio.get("duration"):
        duration_delta = abs(float(video["duration"]) - float(audio["duration"]))

    decode = run([ffmpeg, "-v", "error", "-i", str(args.video), "-f", "null", "-"])
    black = run(
        [
            ffmpeg,
            "-hide_banner",
            "-i",
            str(args.video),
            "-vf",
            f"blackdetect=d={args.black_min}:pix_th=0.10",
            "-an",
            "-f",
            "null",
            "-",
        ]
    )
    silence = run(
        [
            ffmpeg,
            "-hide_banner",
            "-i",
            str(args.video),
            "-af",
            f"silencedetect=n={args.silence_db}:d={args.silence_min}",
            "-vn",
            "-f",
            "null",
            "-",
        ]
    )

    report = {
        "file": str(args.video.resolve()),
        "metadata": metadata,
        "audio_video_duration_delta_seconds": duration_delta,
        "decode_passed": decode.returncode == 0 and not decode.stderr.strip(),
        "decode_errors": decode.stderr.strip().splitlines(),
        "black_events": [
            line.strip()
            for line in black.stderr.splitlines()
            if "black_start:" in line
        ],
        "silence_events": [
            line.strip()
            for line in silence.stderr.splitlines()
            if "silence_start:" in line or "silence_end:" in line
        ],
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["decode_passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
