import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

// Thu muc game web dong goi vao assets/. build-apk.ps1 truyen -PsnugWebDir=<ban sao www>,
// mo truc tiep bang Android Studio thi dung thu muc goc du an.
val webDir: String = providers.gradleProperty("snugWebDir").orNull ?: "../../.."
val appVersionCode: Int = providers.gradleProperty("versionCode").orNull?.toIntOrNull() ?: 1
val appVersionName: String = providers.gradleProperty("versionName").orNull ?: "1.0"
// Khoa ky release: <thu muc build>/keystore.properties (storeFile, storePassword, keyAlias, keyPassword)
val keystorePropsFile = rootProject.file("../keystore.properties")

android {
    namespace = "com.lanh.snugnook"
    compileSdk {
        version = release(36)
    }

    defaultConfig {
        // Ten goi tren Google Play. DOI TRUOC KHI PHAT HANH neu muon; da len Play thi khong doi duoc nua.
        applicationId = "com.NaGameStudio.SnugNook"
        minSdk = 24
        targetSdk = 36
        versionCode = appVersionCode
        versionName = appVersionName
    }

    sourceSets {
        getByName("main") {
            assets.srcDirs(webDir)
        }
    }
    androidResources {
        ignoreAssetsPatterns.addAll(listOf("!.git", "!.gitignore", "!.github", "!.claude", "!*.md", "!apk", "!*.bat"))
    }

    signingConfigs {
        if (keystorePropsFile.exists()) {
            val kp = Properties().apply { keystorePropsFile.inputStream().use { load(it) } }
            create("release") {
                storeFile = rootProject.file("../" + kp.getProperty("storeFile"))
                storePassword = kp.getProperty("storePassword")
                keyAlias = kp.getProperty("keyAlias")
                keyPassword = kp.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            if (keystorePropsFile.exists()) signingConfig = signingConfigs.getByName("release")
            // Khong bat R8: app chi la vo WebView, tat de tranh loi luc chay ban release.
            optimization {
                enable = false
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.webkit)

    // Quang cao: LevelPlay (ironSource) + adapter Unity Ads (da kem Unity Ads SDK)
    implementation(libs.levelplay.sdk)
    implementation(libs.levelplay.unityads.adapter)
    // AdMob chay qua LevelPlay. admob-adapter 5.18.0 da kem Google Mobile Ads Next-Gen SDK (ads-mobile-sdk);
    // KHONG them play-services-ads (hai SDK AdMob khong chay chung duoc).
    implementation(libs.levelplay.admob.adapter)
    implementation(libs.play.services.appset)
    implementation(libs.play.services.ads.identifier)
    implementation(libs.play.services.basement)
    // Google Play Billing: mua "Xoa quang cao"
    implementation(libs.billing)
}
