#!/bin/bash
set -eu
cd "$(dirname "$0")"
sdk="${SDK:?Set SDK to directory containing android-35, android-15 build tools and ecj.jar}"
bt="$sdk/android-15"
jar="$sdk/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
host=${RECEIVER_HOST:-obocas-office.md-masum-2324.chatgpt.site}
[[ "$host" =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || exit 1
for source in Setup.java Wallet.java; do
  sed "s/obocas-office.md-masum-2324.chatgpt.site/$host/g" "$source" > "$work/$source"
done
java -jar "$sdk/ecj.jar" -1.8 -proc:none -bootclasspath "$jar:$bt/core-lambda-stubs.jar" -d "$work" "$work/Setup.java" "$work/Wallet.java" Credit.java Readiness.java
"$bt/d8" --min-api 30 --lib "$jar" --output "$work" "$work"/com/obocas/receiver/*.class
"$bt/aapt2" link -I "$jar" --manifest AndroidManifest.xml -o "$work/app.apk"
(cd "$work" && zip -q app.apk classes.dex)
"$bt/zipalign" -f 4 "$work/app.apk" "$work/aligned.apk"
"$bt/apksigner" sign --ks "$KEYSTORE" --ks-pass env:PASS --v4-signing-enabled false --out "$OUTPUT" "$work/aligned.apk"
"$bt/apksigner" verify --verbose "$OUTPUT"
