#!/usr/bin/env bash
set -e

echo "=== ENSURING JDK 21 AND UTILITIES ==="
if ! command -v java >/dev/null 2>&1 || ! java -version 2>&1 | grep -q "21\."; then
  echo "Installing OpenJDK 21 and dependencies..."
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y --no-install-recommends openjdk-21-jdk-headless unzip curl
fi

if [ -d "/usr/lib/jvm/java-21-openjdk-amd64" ]; then
  export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
elif [ -d "/usr/lib/jvm/java-21-openjdk" ]; then
  export JAVA_HOME=/usr/lib/jvm/java-21-openjdk
fi

export ANDROID_HOME=/tmp/android-sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH

echo "=== JAVA VERSION ==="
java -version
javac -version

echo "=== ENSURING ANDROID SDK ==="
if [ ! -d "$ANDROID_HOME/platforms/android-34" ] || [ ! -d "$ANDROID_HOME/platforms/android-35" ]; then
  echo "Setting up Android SDK..."
  mkdir -p /tmp/android-sdk/cmdline-tools
  
  if [ ! -f /tmp/cmdline-tools.zip ]; then
    curl -sL "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip" -o /tmp/cmdline-tools.zip
  fi
  
  rm -rf /tmp/cmdline-tools-unzipped
  unzip -q /tmp/cmdline-tools.zip -d /tmp/cmdline-tools-unzipped
  mkdir -p /tmp/android-sdk/cmdline-tools/latest
  cp -r /tmp/cmdline-tools-unzipped/cmdline-tools/* /tmp/android-sdk/cmdline-tools/latest/
  rm -rf /tmp/cmdline-tools.zip /tmp/cmdline-tools-unzipped

  mkdir -p /tmp/android-sdk/licenses
  echo -e "89330d2226373511943d64fe1375f86500c7101c\n459457256e0e1d999a389472e3532f831968853b\n24333f8a637b3702d53201e62350134757206928\n84831b9409646a918e30573bab4c9c91346d8abd\nd9753112a78a307a96d64926105c301375d836f8" > /tmp/android-sdk/licenses/android-sdk-license
  yes | /tmp/android-sdk/cmdline-tools/latest/bin/sdkmanager --licenses >/dev/null 2>&1 || true
  
  /tmp/android-sdk/cmdline-tools/latest/bin/sdkmanager "platforms;android-34" "platforms;android-35" "build-tools;34.0.0" "build-tools;35.0.0" "platform-tools"
fi

echo "sdk.dir=/tmp/android-sdk" > android/local.properties

echo "=== GENERATING RESOURCE ASSETS ==="
node scripts/generate-android-resources.js

echo "=== BUILDING WEB ASSETS ==="
npm run build

echo "=== CAPACITOR SYNC ==="
npx cap sync android

echo "=== PREPARING GRADLE WRAPPER ==="
curl -sSL -o android/gradle/wrapper/gradle-wrapper.jar https://raw.githubusercontent.com/gradle/gradle/v8.14.3/gradle/wrapper/gradle-wrapper.jar
chmod +x android/gradlew

echo "=== GRADLE CLEAN ==="
cd android
./gradlew --stop || true
rm -rf .gradle
./gradlew clean

echo "=== BUILDING DEBUG APK ==="
./gradlew assembleDebug --no-daemon

echo "=== VERIFYING DEBUG APK ==="
DEBUG_APK=$(find app/build/outputs/apk/debug -type f -name "*.apk" 2>/dev/null | head -n 1)
if [ -n "$DEBUG_APK" ] && [ -f "$DEBUG_APK" ]; then
  echo "DEBUG_APK_SUCCESS: $DEBUG_APK ($(du -h "$DEBUG_APK" | cut -f1))"
else
  echo "DEBUG_APK_FAILED"
  exit 1
fi

echo "=== BUILDING RELEASE AAB ==="
./gradlew bundleRelease --no-daemon

echo "=== VERIFYING RELEASE AAB ==="
RELEASE_AAB=$(find app/build/outputs/bundle/release -type f -name "*.aab" 2>/dev/null | head -n 1)
if [ -n "$RELEASE_AAB" ] && [ -f "$RELEASE_AAB" ]; then
  echo "RELEASE_AAB_SUCCESS: $RELEASE_AAB ($(du -h "$RELEASE_AAB" | cut -f1))"
else
  echo "RELEASE_AAB_FAILED"
  exit 1
fi

cd ..
echo "=== BUILD COMPLETE ==="
find android/app/build/outputs -type f \( -name "*.apk" -o -name "*.aab" \) -exec ls -lh {} \;
