#!/usr/bin/env python3
"""
Optimize all videos in public/videos/ into web-ready H.264 MP4 files in public/videos-web/
and extract crisp JPEG poster thumbnails into public/videos-web/posters/.
Preserves all original files in public/videos/.
"""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "public" / "videos"
OUT_DIR = ROOT / "public" / "videos-web"
POSTER_DIR = OUT_DIR / "posters"
OUT_DIR.mkdir(parents=True, exist_ok=True)
POSTER_DIR.mkdir(parents=True, exist_ok=True)

VIDEO_EXTS = {".mov", ".mp4", ".webm", ".m4v"}


def slugify(name: str) -> str:
    s = name.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:40] or "video"


def probe(path: Path) -> dict:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "quiet",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            str(path),
        ],
        text=True,
    )
    data = json.loads(out)
    v = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), {})
    dur = float(data.get("format", {}).get("duration", 0))
    w, h = int(v.get("width", 0)), int(v.get("height", 0))
    rot = 0
    for sd in v.get("side_data_list", []):
        if "rotation" in sd:
            rot = int(round(float(sd["rotation"])))
    tags = v.get("tags", {})
    if "rotate" in tags:
        rot = int(tags["rotate"])
    # Effective display dimensions after autorotation
    if abs(rot) in (90, 270):
        dw, dh = h, w
    else:
        dw, dh = w, h
    return {"duration": dur, "width": dw, "height": dh, "rot": rot}


def main():
    files = sorted(p for p in SRC_DIR.iterdir() if p.is_file() and p.suffix.lower() in VIDEO_EXTS)
    results = []

    for idx, src in enumerate(files, start=1):
        meta = probe(src)
        slug = f"{idx:02d}-{slugify(src.stem)}"
        out_mp4 = OUT_DIR / f"{slug}.mp4"
        out_poster = POSTER_DIR / f"{slug}.jpg"
        orientation = "portrait" if meta["height"] > meta["width"] else "landscape"

        # Scale so the long edge is max 960px (crisp on iPhone/Desktop, very light file size)
        scale_filter = (
            "scale='if(gt(iw,ih),min(960,iw),-2)':'if(gt(iw,ih),-2,min(960,ih))'"
        )

        if not out_mp4.exists():
            print(f"[{idx}/{len(files)}] Transcoding {src.name} -> {out_mp4.name} ({orientation}, {meta['duration']:.1f}s)...")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    str(src),
                    "-vf",
                    scale_filter,
                    "-c:v",
                    "libx264",
                    "-preset",
                    "fast",
                    "-crf",
                    "27",
                    "-pix_fmt",
                    "yuv420p",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "96k",
                    "-movflags",
                    "+faststart",
                    "-loglevel",
                    "error",
                    str(out_mp4),
                ],
                check=True,
            )

        poster_time = max(0.3, min(meta["duration"] * 0.18, max(0.3, meta["duration"] - 0.5)))
        if not out_poster.exists():
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-ss",
                    f"{poster_time:.2f}",
                    "-i",
                    str(out_mp4),
                    "-frames:v",
                    "1",
                    "-q:v",
                    "4",
                    "-loglevel",
                    "error",
                    str(out_poster),
                ],
                check=True,
            )

        size_mb = out_mp4.stat().st_size / (1024 * 1024)
        dur = meta["duration"]
        mins = int(dur // 60)
        secs = int(round(dur % 60))
        results.append(
            {
                "index": idx,
                "sourceName": src.name,
                "slug": slug,
                "videoUrl": f"/videos-web/{slug}.mp4",
                "posterUrl": f"/videos-web/posters/{slug}.jpg",
                "durationSeconds": round(dur, 1),
                "durationLabel": f"{mins:02d}:{secs:02d}",
                "orientation": orientation,
                "sizeMB": round(size_mb, 2),
            }
        )
        print(f"    -> {out_mp4.name} ({size_mb:.2f} MB) + poster")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    total_mb = sum(r["sizeMB"] for r in results)
    print(f"Done! {len(results)} videos optimized, total size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
