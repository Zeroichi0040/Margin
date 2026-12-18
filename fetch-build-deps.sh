#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p deps
if [ ! -d deps/apk-toolkit ]; then git clone https://github.com/Zeroichi0040/APK-Development-Toolkit.git deps/apk-toolkit; fi
git -C deps/apk-toolkit checkout --detach ba85031d63c80bf6c8aeae980dd1018ffc453f35
maven=https://repo.maven.apache.org/maven2
google=https://dl.google.com/dl/android/maven2
curl -fLS "$maven/org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar" -o deps/ecj.jar
curl -fLS "$maven/org/robolectric/android-all/15-robolectric-12650502/android-all-15-robolectric-12650502.jar" -o deps/android.jar
curl -fLS "$google/com/android/tools/r8/8.6.17/r8-8.6.17.jar" -o deps/r8.jar
curl -fLS "$google/com/android/tools/build/apksig/8.6.1/apksig-8.6.1.jar" -o deps/apksig.jar
curl -fLS "$google/com/android/tools/build/aapt2/8.6.1-11315950/aapt2-8.6.1-11315950-linux.jar" -o deps/aapt2.jar
unzip -p deps/aapt2.jar aapt2 > deps/aapt2
chmod +x deps/aapt2
