#!/bin/sh
# Kullanım: SDK=<android sdk> ANAHTAR=<imza dosyası> SIFRE=<şifre> sh android/derle.sh
# SDK içinde build-tools klasörü ($BT) ve platform android.jar ($JAR) gerekir. İmza dosyası depoya konmaz.
set -e
cd "$(dirname "$0")"; C=${CIKTI:-/tmp/popit-apk}; rm -rf "$C"; mkdir -p "$C/assets" "$C/sinif" "$C/gen"
python3 ../yap.py; cp ../popit-okulu.html "$C/assets/"
"$BT/aapt2" compile --dir res -o "$C/res.zip"
"$BT/aapt2" link -o "$C/ham.apk" -I "$JAR" --manifest AndroidManifest.xml -A "$C/assets" --java "$C/gen" "$C/res.zip"
javac -nowarn -source 11 -target 11 -classpath "$JAR" -d "$C/sinif" $(find src "$C/gen" -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$C" $(find "$C/sinif" -name '*.class')
(cd "$C" && zip -q ham.apk classes.dex)
"$BT/zipalign" -f -P 16 4 "$C/ham.apk" "$C/hizali.apk"
"$BT/apksigner" sign --ks "$ANAHTAR" --ks-pass "pass:$SIFRE" --out "$C/popit-okulu.apk" "$C/hizali.apk"
"$BT/apksigner" verify --verbose "$C/popit-okulu.apk" | head -5
ls -l "$C/popit-okulu.apk"
