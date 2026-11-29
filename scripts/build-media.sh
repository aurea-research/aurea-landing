#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRAMES="$ROOT/media-src/frames"
UP_FRAMES="$ROOT/media-src/upscaled-frames"
TAKES="$ROOT/media-src/takes"
UP_TAKES="$ROOT/media-src/upscaled-takes"
PUBLIC="$ROOT/public"

pick_frame() {
  local name="$1"
  if [[ -f "$UP_FRAMES/$name" ]]; then
    echo "$UP_FRAMES/$name"
  else
    echo "$FRAMES/$name"
  fi
}

pick_take() {
  local name="$1"
  if [[ -f "$UP_TAKES/$name" ]]; then
    echo "$UP_TAKES/$name"
  else
    echo "$TAKES/$name"
  fi
}

mkdir -p "$PUBLIC/films/reel" "$PUBLIC/films/coda" "$PUBLIC/films/plan" "$PUBLIC/films/tree" "$PUBLIC/films/flysky" "$PUBLIC/films/trans" "$PUBLIC/art"

HERO_SRC="$(pick_frame "f0-hero.jpg")"
PLATE_SRC="$(pick_frame "plate-vertical.jpg")"
echo "Encoding hero poster from $(basename "$HERO_SRC") and vertical plate (1440x2560) from $(basename "$PLATE_SRC")..."
ffmpeg -hide_banner -loglevel error -y -i "$HERO_SRC" \
  -vf "scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1920:1080,cas=strength=0.2" \
  -q:v 2 "$PUBLIC/films/hero-poster.jpg"

ffmpeg -hide_banner -loglevel error -y -i "$PLATE_SRC" \
  -vf "scale=1440:2560:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1440:2560,cas=strength=0.2" \
  -q:v 2 "$PUBLIC/art/plate-vertical.jpg"

HERO_LOOP_SRC="$(pick_take "hero-loop.mp4")"
FOOTER_LOOP_SRC="$(pick_take "footer-loop.mp4")"
echo "Encoding Full HD hero-loop.mp4 and footer-loop.mp4..."
ffmpeg -hide_banner -loglevel error -y -i "$HERO_LOOP_SRC" \
  -c:v libx264 -preset slow -pix_fmt yuv420p -movflags +faststart -an -crf 17 \
  -vf "scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1920:1080,cas=strength=0.2" \
  "$PUBLIC/films/hero-loop.mp4"

ffmpeg -hide_banner -loglevel error -y -i "$FOOTER_LOOP_SRC" \
  -c:v libx264 -preset slow -pix_fmt yuv420p -movflags +faststart -an -crf 17 \
  -vf "scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1920:1080,cas=strength=0.2" \
  "$PUBLIC/films/footer-loop.mp4"

REEL1_SRC="$(pick_take "reel-1.mp4")"
REEL2_SRC="$(pick_take "reel-2.mp4")"
echo "Concatenating reel-1 + reel-2 (dropping 1 duplicate join frame) -> 160 Full HD WebP frames..."
DUR1="$(ffprobe -v error -show_entries format=duration -of default=nk=1:nw=1 "$REEL1_SRC")"
DUR2="$(ffprobe -v error -show_entries format=duration -of default=nk=1:nw=1 "$REEL2_SRC")"
REEL_FPS="$(python3 -c "print(f'{(160 - 0.1) / (float($DUR1) + float($DUR2)):.4f}')")"
rm -f "$PUBLIC/films/reel"/f_*.webp
ffmpeg -hide_banner -loglevel error -y \
  -i "$REEL1_SRC" -i "$REEL2_SRC" \
  -filter_complex "[0:v]fps=24,scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1920:1080,cas=strength=0.25,setsar=1[v0];[1:v]fps=24,trim=start_frame=1,setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1920:1080,cas=strength=0.25,setsar=1[v1];[v0][v1]concat=n=2:v=1:a=0,fps=$REEL_FPS[out]" \
  -map "[out]" -frames:v 160 -c:v libwebp -q:v 88 \
  "$PUBLIC/films/reel/f_%03d.webp"
printf '{"count":160}\n' > "$PUBLIC/films/reel/manifest.json"

extract_seq() {
  local src
  src="$(pick_take "$1")"
  local dst="$2"
  local count="$3"
  local dur
  dur="$(ffprobe -v error -show_entries format=duration -of default=nk=1:nw=1 "$src")"
  local fps
  fps="$(python3 -c "print(f'{($count - 0.1) / float($dur):.4f}')")"
  echo "Extracting $count Full HD WebP frames from $(basename "$src") ($dur s @ $fps fps)..."
  rm -f "$dst"/f_*.webp
  ffmpeg -hide_banner -loglevel error -y -i "$src" \
    -vf "fps=$fps,scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:force_original_aspect_ratio=increase,crop=1920:1080,cas=strength=0.25" \
    -frames:v "$count" -c:v libwebp -q:v 88 \
    "$dst/f_%03d.webp"
  printf '{"count":%d}\n' "$count" > "$dst/manifest.json"
}

extract_seq "coda.mp4" "$PUBLIC/films/coda" 89
extract_seq "plan.mp4" "$PUBLIC/films/plan" 96
extract_seq "tree.mp4" "$PUBLIC/films/tree" 96
extract_seq "flysky.mp4" "$PUBLIC/films/flysky" 96
extract_seq "trans.mp4" "$PUBLIC/films/trans" 96

echo "Done encoding all Full HD Aurea media assets."
