#!/bin/bash
set -eu
cd "$(dirname "$0")"
bt="${SDK:?}/android-15"
jar="$SDK/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
java -jar "$SDK/ecj.jar" -1.8 -proc:none -bootclasspath "$jar:$bt/core-lambda-stubs.jar" -d "$work" Slip.java ImportActivity.java
"$bt/d8" --min-api 30 --lib "$jar" --output "$work" "$work"/com/obocas/smsimport/*.class
"$bt/aapt2" link -I "$jar" --manifest AndroidManifest.xml -o "$work/base.apk"
(cd "$work" && zip -q base.apk classes.dex)
"$bt/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
"$bt/apksigner" sign --ks "${KEYSTORE:?}" --ks-pass env:PASS --v4-signing-enabled false --out ObocasSMSImport.apk "$work/aligned.apk"
"$bt/apksigner" verify --verbose ObocasSMSImport.apk
"$bt/aapt2" dump permissions ObocasSMSImport.apk
