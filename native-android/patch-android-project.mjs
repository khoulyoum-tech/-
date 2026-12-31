import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const SRC_MAIN = path.join(APP_DIR, 'src', 'main');
const PKG_PATH = path.join(SRC_MAIN, 'java', 'com', 'maalem', 'adhkar');
const NATIVE_DIR = path.join(ROOT, 'native-android');

if (!fs.existsSync(ANDROID_DIR)) {
  console.error('android/ directory not found. Run `npx cap add android` first.');
  process.exit(1);
}

// 1. Copy Kotlin sources & remove template MainActivity.java to prevent duplicate class error
fs.mkdirSync(PKG_PATH, { recursive: true });
const oldJavaMain = path.join(PKG_PATH, 'MainActivity.java');
if (fs.existsSync(oldJavaMain)) {
  fs.unlinkSync(oldJavaMain);
  console.log('Removed template MainActivity.java');
}

for (const file of [
  'AdhanAlarmScheduler.kt',
  'AdhanAlarmReceiver.kt',
  'AdhanForegroundService.kt',
  'BootReceiver.kt',
  'AdhanNativePlugin.kt',
  'MainActivity.kt',
]) {
  const src = path.join(NATIVE_DIR, file);
  const dst = path.join(PKG_PATH, file);
  fs.copyFileSync(src, dst);
  console.log(`Copied ${file}`);
}

// 2. Copy Arabic strings.xml
const valuesDir = path.join(SRC_MAIN, 'res', 'values');
fs.mkdirSync(valuesDir, { recursive: true });
fs.copyFileSync(path.join(NATIVE_DIR, 'strings.xml'), path.join(valuesDir, 'strings.xml'));
console.log('Updated res/values/strings.xml');

// 3. Copy Zad Al-Muslim app icon into mipmap folders + fix adaptive icon XML so it is never cropped
const iconSrc = path.join(ROOT, 'public', 'pwa-512x512.png');
const iconMaskableSrc = path.join(ROOT, 'public', 'pwa-maskable-512x512.png');
const fgSrc = fs.existsSync(iconMaskableSrc) ? iconMaskableSrc : iconSrc;
if (fs.existsSync(iconSrc)) {
  for (const density of ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi']) {
    const dir = path.join(SRC_MAIN, 'res', density);
    if (fs.existsSync(dir)) {
      fs.copyFileSync(iconSrc, path.join(dir, 'ic_launcher.png'));
      fs.copyFileSync(iconSrc, path.join(dir, 'ic_launcher_round.png'));
      fs.copyFileSync(fgSrc, path.join(dir, 'ic_launcher_foreground.png'));
    }
  }
  const anyDpiDir = path.join(SRC_MAIN, 'res', 'mipmap-anydpi-v26');
  fs.mkdirSync(anyDpiDir, { recursive: true });
  const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher.xml'), adaptiveIconXml);
  fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher_round.xml'), adaptiveIconXml);

  const colorsPath = path.join(valuesDir, 'ic_launcher_background.xml');
  fs.writeFileSync(
    colorsPath,
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A4E55</color>\n</resources>\n`
  );
  console.log('Applied Zad Al-Muslim launcher icons & adaptive icon XML');
}

// 4. Patch root android/build.gradle to include Kotlin Gradle plugin classpath
const rootGradlePath = path.join(ANDROID_DIR, 'build.gradle');
let rootGradle = fs.readFileSync(rootGradlePath, 'utf8');
if (!rootGradle.includes('ext.kotlin_version')) {
  rootGradle = rootGradle.replace(
    /buildscript\s*\{/,
    `buildscript {\n    ext.kotlin_version = '1.9.24'`
  );
}
if (!rootGradle.includes('kotlin-gradle-plugin')) {
  rootGradle = rootGradle.replace(
    /dependencies\s*\{/,
    `dependencies {\n        classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.24"`
  );
}
fs.writeFileSync(rootGradlePath, rootGradle);
console.log('Patched android/build.gradle with kotlin-gradle-plugin:1.9.24');

// 5. Patch android/app/build.gradle to apply kotlin-android + JVM target 17 + core-ktx + kotlin-bom
const appGradlePath = path.join(APP_DIR, 'build.gradle');
let appGradle = fs.readFileSync(appGradlePath, 'utf8');
if (!appGradle.includes("apply plugin: 'kotlin-android'") && !appGradle.includes('kotlin-android')) {
  appGradle = appGradle.replace(
    /apply plugin:\s*'com\.android\.application'/,
    `apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'`
  );
}
if (!appGradle.includes('kotlinOptions')) {
  const compileOptsBlock = appGradle.includes('compileOptions')
    ? ''
    : `\n    compileOptions {\n        sourceCompatibility JavaVersion.VERSION_17\n        targetCompatibility JavaVersion.VERSION_17\n    }`;
  appGradle = appGradle.replace(
    /android\s*\{/,
    `android {\n    kotlinOptions {\n        jvmTarget = '17'\n    }${compileOptsBlock}`
  );
}
if (!appGradle.includes('play-services-auth')) {
  appGradle = appGradle.replace(
    /dependencies\s*\{/,
    `dependencies {\n    implementation "com.google.android.gms:play-services-auth:21.2.0"`
  );
}
if (!appGradle.includes('androidx.core:core-ktx')) {
  appGradle = appGradle.replace(
    /dependencies\s*\{/,
    `dependencies {\n    implementation platform("org.jetbrains.kotlin:kotlin-bom:1.9.24")\n    implementation "androidx.core:core-ktx:1.13.1"`
  );
}
if (!appGradle.includes('resolutionStrategy')) {
  appGradle += `
configurations.all {
    resolutionStrategy {
        force 'androidx.core:core:1.13.1'
        force 'androidx.core:core-ktx:1.13.1'
        force 'org.jetbrains.kotlin:kotlin-stdlib:1.9.24'
        force 'org.jetbrains.kotlin:kotlin-stdlib-jdk7:1.9.24'
        force 'org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.9.24'
    }
}
`;
}
fs.writeFileSync(appGradlePath, appGradle);
console.log('Patched android/app/build.gradle for Kotlin 17 + kotlin-bom + core-ktx 1.13.1');

// 5b. Ensure Gradle has enough heap memory and AndroidX enabled
const gradlePropsPath = path.join(ANDROID_DIR, 'gradle.properties');
let gradleProps = fs.existsSync(gradlePropsPath) ? fs.readFileSync(gradlePropsPath, 'utf8') : '';
if (gradleProps.includes('org.gradle.jvmargs=')) {
  gradleProps = gradleProps.replace(
    /org\.gradle\.jvmargs=.*/,
    'org.gradle.jvmargs=-Xmx4g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8'
  );
} else {
  gradleProps += '\norg.gradle.jvmargs=-Xmx4g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8\n';
}
if (!gradleProps.includes('android.useAndroidX=')) {
  gradleProps += 'android.useAndroidX=true\n';
}
if (!gradleProps.includes('android.enableJetifier=')) {
  gradleProps += 'android.enableJetifier=true\n';
}
fs.writeFileSync(gradlePropsPath, gradleProps);
console.log('Updated android/gradle.properties with 4GB JVM heap');

// 5c. Ensure minSdkVersion is at least 24 (Android 7.0+) for modern PackageInstaller & STOP_FOREGROUND_REMOVE
const varsGradlePath = path.join(ANDROID_DIR, 'variables.gradle');
if (fs.existsSync(varsGradlePath)) {
  let varsGradle = fs.readFileSync(varsGradlePath, 'utf8');
  varsGradle = varsGradle.replace(/minSdkVersion\s*=\s*\d+/, 'minSdkVersion = 24');
  fs.writeFileSync(varsGradlePath, varsGradle);
  console.log('Set minSdkVersion = 24 in android/variables.gradle');
}

// 6. Patch AndroidManifest.xml with exact Adhan permissions, service, and receivers
const manifestPath = path.join(SRC_MAIN, 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.ACCESS_WIFI_STATE',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_BACKGROUND_LOCATION',
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.BLUETOOTH_CONNECT',
  'android.permission.CAMERA',
  'android.permission.READ_MEDIA_IMAGES',
  'android.permission.READ_MEDIA_AUDIO',
  'android.permission.READ_MEDIA_VIDEO',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.USE_EXACT_ALARM',
  'android.permission.SET_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  'android.permission.WAKE_LOCK',
  'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
  'android.permission.VIBRATE',
  'android.permission.USE_FULL_SCREEN_INTENT',
];

const missingPermsList = permissions
  .filter((perm) => !manifest.includes(`"${perm}"`))
  .map((perm) => `    <uses-permission android:name="${perm}" />`);

if (!manifest.includes('"android.permission.READ_EXTERNAL_STORAGE"')) {
  missingPermsList.push(
    '    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />'
  );
}
if (!manifest.includes('"android.permission.WRITE_EXTERNAL_STORAGE"')) {
  missingPermsList.push(
    '    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />'
  );
}

const missingPerms = missingPermsList.join('\n');

if (missingPerms) {
  if (manifest.includes('<application')) {
    manifest = manifest.replace('<application', `${missingPerms}\n\n    <application`);
  } else {
    manifest = manifest.replace('</manifest>', `\n${missingPerms}\n</manifest>`);
  }
}

if (!manifest.includes('AdhanForegroundService')) {
  const componentsXml = `
        <service
            android:name=".AdhanForegroundService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="mediaPlayback" />

        <receiver
            android:name=".AdhanAlarmReceiver"
            android:enabled="true"
            android:exported="false" />

        <receiver
            android:name=".BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
`;
  manifest = manifest.replace('</application>', `${componentsXml}\n    </application>`);
}

if (!manifest.includes('android:usesCleartextTraffic=')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:usesCleartextTraffic="true"\n        android:hardwareAccelerated="true"'
  );
}

if (!manifest.includes('android:windowSoftInputMode=')) {
  manifest = manifest.replace(
    '<activity',
    '<activity\n            android:windowSoftInputMode="adjustResize|stateHidden"'
  );
}

fs.writeFileSync(manifestPath, manifest);
console.log('Patched AndroidManifest.xml with exact Adhan permissions, keyboard resize, cleartext HLS & receivers');
