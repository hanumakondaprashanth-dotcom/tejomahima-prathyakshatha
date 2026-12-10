#!/usr/bin/env bash
set -e

echo "=== PHASE 1: JDK 21 Installation & Verification ==="
if ! command -v java >/dev/null 2>&1 || ! java -version 2>&1 | grep -q "21\."; then
  echo "Installing OpenJDK 21..."
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y --no-install-recommends openjdk-21-jdk-headless unzip curl
fi

export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH

echo "Java Version:"
java -version
echo "Javac Version:"
javac -version

echo "=== PHASE 2: Android SDK Setup ==="
export ANDROID_HOME=/tmp/android-sdk
export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$PATH

if [ ! -d "$ANDROID_HOME/platforms/android-34" ] || [ ! -d "$ANDROID_HOME/platforms/android-35" ]; then
  echo "Setting up Android SDK in $ANDROID_HOME..."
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
  
  /tmp/android-sdk/cmdline-tools/latest/bin/sdkmanager "platforms;android-36" "platforms;android-35" "platforms;android-34" "build-tools;35.0.0" "platform-tools"
fi

echo "sdk.dir=/tmp/android-sdk" > android/local.properties

echo "=== PHASE 3: Generating Android Resources ==="
node scripts/generate-android-resources.js

echo "=== PHASE 4: Web Build & Capacitor Sync ==="
npm run build
npx cap sync android

echo "=== PHASE 5: Gradle Wrapper Download & Permission ==="
echo "Downloading valid gradle-wrapper.jar..."
curl -sSL -o android/gradle/wrapper/gradle-wrapper.jar https://raw.githubusercontent.com/gradle/gradle/v8.14.3/gradle/wrapper/gradle-wrapper.jar
chmod +x android/gradlew

echo "=== PHASE 6: Assemble Debug APK ==="
cd android
./gradlew clean
./gradlew assembleDebug

echo "=== PHASE 7: Assemble Release AAB ==="
./gradlew bundleRelease

echo "=== PHASE 8: Build Artifact Verification ==="
cd ..

DEBUG_APK=$(find android/app/build/outputs/apk/debug/ -name "*.apk" 2>/dev/null | head -n 1)
RELEASE_AAB=$(find android/app/build/outputs/bundle/release/ -name "*.aab" 2>/dev/null | head -n 1)

if [ -n "$DEBUG_APK" ] && [ -f "$DEBUG_APK" ]; then
  echo "DEBUG_APK_SUCCESS: $DEBUG_APK ($(du -h "$DEBUG_APK" | cut -f1))"
else
  echo "DEBUG_APK_FAILED"
  exit 1
fi

if [ -n "$RELEASE_AAB" ] && [ -f "$RELEASE_AAB" ]; then
  echo "RELEASE_AAB_SUCCESS: $RELEASE_AAB ($(du -h "$RELEASE_AAB" | cut -f1))"
else
  echo "RELEASE_AAB_FAILED"
  exit 1
fi

echo "ALL_BUILDS_COMPLETED_SUCCESSFULLY"
