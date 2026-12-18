#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ -z "${MARGIN_SIGNING_DIR:-}" || ! -s "$MARGIN_SIGNING_DIR/signing-key.pem" ||
      ! -s "$MARGIN_SIGNING_DIR/signing-cert.der" || ! -s "${MARGIN_REFERENCE_APK:-}" ]]; then
    echo "Upgrade requires the existing MARGIN_SIGNING_DIR pair and MARGIN_REFERENCE_APK." >&2
    exit 1
fi
mkdir -p build/{classes,dex} dist
java -jar deps/ecj.jar -proc:none -source 8 -target 8 -classpath deps/android.jar -d build/classes native/src/io/zeroichi/margin/MainActivity.java
mapfile -t classes < <(find build/classes/io -name '*.class' | sort)
java -cp deps/r8.jar com.android.tools.r8.D8 --min-api 21 --lib deps/android.jar --output build/dex "${classes[@]}"
deps/aapt2 compile --dir native/res -o build/res.zip
deps/aapt2 link -I deps/android.jar --manifest native/AndroidManifest.xml -o build/base.apk build/res.zip
PYTHONPATH=deps/apk-toolkit python3 package.py
java -jar deps/ecj.jar -proc:none -source 8 -target 8 -classpath deps/apksig.jar -d build/classes native/Verify.java
java -cp deps/apksig.jar:build/classes Verify dist/Margin-Android.apk
deps/aapt2 dump badging dist/Margin-Android.apk | sed -n '1,8p'
cp app.html dist/Margin.html
