#!/bin/bash
# Sends a finished video into the owner's own OneDrive through an upload address from Microsoft (createUploadSession, see PLAYBOOK "Video address").
# bash tools/cloud_put.sh episodes/<ep>/renders/final.mp4 '<uploadUrl>'      prints UPLOADED <bytes> bytes
set -u; f="$1"; u="$2"; [ -f "$f" ] || { echo "no file $f"; exit 1; }
case "$u" in https://my.microsoftpersonalcontent.com/*|https://*.sharepoint.com/*|https://*.up.1drv.com/*|https://api.onedrive.com/*) ;; *) echo "not a Microsoft upload address"; exit 1;; esac
n=$(stat -c %s "$f"); [ "$n" -lt 60000000 ] || { echo "file over 60 MB: lower the render bitrate"; exit 1; }
r=$(curl -sS --max-time 550 -X PUT -H "Content-Range: bytes 0-$((n-1))/$n" -H "Content-Type: video/mp4" --data-binary "@$f" -w '\n%{http_code}' "$u")
code=${r##*$'\n'}; size=$(echo "$r" | grep -o '"size": *[0-9]*' | head -1 | grep -o '[0-9]*$')
case "$code" in 200|201) [ "$size" = "$n" ] && { echo "UPLOADED $size bytes"; exit 0; };; esac
echo "UPLOAD FAILED http $code"; echo "$r" | head -c 400; exit 1
