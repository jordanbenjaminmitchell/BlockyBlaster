#!/bin/bash
set -eu
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
J=${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
mkdir -p out/classes out/dex
if [ -n "${ECJ:-}" ];then java -jar "$ECJ" -proc:none -source 1.8 -target 1.8 -classpath "$J" -d out/classes Main.java
else javac -source 8 -target 8 -classpath "$J" -d out/classes Main.java;fi
"$B/d8" --lib "$J" --min-api 26 --output out/dex out/classes/studio/orbit/blockyblaster/*.class
"$B/aapt" package -f -M AndroidManifest.xml -S res -A assets -I "$J" -F out/temp.apk
(cd out/dex; "$B/aapt" add ../temp.apk classes.dex)
"$B/zipalign" -f 4 out/temp.apk out/aligned.apk
: "${KEYSTORE:=orbit.p12}"
: "${KEYPASS:?Set KEYPASS to a private password}"
if [ ! -e "$KEYSTORE" ];then keytool -genkeypair -keystore "$KEYSTORE" -storepass:env KEYPASS -alias orbit -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Blocky Blaster';fi
"$B/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out BlockyBlaster.apk out/aligned.apk
"$B/apksigner" verify --verbose BlockyBlaster.apk
