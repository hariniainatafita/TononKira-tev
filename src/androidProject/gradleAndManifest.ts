import type { AndroidProjectFile } from './types';

export const GRADLE_AND_MANIFEST_FILES: AndroidProjectFile[] = [
  {
    path: '.gitignore',
    category: 'Gradle & Config',
    language: 'text',
    summary: 'Prevents committing secrets, gradle.properties, keystores, and build artifacts.',
    content: `*.iml
.gradle
/local.properties
/.idea
.DS_Store
/build
/captures
.externalNativeBuild
.cxx
local.properties

# IMPORTANT: keep admin hash and repo overrides out of git
gradle.properties
*.jks
*.keystore
keystore.properties
`,
  },
  {
    path: '.github/workflows/build-apk.yml',
    category: 'Gradle & Config',
    language: 'text',
    summary: 'GitHub Actions workflow that automatically builds and uploads app-debug.apk without needing Android Studio locally.',
    content: `name: Build APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build-debug-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Android SDK
        run: |
          SDK_DIR="\${ANDROID_HOME:-\$ANDROID_SDK_ROOT}"
          SDK_MANAGER="\$(command -v sdkmanager || echo "\${SDK_DIR}/cmdline-tools/latest/bin/sdkmanager")"
          echo "Using SDK: \${SDK_DIR}"
          echo "Using sdkmanager: \${SDK_MANAGER}"
          (yes || true) | "\${SDK_MANAGER}" --licenses > /dev/null
          "\${SDK_MANAGER}" "platform-tools" "build-tools;34.0.0" "platforms;android-34"
          echo "sdk.dir=\${SDK_DIR}" > local.properties

      - name: Set up Gradle 8.9
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Prepare gradle.properties
        env:
          ADMIN_PASSWORD: \${{ secrets.ADMIN_PASSWORD }}
          ADMIN_PASSWORD_HASH: \${{ secrets.ADMIN_PASSWORD_HASH }}
        run: |
          if [ -z "\${ADMIN_PASSWORD_HASH}" ] && [ -n "\${ADMIN_PASSWORD}" ]; then
            ADMIN_PASSWORD_HASH="\$(printf '%s' "\${ADMIN_PASSWORD}" | sha256sum | awk '{print \$1}')"
          fi
          if [ ! -f gradle.properties ]; then
            cat <<EOF > gradle.properties
          org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
          android.useAndroidX=true
          kotlin.code.style=official
          android.nonTransitiveRClass=true
          ADMIN_PASSWORD_HASH=\${ADMIN_PASSWORD_HASH}
          CONTENT_BASE_URL=https://cdn.jsdelivr.net/gh/hariniainatafita/tonokira-content@main
          GITHUB_REPO=hariniainatafita/tonokira-content
          EOF
          fi

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: TononKira-TEV-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`,
  },
  {
    path: 'settings.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summary: 'Configures plugin management, dependency repositories, and root project name.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "TononKiraTEV"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summary: 'Top-level Gradle build file declaring AGP 8.7.2, Kotlin 2.0.21, Compose, and KSP.',
    content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.27" apply false
}
`,
  },
  {
    path: 'gradle.properties.template',
    category: 'Gradle & Config',
    language: 'properties',
    summary: 'Copy to gradle.properties and replace placeholders before building.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true

# Admin SHA-256 password hash (generate with: printf "yourPassword" | sha256sum)
ADMIN_PASSWORD_HASH=REPLACE_WITH_SHA256_HEX_OF_ADMIN_PASSWORD

# Content CDN base URL (no trailing slash required)
CONTENT_BASE_URL=https://cdn.jsdelivr.net/gh/hariniainatafita/tonokira-content@main

# GitHub repository in owner/repo format for Admin Contents API uploads
GITHUB_REPO=hariniainatafita/tonokira-content
`,
  },
  {
    path: 'app/build.gradle.kts',
    category: 'Gradle & Config',
    language: 'kotlin',
    summary: 'App module configuration with Compose, BuildConfig injection, Room KSP, Media3, WorkManager, and Security Crypto.',
    content: `import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

val gradleProps = Properties().apply {
    val propsFile = rootProject.file("gradle.properties")
    if (propsFile.exists()) {
        propsFile.inputStream().use { load(it) }
    }
}

fun prop(key: String, fallback: String): String {
    val raw = project.findProperty(key)?.toString()
        ?: gradleProps.getProperty(key)
        ?: fallback
    return raw.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"")
}

android {
    namespace = "com.tonokira.voromahery"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.tonokira.voromahery"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        buildConfigField(
            "String",
            "ADMIN_PASSWORD_HASH",
            "\\"\${prop("ADMIN_PASSWORD_HASH", "")}\\""
        )
        buildConfigField(
            "String",
            "CONTENT_BASE_URL",
            "\\"\${prop("CONTENT_BASE_URL", "https://cdn.jsdelivr.net/gh/hariniainatafita/tonokira-content@main")}\\""
        )
        buildConfigField(
            "String",
            "GITHUB_REPO",
            "\\"\${prop("GITHUB_REPO", "hariniainatafita/tonokira-content")}\\""
        )
        buildConfigField(
            "String",
            "GITHUB_API_BASE",
            "\\"https://api.github.com\\""
        )
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")
    implementation(composeBom)
    androidTestImplementation(composeBom)

    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.6")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.6")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.6")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.navigation:navigation-compose:2.8.3")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Room persistence
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:\$roomVersion")
    implementation("androidx.room:room-ktx:\$roomVersion")
    ksp("androidx.room:room-compiler:\$roomVersion")

    // Background sync
    implementation("androidx.work:work-runtime-ktx:2.9.1")

    // Media3 ExoPlayer & MediaSessionService
    val media3Version = "1.4.1"
    implementation("androidx.media3:media3-exoplayer:\$media3Version")
    implementation("androidx.media3:media3-session:\$media3Version")

    // Networking & coroutines
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // Encrypted storage for Admin GitHub PAT
    implementation("androidx.security:security-crypto:1.1.0-alpha06")

    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    category: 'Gradle & Config',
    language: 'text',
    summary: 'ProGuard keep rules for Room entities, Media3 session, and BuildConfig.',
    content: `-keepattributes *Annotation*, Signature
-keepclassmembers class com.tonokira.voromahery.data.** { *; }
-keep class androidx.media3.** { *; }
-dontwarn okhttp3.**
-dontwarn okio.**
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summary: 'Permissions, application flags (no backup, no cleartext), MainActivity, and PlaybackService.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:name=".App"
        android:allowBackup="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@drawable/tk_tev_emblem"
        android:label="@string/app_name"
        android:roundIcon="@drawable/tk_tev_emblem"
        android:supportsRtl="true"
        android:theme="@style/Theme.Tonokira"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".playback.PlaybackService"
            android:exported="true"
            android:foregroundServiceType="mediaPlayback">
            <intent-filter>
                <action android:name="androidx.media3.session.MediaSessionService" />
            </intent-filter>
        </service>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summary: 'Malagasy UI labels and TK.TEV / TononKira TEV display names.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">TononKira TEV</string>
    <string name="app_short_name">TK.TEV</string>
    <string name="app_full_title">Tonokira Tanora Elatry ny Voromahery</string>
    <string name="header_title">TONONKIRA</string>
    <string name="header_subtitle">Hira sy instrumentale Malagasy</string>
    <string name="search_hint">Hitady hira...</string>
    <string name="songs_count">%1$d hira</string>
    <string name="filter_all">Rehetra</string>
    <string name="filter_favorites">Ankafizina</string>
    <string name="filter_new">Vaovao</string>
    <string name="filter_instrumental">Instrumentale</string>
    <string name="badge_lyrics_inst">Tononkira + Instrumentale</string>
    <string name="lyrics_header">TONONKIRA</string>
    <string name="lyrics_empty">Tsy misy tononkira ho an\\'ity hira ity.</string>
    <string name="empty_search">Tsy nahitana hira mifanaraka.</string>
    <string name="seeding_title">Manomana ny hira...</string>
    <string name="seeding_subtitle">TK.TEV · Tonokira Tanora Elatry ny Voromahery</string>
    <string name="sync_up_to_date">Efa nohavaozina</string>
    <string name="sync_downloaded">%1$d hira vaovao</string>
    <string name="sync_no_internet">Tsy misy internet</string>
    <string name="settings_title">Fikirana</string>
    <string name="settings_wifi_only">Wi-Fi ihany ny fanavaozana</string>
    <string name="settings_wifi_desc">Aza misintona hira vaovao raha mampiasa data finday</string>
    <string name="settings_clear_cache">Hamafa ny tahiry tsy ilaina</string>
    <string name="settings_cache_cleared">Voafafa ny tahiry vonjimaika</string>
    <string name="settings_about">Mombamomba ny TK.TEV</string>
    <string name="admin_wrong_password">Diso ny tenimiafina</string>
    <string name="cd_emblem">TK.TEV TononKira TEV emblem</string>
    <string name="cd_back">Hiverina</string>
    <string name="cd_play">Alefaso</string>
    <string name="cd_pause">Ajanony</string>
    <string name="cd_next">Manaraka</string>
    <string name="cd_prev">Teo aloha</string>
    <string name="cd_favorite">Ankafizina</string>
    <string name="cd_sync">Havaozy ny hira</string>
    <string name="cd_settings">Fikirana</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summary: 'Dark edge-to-edge theme without legacy action bar.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Tonokira" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#0F0F19</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/xml/backup_rules.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summary: 'Excludes seeded media files and encrypted preferences from cloud backup.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <exclude domain="file" path="songs/" />
    <exclude domain="file" path="instrumentals/" />
    <exclude domain="sharedpref" path="tk_tev_admin_secure.xml" />
</full-backup-content>
`,
  },
  {
    path: 'app/src/main/res/xml/data_extraction_rules.xml',
    category: 'Manifest & Resources',
    language: 'xml',
    summary: 'Android 12+ data extraction rules excluding seeded media files and encrypted admin preferences.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="file" path="songs/" />
        <exclude domain="file" path="instrumentals/" />
        <exclude domain="sharedpref" path="tk_tev_admin_secure.xml" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="file" path="songs/" />
        <exclude domain="file" path="instrumentals/" />
        <exclude domain="sharedpref" path="tk_tev_admin_secure.xml" />
    </device-transfer>
</data-extraction-rules>
`,
  },
  {
    path: 'app/src/main/assets/manifest.json',
    category: 'Assets & Docs',
    language: 'json',
    summary: 'Initial bundled song manifest seeded into Room on first launch.',
    content: `{
  "schema_version": 1,
  "content_version": 12,
  "updated_at": "2025-01-15T10:00:00Z",
  "songs": [
    {
      "id": "hira_elatra_01",
      "title": "Elatry ny Voromahery",
      "artist": "Tanora TEV",
      "lyrics_file": "songs/hira_elatra_01.txt",
      "inst_file": "instrumentals/hira_elatra_01_inst.mp3",
      "lyrics_sha256": "4f8d2b1c9a6e3f7041c2b8d5e9a3f1c7b2e4d6a8c0f1e3b5d7a9c1e3f5b7d9a1",
      "inst_sha256": "9c1a7e5b3d2f8a4c6e0b9d1f3a5c7e9b2d4f6a8c0e1b3d5f7a9c2e4b6d8f0a2c",
      "size_bytes": 3456789
    },
    {
      "id": "hira_tanora_02",
      "title": "Mitsangàna Ry Tanora",
      "artist": "Antoko Mpihira TEV",
      "lyrics_file": "songs/hira_tanora_02.txt",
      "inst_file": "instrumentals/hira_tanora_02_inst.mp3",
      "lyrics_sha256": "7a2c4e6f8b0d1a3c5e7f9b1d3a5c7e9f0b2d4a6c8e0f2b4d6a8c0e2f4b6d8a0c",
      "inst_sha256": "2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f6a8c0e2b4d",
      "size_bytes": 3892140
    }
  ]
}
`,
  },
  {
    path: 'app/src/main/assets/songs/hira_elatra_01.txt',
    category: 'Assets & Docs',
    language: 'text',
    summary: 'Sample bundled lyrics file copied to filesDir on first launch.',
    content: `Andininy 1
Raha tonga ny rivo-mahery,
Ka reraka ny fanahinao,
Tadidio fa tsy irery ianao,
Misy elatra manandratra anao.

Fiverenany
O! Elatry ny Voromahery,
Manidina ambony tsy mihena,
Ao amin'ny hazavana mahery,
No misy hery sy fandresena.

Andininy 2
Aoka tsy hisy olona hanao
Tsinontsinona ny hatanoranao,
Fa aoka ho fianarana ianao
Amin'ny fitiavana sy finoana.
`,
  },
  {
    path: 'app/src/main/assets/songs/hira_tanora_02.txt',
    category: 'Assets & Docs',
    language: 'text',
    summary: 'Second sample bundled lyrics file.',
    content: `Andininy 1
Mitsangàna ry tanora mandroso,
Ento am-po ny fanantenana,
Aza matahotra ny ho avy maizina,
Fa mamiratra ny maraina vaovao.

Fiverenany
Indreto izahay vonona hiasa,
Hitory fiadanana sy fifaliana,
Amin'ny feo iray sy fo miray,
Hanome voninahitra mandrakizay.
`,
  },
];
