#!/usr/bin/env bash
set -e

if ! command -v java >/dev/null 2>&1; then
  echo "Setting up OpenJDK 21..."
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

echo "=== VERIFYING JAVA ==="
java -version
javac -version

echo "=== VERIFYING ANDROID SDK PLATFORMS ==="
if [ ! -d "$ANDROID_HOME/platforms/android-35" ]; then
  echo "Installing Android SDK Platform 35 and Build Tools..."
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
  /tmp/android-sdk/cmdline-tools/latest/bin/sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools"
fi

echo "sdk.dir=/tmp/android-sdk" > android/local.properties

echo "=== CONFIRMING PLATFORM 35 EXISTS ==="
ls -la /tmp/android-sdk/platforms/android-35

echo "=== RUNNING GRADLE ASSEMBLE DEBUG ==="
cd android
./gradlew assembleDebug --no-daemon

echo "=== VERIFYING DEBUG APK FILE ==="
find app/build/outputs/apk -type f -name "*.apk" -ls
