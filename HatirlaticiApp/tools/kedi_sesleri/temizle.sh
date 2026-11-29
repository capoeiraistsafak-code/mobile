#!/usr/bin/env bash
# Kedi seslerinin gürültüsünü temizler ve uygulamaya koyar (ffmpeg ile, yerel).
# Zincir: mono 44.1 kHz -> 180 Hz altı uğultu ve 12 kHz üstü hışırtı kesilir -> FFT gürültü azaltma
#         -> sessiz kısımlarda kapı -> baş/son sessizlik kırpılır -> iki geçişli ses yüksekliği (-16 LUFS)
#         -> 15 ms yumuşak giriş, 50 ms yumuşak çıkış.  Çıktı: app/src/main/res/raw/ses_kedi1..4.ogg
set -e
cd "$(dirname "$0")"
OUT=../../app/src/main/res/raw
TMP=$(mktemp -d)
for f in kaynak/kedi*_*.mp3; do
  n=$(basename "$f" | cut -d_ -f1)          # kedi1 .. kedi4
  ffmpeg -loglevel error -y -i "$f" -af "aformat=channel_layouts=mono,aresample=44100,highpass=f=180,lowpass=f=12000,afftdn=nr=18:nf=-48:tn=1,agate=threshold=0.012:ratio=6:attack=5:release=120,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03:stop_periods=-1:stop_threshold=-42dB:stop_silence=0.08" -ar 44100 "$TMP/$n.wav"
  J=$(ffmpeg -hide_banner -i "$TMP/$n.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  read -r MI MTP MLRA MTH OFF <<<"$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")"
  ffmpeg -loglevel error -y -i "$TMP/$n.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MTH:offset=$OFF:linear=true,aresample=44100,afade=t=in:d=0.015,areverse,afade=t=in:d=0.05,areverse" -ar 44100 -c:a libvorbis -q:a 6 "$OUT/ses_$n.ogg"
  echo "$OUT/ses_$n.ogg"
done
rm -rf "$TMP"
