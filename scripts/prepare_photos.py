#!/usr/bin/env python3
"""
Idempotent photo optimization & manifest generator for Denny & Rima celebration app.
- Leaves all original files in `public/photos/` 100% untouched.
- Deduplicates exact files via MD5 hash.
- Auto-rotates images according to EXIF orientation.
- Auto-crops black letterbox & iPhone home-indicator bars on `rima cilik/` screenshots.
- Converts `.HEIC`/`.heic` to web-safe JPEG if `pillow-heif` is available.
- Compresses `watukarung/IMG_0872.MOV` into a lightweight H.264 `faststart` MP4 clip.
- Generates `src/data/photoManifest.ts` with typed highlights, glow-up pairs, and folder albums.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image, ImageOps

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
    HEIF_PY_ENABLED = True
except Exception:
    HEIF_PY_ENABLED = False

import shutil
HEIF_THUMB_BIN = shutil.which("heif-thumbnailer")
HEIF_ENABLED = HEIF_PY_ENABLED or (HEIF_THUMB_BIN is not None)

ROOT = Path(__file__).resolve().parent.parent
SRC_ROOT = ROOT / "public" / "photos"
OUT_ROOT = ROOT / "public" / "photos-web"
MANIFEST_PATH = ROOT / "src" / "data" / "photoManifest.ts"

MAX_FULL = 1280
MAX_THUMB = 520
FULL_QUALITY = 84
THUMB_QUALITY = 76


def md5_file(path: Path) -> str:
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def slugify(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-") or "photo"


def auto_crop_letterbox(img: Image.Image) -> Image.Image:
    """Trim solid dark screenshot bars on top/bottom & tiny iPhone home indicator bar."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    pixels = rgb.load()
    if pixels is None:
        return img

    def row_brightness(y: int) -> float:
        step = max(1, w // 40)
        total = 0.0
        cnt = 0
        for x in range(0, w, step):
            r, g, b = pixels[x, y]
            total += 0.299 * r + 0.587 * g + 0.114 * b
            cnt += 1
        return total / max(1, cnt)

    top = 0
    while top < int(h * 0.25) and row_brightness(top) < 18:
        top += 1

    bottom = h - 1
    while bottom > int(h * 0.72) and row_brightness(bottom) < 22:
        bottom -= 1

    # Also trim thin bright home-indicator zone if very bottom rows are mostly dark around it
    if bottom - top > int(h * 0.45):
        # Shave a small safety margin inside cropped screenshot border
        if top > 10:
            top = min(bottom - 10, top + 6)
        if h - 1 - bottom > 10:
            bottom = max(top + 10, bottom - 26)
        return img.crop((0, top, w, bottom))
    return img


def save_jpeg_pair(
    src_path: Path,
    out_rel_no_ext: str,
    crop_letterbox: bool = False,
) -> Tuple[str, str, int, int, str]:
    temp_png: Optional[Path] = None
    open_path = src_path
    if src_path.suffix.lower() == ".heic" and not HEIF_PY_ENABLED and HEIF_THUMB_BIN:
        temp_png = OUT_ROOT / f"_tmp_{slugify(out_rel_no_ext)}.png"
        temp_png.parent.mkdir(parents=True, exist_ok=True)
        r = subprocess.run(
            [HEIF_THUMB_BIN, "-s", str(MAX_FULL), str(src_path), str(temp_png)],
            capture_output=True,
            text=True,
        )
        if r.returncode != 0 or not temp_png.exists():
            raise RuntimeError(f"heif-thumbnailer failed: {r.stderr.strip()}")
        open_path = temp_png

    try:
        with Image.open(open_path) as raw:
            img = ImageOps.exif_transpose(raw)
            img = img.convert("RGB")

            if crop_letterbox:
                img = auto_crop_letterbox(img)

            w, h = img.size

            full_path = OUT_ROOT / f"{out_rel_no_ext}.jpg"
            thumb_path = OUT_ROOT / f"{out_rel_no_ext}-thumb.jpg"
            full_path.parent.mkdir(parents=True, exist_ok=True)

            # Save full image
            full_img = img.copy()
            full_img.thumbnail((MAX_FULL, MAX_FULL), Image.Resampling.LANCZOS)
            full_img.save(full_path, "JPEG", quality=FULL_QUALITY, optimize=True, progressive=True)
            fw, fh = full_img.size

            # Save thumbnail
            thumb_img = img.copy()
            thumb_img.thumbnail((MAX_THUMB, MAX_THUMB), Image.Resampling.LANCZOS)
            thumb_img.save(thumb_path, "JPEG", quality=THUMB_QUALITY, optimize=True, progressive=True)
    finally:
        if temp_png and temp_png.exists():
            temp_png.unlink()

    ratio = fw / max(1, fh)
    if ratio >= 1.18:
        aspect = "4/3"
    elif ratio <= 0.78:
        aspect = "3/4"
    elif ratio <= 0.92:
        aspect = "4/5"
    else:
        aspect = "1/1"

    return (
        f"/photos-web/{out_rel_no_ext}.jpg",
        f"/photos-web/{out_rel_no_ext}-thumb.jpg",
        fw,
        fh,
        aspect,
    )


def compress_video(src_mov: Path, out_rel: str) -> Optional[str]:
    out_path = OUT_ROOT / out_rel
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if out_path.exists() and out_path.stat().st_size > 100_000:
        return f"/photos-web/{out_rel}"

    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(src_mov),
        "-vf",
        "scale='min(720,iw)':-2",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "28",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "96k",
        "-movflags",
        "+faststart",
        str(out_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and out_path.exists():
        return f"/photos-web/{out_rel}"
    print(f"[WARN] Video compression failed for {src_mov.name}: {res.stderr[-300:]}", file=sys.stderr)
    return None


def main():
    print(f"HEIF support (pillow-heif={HEIF_PY_ENABLED}, heif-thumbnailer={HEIF_THUMB_BIN is not None}): {HEIF_ENABLED}")
    OUT_ROOT.mkdir(parents=True, exist_ok=True)

    seen_hashes: Dict[str, str] = {}
    skipped_dups: List[str] = []
    skipped_heic: List[str] = []
    converted_heic: List[str] = []

    # ------------------------------------------------------------------
    # 1. Process named root highlight files with case-safe unique slugs
    # ------------------------------------------------------------------
    named_specs = [
        ("hero.jpg", "highlights/hl-wisuda-hero", "Resmi Rima Maharani, S.Kep.", "graduation", "Hari Wisuda S1", "Rima berdiri sambil memeluk buket bunga pink dengan selempang Rima Maharani, S.Kep."),
        ("Banner.jpg", "highlights/hl-wisuda-jendela", "Menatap Masa Depan, S.Kep.", "graduation", "Graduation Day", "Momen tenang di depan jendela kampus dengan selempang S.Kep. dan buket bunga pink."),
        ("graduation.jpg", "highlights/hl-wisuda-kado", "Perayaan Lulus & Semua Kado", "graduation", "Sidang & Wisuda", "Banner perjuangan skripsi, selempang S.Kep., buket bunga, dan semua doa baik di hari kelulusan."),
        ("wisuda.jpg", "highlights/hl-wisuda-buket", "Bunga Buat Sang Sarjana", "graduation", "Graduation Day", "Bunga asli bisa layu, tapi rasa bangga aku ke kamu bakal tetap mekar terus."),
        ("highlith.jpg", "highlights/hl-perawat-ners", "Calon Ns. Rima Maharani, S.Kep.", "graduation", "Profesi Ners", "Potret seragam perawat putih dan stetoskop ungu. Semangat stase Ners-nya ya sayang."),
        ("banner.jpg", "highlights/hl-pantai-golden", "Golden Hour Pantai", "birthday", "22nd Birthday", "Cahaya sore pantai yang hangat, kacamata hitam, dan kalung kupu-kupu kesayangan kamu."),
        ("highlight.jpg", "highlights/hl-ayunan-sunset", "Ayunan Sunset di Tepi Laut", "birthday", "Make a Wish 22", "Siluet tenang di depan matahari terbenam. Semoga semua doa baik kamu di usia 22 terkabul."),
        ("Cincin pertama.jpg", "highlights/hl-cincin-pertama", "Cincin Pertama Buat Kamu", "anniversary", "Our Promise", "Kotak beludru hati merah dan cincin emas pertama sebagai tanda keseriusan aku."),
        ("aniversary.jpg", "highlights/hl-anniversary-tangan", "06 Januari: Hari Jadi Kita", "anniversary", "Anniversary 06 Jan", "Genggaman tangan kita dengan cincin emas di jari manis kamu. Mulai sekarang 06 Januari jadi hari kita berdua."),
        ("ogelcing.jpg", "highlights/hl-ogel-danau", "Si Ganteng Ogel di Pinggir Danau", "birthday", "Ogel Moments", "Ogel yang selalu setia jadi mood booster di hari-hari sibuk kita."),
        ("ogelrima highlight.jpg", "highlights/hl-ogel-rima", "Rima & Ogel Favorit", "birthday", "Home & Comfort", "Selfie manis bareng Ogel yang selalu bikin aku senyum tiap kali lihat."),
        ("IMG-20260128-WA0037.jpg", "highlights/hl-wisuda-senyum", "Senyum Bangga di Hari Sidang", "graduation", "Wisuda S.Kep.", "Senyum lega setelah melewati semua perjuangan panjang menuju gelar S.Kep."),
    ]

    highlights = []
    for filename, out_slug, title, chapter, date_label, story in named_specs:
        p = SRC_ROOT / filename
        if not p.exists():
            continue
        h = md5_file(p)
        seen_hashes[h] = str(p.relative_to(SRC_ROOT))
        url, thumb, w, ht, aspect = save_jpeg_pair(p, out_slug)
        highlights.append({
            "id": out_slug.split("/")[-1],
            "title": title,
            "date": date_label,
            "chapter": chapter,
            "story": story,
            "url": url,
            "thumb": thumb,
            "width": w,
            "height": ht,
            "aspectRatio": aspect,
            "albumId": "highlights",
        })

    # Optional root HEIC file
    root_heic = SRC_ROOT / "IMG_1556.heic"
    if root_heic.exists():
        if HEIF_ENABLED:
            try:
                h = md5_file(root_heic)
                if h not in seen_hashes:
                    seen_hashes[h] = "IMG_1556.heic"
                    url, thumb, w, ht, aspect = save_jpeg_pair(root_heic, "highlights/hl-img-1556")
                    highlights.append({
                        "id": "hl-img-1556",
                        "title": "Elus Ogel Bareng",
                        "date": "Our Comfort",
                        "chapter": "anniversary",
                        "story": "Tangan kita berdua lagi mengelus Ogel bareng. Momen kecil yang selalu terasa hangat banget.",
                        "url": url,
                        "thumb": thumb,
                        "width": w,
                        "height": ht,
                        "aspectRatio": aspect,
                        "albumId": "highlights",
                    })
                    converted_heic.append("IMG_1556.heic")
            except Exception as e:
                print(f"[WARN] Failed HEIC {root_heic.name}: {e}", file=sys.stderr)
                skipped_heic.append("IMG_1556.heic")
        else:
            skipped_heic.append("IMG_1556.heic")

    # ------------------------------------------------------------------
    # 2. Process folder albums (deduplicated, sorted, web-optimized)
    # ------------------------------------------------------------------
    album_specs = [
        ("denny rima", "denny-rima", "Denny & Rima", "Potret kebersamaan kita berdua", "anniversary", "#9E1B24", False),
        ("bogor", "bogor", "Trip Bogor", "Jalan-jalan sejuk dan cerita di Bogor", "anniversary", "#3E6B4F", False),
        ("heritage", "heritage", "Heritage Memories", "Sudut klasik dan momen tak terlupakan", "anniversary", "#8A621B", False),
        ("kenangan-tutupan", "kenangan-tutupan", "Kenangan Tutupan", "Tawa dan hari-hari sederhana yang hangat", "birthday", "#B84755", False),
        ("watukarung", "watukarung", "Pantai Watukarung", "Ombak, angin laut, dan langit sore", "birthday", "#2A5B7A", False),
        ("ogel rima", "ogel-rima", "Rima & Ogel", "Momen gemas bareng kucing kesayangan", "birthday", "#6D5B62", False),
        ("rima cilik", "rima-cilik", "Rima Cilik", "Potret kecil sebelum jadi Rima Maharani, S.Kep.", "birthday", "#C48A3B", True),
        ("selfie", "selfie", "Koleksi Selfie", "Deretan senyum favorit yang bikin kangen", "birthday", "#A82633", False),
    ]

    albums = []
    rima_cilik_photos: Dict[str, dict] = {}
    watukarung_video_url: Optional[str] = None

    for folder_name, album_id, title, subtitle, chapter, accent, is_childhood in album_specs:
        folder = SRC_ROOT / folder_name
        if not folder.exists():
            continue

        photos = []
        idx = 0
        for fp in sorted(folder.iterdir()):
            if not fp.is_file() or fp.name == ".gitkeep":
                continue
            ext = fp.suffix.lower()

            # Compress Watukarung MOV video clip
            if ext in (".mov", ".mp4"):
                if album_id == "watukarung":
                    print(f"Compressing video {fp.name}...")
                    watukarung_video_url = compress_video(fp, f"{album_id}/watukarung-clip.mp4")
                continue

            if ext not in (".jpg", ".jpeg", ".png", ".webp", ".heic"):
                continue

            if ext == ".heic" and not HEIF_ENABLED:
                skipped_heic.append(f"{folder_name}/{fp.name}")
                continue

            h = md5_file(fp)
            if h in seen_hashes:
                skipped_dups.append(f"{folder_name}/{fp.name} == {seen_hashes[h]}")
                continue
            seen_hashes[h] = f"{folder_name}/{fp.name}"

            idx += 1
            out_slug = f"{album_id}/{album_id}-{idx:02d}"
            try:
                url, thumb, w, ht, aspect = save_jpeg_pair(
                    fp, out_slug, crop_letterbox=is_childhood
                )
                if ext == ".heic":
                    converted_heic.append(f"{folder_name}/{fp.name}")
            except Exception as e:
                print(f"[WARN] Skipped {folder_name}/{fp.name}: {e}", file=sys.stderr)
                if ext == ".heic":
                    skipped_heic.append(f"{folder_name}/{fp.name}")
                continue

            entry = {
                "id": f"{album_id}-{idx:02d}",
                "title": f"{title} #{idx:02d}",
                "date": title,
                "chapter": chapter,
                "story": subtitle,
                "url": url,
                "thumb": thumb,
                "width": w,
                "height": ht,
                "aspectRatio": aspect,
                "albumId": album_id,
            }
            photos.append(entry)
            if is_childhood:
                rima_cilik_photos[fp.name.lower()] = entry

        albums.append({
            "id": album_id,
            "title": title,
            "subtitle": subtitle,
            "chapter": chapter,
            "accentTone": accent,
            "videoUrl": watukarung_video_url if album_id == "watukarung" else None,
            "photos": photos,
        })

    # ------------------------------------------------------------------
    # 3. Build "Rima Cilik -> Rima Dewasa" Glow-Up pairs
    # ------------------------------------------------------------------
    hl_by_id = {h["id"]: h for h in highlights}
    cilik_bunga = rima_cilik_photos.get("rima kecil.jpg") or (albums[6]["photos"][0] if len(albums) > 6 and albums[6]["photos"] else None)
    cilik_kuning = rima_cilik_photos.get("rimacilik.jpg")
    cilik_biru = rima_cilik_photos.get("rima kecil (1).jpg")

    glow_up_pairs = []
    if cilik_bunga and "hl-wisuda-jendela" in hl_by_id:
        glow_up_pairs.append({
            "id": "glow-flower-to-grad",
            "title": "Dari Bunga Kecil ke Buket Wisuda S.Kep.",
            "caption": "Dulu pegang bunga di teras rumah, sekarang sudah pegang buket wisuda dengan selempang Rima Maharani, S.Kep.",
            "beforeLabel": "Rima Cilik",
            "afterLabel": "Rima, S.Kep.",
            "beforeUrl": cilik_bunga["url"],
            "afterUrl": hl_by_id["hl-wisuda-jendela"]["url"],
        })
    if cilik_kuning and "hl-perawat-ners" in hl_by_id:
        glow_up_pairs.append({
            "id": "glow-naruto-to-nurse",
            "title": "Si Kecil yang Sekarang Jadi Calon Ners",
            "caption": "Dari baju kuning polos yang suka senyum, tumbuh jadi perawat hebat yang siap melangkah ke Ns. Rima Maharani, S.Kep.",
            "beforeLabel": "Rima Cilik",
            "afterLabel": "Calon Ners",
            "beforeUrl": cilik_kuning["url"],
            "afterUrl": hl_by_id["hl-perawat-ners"]["url"],
        })
    if cilik_biru and "hl-pantai-golden" in hl_by_id:
        glow_up_pairs.append({
            "id": "glow-child-to-sunset",
            "title": "Senyum yang Gak Pernah Berubah",
            "caption": "Waktu terus berjalan sampai usia 22 di 06 Januari ini, tapi kehangatan senyum kamu tetap sama seperti dulu.",
            "beforeLabel": "Masa Kecil",
            "afterLabel": "Usia 22 Tahun",
            "beforeUrl": cilik_biru["url"],
            "afterUrl": hl_by_id["hl-pantai-golden"]["url"],
        })

    # ------------------------------------------------------------------
    # 4. Curated "Recap Album Terbaik" story sequence (highlights + best picks per folder)
    # ------------------------------------------------------------------
    recap_slides = []
    # Add top named highlights first
    for hid in [
        "hl-pantai-golden",
        "hl-ayunan-sunset",
        "hl-wisuda-hero",
        "hl-wisuda-kado",
        "hl-perawat-ners",
        "hl-cincin-pertama",
        "hl-anniversary-tangan",
        "hl-ogel-rima",
        "hl-ogel-danau",
    ]:
        if hid in hl_by_id:
            recap_slides.append(hl_by_id[hid])

    # Add up to 2 representative picks from each folder album
    for alb in albums:
        if alb["id"] == "rima-cilik":
            continue
        picks = alb["photos"]
        if not picks:
            continue
        indices = [0] if len(picks) == 1 else [0, len(picks) // 2]
        for pi in indices:
            item = picks[pi]
            recap_slides.append({
                **item,
                "title": alb["title"],
                "story": alb["subtitle"],
            })

    # ------------------------------------------------------------------
    # 5. Write TypeScript manifest
    # ------------------------------------------------------------------
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    ts_content = (
        "// AUTO-GENERATED by scripts/prepare_photos.py: do not edit manually.\n"
        "import type { AlbumCollection, AlbumPhoto, GlowUpPair } from '../types/celebration';\n\n"
        f"export const HIGHLIGHT_PHOTOS: AlbumPhoto[] = {json.dumps(highlights, indent=2, ensure_ascii=False)};\n\n"
        f"export const GLOW_UP_PAIRS: GlowUpPair[] = {json.dumps(glow_up_pairs, indent=2, ensure_ascii=False)};\n\n"
        f"export const ALBUM_COLLECTIONS: AlbumCollection[] = {json.dumps(albums, indent=2, ensure_ascii=False)};\n\n"
        f"export const RECAP_BEST_SLIDES: AlbumPhoto[] = {json.dumps(recap_slides, indent=2, ensure_ascii=False)};\n"
    )
    MANIFEST_PATH.write_text(ts_content, encoding="utf-8")

    # Report size stats
    total_web_bytes = sum(f.stat().st_size for f in OUT_ROOT.rglob("*") if f.is_file())
    print("\n=== SUMMARY ===")
    print(f"Highlights written : {len(highlights)}")
    print(f"Glow-Up pairs      : {len(glow_up_pairs)}")
    print(f"Albums written     : {len(albums)} ({sum(len(a['photos']) for a in albums)} unique album photos)")
    print(f"Recap slides       : {len(recap_slides)}")
    print(f"HEIC converted     : {len(converted_heic)}")
    print(f"HEIC skipped       : {len(skipped_heic)} {skipped_heic}")
    print(f"Duplicates skipped : {len(skipped_dups)}")
    print(f"Watukarung video   : {watukarung_video_url}")
    print(f"Total web size     : {total_web_bytes / (1024 * 1024):.2f} MB")


if __name__ == "__main__":
    main()
