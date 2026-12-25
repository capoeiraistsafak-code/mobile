#!/bin/sh
# Kullanım: ANDROID_BT=<build-tools klasörü> ANDROID_JAR=<android.jar> ANAHTAR=<keystore> ANAHTAR_SIFRE=<şifre> sh derle.sh <çıktı.apk>
set -e
cd "$(dirname "$0")"; C=$(realpath -m "$1"); W=$(mktemp -d)
mkdir -p "$W/assets" "$W/cls" "$W/dex"; cp ../index.html "$W/assets/"
"$ANDROID_BT/aapt2" compile --dir res -o "$W/res.zip"
"$ANDROID_BT/aapt2" link -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A "$W/assets" -o "$W/a.apk" "$W/res.zip"
javac -nowarn -encoding UTF-8 -source 8 -target 8 -bootclasspath "$ANDROID_JAR:$ANDROID_BT/core-lambda-stubs.jar" -d "$W/cls" $(find java -name '*.java')
"$ANDROID_BT/d8" --release --min-api 24 --lib "$ANDROID_JAR" --output "$W/dex" $(find "$W/cls" -name '*.class')
(cd "$W/dex" && zip -q "$W/a.apk" classes.dex)
"$ANDROID_BT/zipalign" -f -p 4 "$W/a.apk" "$W/b.apk"
"$ANDROID_BT/apksigner" sign --ks "$ANAHTAR" --ks-pass env:ANAHTAR_SIFRE --out "$C" "$W/b.apk"
"$ANDROID_BT/apksigner" verify --verbose "$C" | head -5
rm -rf "$W"
