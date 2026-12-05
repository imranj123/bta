#!/usr/bin/env bash
# Usage: scripts/full_recitation.sh 002 286  -> public/audio/002/recitation/alafasy/full.mp3 (whole surah, 64 kbps mono to keep it light)
set -euo pipefail
S=$1; N=$2; T=$(mktemp -d); OUT=public/audio/$S/recitation/alafasy; mkdir -p "$OUT"
: > "$T/list.txt"
for i in $(seq 1 "$N"); do A=$(printf %03d "$i")
  curl -sfL --retry 3 "https://everyayah.com/data/Alafasy_128kbps/${S}${A}.mp3" -o "$T/$A.mp3"
  echo "file '$T/$A.mp3'" >> "$T/list.txt"; done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$T/list.txt" -ac 1 -b:a 64k "$OUT/full.mp3"
ls -la "$OUT/full.mp3"
