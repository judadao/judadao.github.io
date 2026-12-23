#!/usr/bin/env bash
# Rebuild the static player assets from Ember-Souls-extended-1080p.mp4.
set -euo pipefail
source_video=$(realpath "${1:?Pass the 1080p extended trailer}")
cd "$(dirname "$0")/.."
mkdir -p public/assets/ember/trailer/{720,1080}
cd public/assets/ember/trailer

ffmpeg -nostdin -y -loglevel error -ss 2.933333 -i "$source_video" \
  -frames:v 1 -vf scale=1280:720 -c:v libwebp -quality 88 poster.webp

# Align keyframes every two seconds so either rendition can supply the next segment.
ffmpeg -nostdin -y -loglevel warning -i "$source_video" \
  -map 0:v:0 -map 0:v:0 -c:v libx264 -profile:v high -pix_fmt yuv420p \
  -g 60 -sc_threshold 0 -preset medium \
  -s:v:0 1280x720 -crf:v:0 22 -maxrate:v:0 1800k -bufsize:v:0 2700k \
  -s:v:1 1920x1080 -crf:v:1 18 -maxrate:v:1 6000k -bufsize:v:1 9000k \
  -f hls -hls_time 2 -hls_playlist_type vod -hls_flags independent_segments \
  -hls_segment_type fmp4 -hls_segment_filename '%v/%02d.m4s' \
  -var_stream_map 'v:0,name:720 v:1,name:1080' -master_pl_name auto.m3u8 '%v/index.m3u8'
sed -i '/^$/d' auto.m3u8
