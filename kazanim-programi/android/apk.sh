#!/bin/bash
# Tablet uygulamasını (APK) derler. Önce: python3 build.py --gizli (tablet.html üretir)
# Kullanım: ANDROID_SDK=/sdk/yolu ANAHTAR=/anahtar.jks ANAHTAR_SIFRE_DOSYASI=/sifre.txt bash android/apk.sh cikti.apk
# İmza anahtarı depoya KONMAZ. Aynı anahtarla imzalanmayan yeni sürüm, eskisinin üstüne kurulamaz.
set -euo pipefail
cd "$(dirname "$0")/.."; T="$ANDROID_SDK/build-tools/35.0.0"; P="$ANDROID_SDK/platforms/android-35/android.jar"; G=$(mktemp -d); trap 'rm -r "$G"' EXIT
mkdir -p "$G/assets/vendor/el-tanima" "$G/sinif" "$G/dex"
cp vendor/*.js vendor/pdfjs-LICENSE.txt vendor/LICENSE "$G/assets/vendor/"; cp vendor/el-tanima/* "$G/assets/vendor/el-tanima/"
python3 - "$G/assets/index.html" <<'PY'
import sys
h = open('tablet.html', encoding='utf-8').read(); i = h.index('<script'); k = open('android/kopru.js', encoding='utf-8').read()
open(sys.argv[1], 'w', encoding='utf-8').write(h[:i] + '<script>\n' + k + '</script>\n' + h[i:])
PY
"$T/aapt2" compile --dir android/res -o "$G/res.zip"
"$T/aapt2" link -o "$G/ham.apk" -I "$P" --manifest android/AndroidManifest.xml -A "$G/assets" -0 gz --min-sdk-version 26 --target-sdk-version 34 --version-code "${SURUM:-1}" --version-name "1.${SURUM:-1}" "$G/res.zip"
javac -nowarn -encoding UTF-8 --release 11 -classpath "$P" -d "$G/sinif" $(find android/java -name '*.java')
"$T/d8" --release --min-api 26 --lib "$P" --output "$G/dex" $(find "$G/sinif" -name '*.class')
(cd "$G/dex" && zip -q "$G/ham.apk" classes.dex)
"$T/zipalign" -f -p 4 "$G/ham.apk" "$G/hizali.apk"
"$T/apksigner" sign --ks "$ANAHTAR" --ks-pass "file:$ANAHTAR_SIFRE_DOSYASI" --out "$1" "$G/hizali.apk"
"$T/apksigner" verify --verbose "$1" | grep -E "^Verif"
