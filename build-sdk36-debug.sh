#!/usr/bin/env bash
set -e

if [ -d "/usr/lib/jvm/java-21-openjdk-amd64" ]; then
  export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
elif [ -d "/usr/lib/jvm/java-21-openjdk" ]; then
  export JAVA_HOME=/usr/lib/jvm/java-21-openjdk
fi

export ANDROID_HOME=/tmp/android-sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH

echo "=== INSTALLING ANDROID SDK PLATFORM 36 ==="
mkdir -p /tmp/android-sdk/licenses
echo -e "89330d2226373511943d64fe1375f86500c7101c\n459457256e0e1d999a389472e3532f831968853b\n24333f8a637b3702d53201e62350134757206928\n84831b9409646a918e30573bab4c9c91346d8abd\nd9753112a78a307a96d64926105c301375d836f8" > /tmp/android-sdk/licenses/android-sdk-license
yes | /tmp/android-sdk/cmdline-tools/latest/bin/sdkmanager --licenses >/dev/null 2>&1 || true

/tmp/android-sdk/cmdline-tools/latest/bin/sdkmanager "platforms;android-36"

echo "=== CONFIRMING PLATFORM 36 INSTALLED ==="
ls -la /tmp/android-sdk/platforms/android-36

echo "=== BUILDING DEBUG APK ==="
cd android
chmod +x gradlew
rm -rf .gradle build app/build
./gradlew clean
./gradlew assembleDebug --no-daemon

echo "=== VERIFYING DEBUG APK ==="
cd ..
find android/app/build/outputs/apk -type f -name "*.apk" -ls
