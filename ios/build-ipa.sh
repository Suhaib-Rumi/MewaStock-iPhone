#!/bin/bash
# Xcode builds for an actual iPhone. The resulting IPA still needs Apple signing.
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/mewastock.XXXXXXXX")"
xcodebuild -version
xcodebuild -project ios/MewaStock.xcodeproj -scheme MewaStock \
  -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' \
  -derivedDataPath "$work/DerivedData" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" \
  build

product="$work/DerivedData/Build/Products/Release-iphoneos/MewaStock.app"
plist="$product/Info.plist"
plutil -lint "$plist"
lipo -verify_arch arm64 "$product/MewaStock"
test -s "$product/app/index.html"
diff -qr app "$product/app"
test "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$plist")" = pk.mewastock.shop
client=$(/usr/libexec/PlistBuddy -c 'Print :GIDClientID' "$plist")
scheme=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleURLTypes:0:CFBundleURLSchemes:0' "$plist")
[[ "$client" == ?*.apps.googleusercontent.com ]]
[[ "$scheme" == "com.googleusercontent.apps.${client%.apps.googleusercontent.com}" ]]

mkdir "$work/Payload"
ditto "$product" "$work/Payload/MewaStock.app"
ditto -c -k --keepParent --norsrc "$work/Payload" "$work/MewaStock.ipa"
unzip -tq "$work/MewaStock.ipa"
unzip -Z1 "$work/MewaStock.ipa" | grep -x 'Payload/MewaStock.app/MewaStock'
mkdir -p output
cp "$work/MewaStock.ipa" output/MewaStock.ipa
echo "Created output/MewaStock.ipa for personal signing. Sign before installing."
