#!/usr/bin/env bash
# Usage: scripts/fetch_recitation.sh 002 1-7   (surah, ayah range) -> Mishary Alafasy per ayah + joined file
set -euo pipefail
S=$1; R=$2; FROM=${R%-*}; TO=${R#*-}; OUT=public/audio/$S/recitation/alafasy; mkdir -p "$OUT"
: > /tmp/list.txt
for i in $(seq "$FROM" "$TO"); do A=$(printf %03d "$i")
  curl -sfL "https://everyayah.com/data/Alafasy_128kbps/${S}${A}.mp3" -o "$OUT/$A.mp3"
  echo "file '$PWD/$OUT/$A.mp3'" >> /tmp/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i /tmp/list.txt -c copy "$OUT/${FROM}-${TO}.mp3"
[ "$FROM" = 1 ] && cp "$OUT/${FROM}-${TO}.mp3" "$OUT/full.mp3" || true
