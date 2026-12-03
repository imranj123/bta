#!/usr/bin/env bash
# Usage: scripts/fetch_recitation.sh 001 7   (surah, ayah count) -> Mishary Alafasy per-ayah + full surah
set -euo pipefail
S=$1; N=$2; OUT=public/audio/$S/recitation/alafasy; mkdir -p "$OUT"
: > /tmp/list.txt
for i in $(seq 1 "$N"); do A=$(printf %03d "$i")
  curl -sfL "https://everyayah.com/data/Alafasy_128kbps/${S}${A}.mp3" -o "$OUT/$A.mp3"
  echo "file '$PWD/$OUT/$A.mp3'" >> /tmp/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i /tmp/list.txt -c copy "$OUT/full.mp3"
