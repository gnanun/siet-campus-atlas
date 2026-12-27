# SIET Android source

Open this folder as a Gradle project in Android Studio. Use JDK 17, Android SDK 35 and a Gradle distribution compatible with Android Gradle Plugin 8.7.3, for example Gradle 8.9. The Gradle wrapper and build dependencies are not bundled. Keep the extracted folder layout. The stageAtlas task copies the root index.html into the Android assets. To rebuild that page run npm ci and npm run build at the repository root.

With Gradle installed, run `gradle :app:assembleDebug` here. The expected output is app/build/outputs/apk/debug/app-debug.apk. The WebView uses a local HTTPS asset origin with permission prompts for geolocation and video. This wrapper serves the standalone edition. A shared deployment is separate.

No Android SDK, Gradle build or phone was available during this run. Test permission changes, lifecycle, camera, compass, rotation, sharing, file import/export and GPS on physical devices. System share, voice search and blob downloads may require native integration on some Android WebViews. Use Chrome for the full browser workflow. Do not distribute a debug build as a signed release.
