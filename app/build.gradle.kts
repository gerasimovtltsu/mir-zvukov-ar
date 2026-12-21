import org.gradle.api.tasks.Sync

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "ru.mirzvukov.app"
    compileSdk = 35
    defaultConfig {
        applicationId = "ru.mirzvukov.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 3
        versionName = "0.2.0"
    }
    buildFeatures { compose = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

val packageWebBook by tasks.registering(Sync::class) {
    from(rootProject.projectDir) {
        include("*.html", "*.js", "*.css", "*.json", "*.webmanifest", "*.svg", "*.png", "*.jpg", "*.jpeg", "*.webp", "*.mp3", "*.wav", "*.ogg")
        include("audio/**", "cards/**", "vendor/**", "images/**", "models/**", "fonts/**")
        exclude("app/**", ".github/**", "build/**", ".gradle/**")
    }
    into(layout.buildDirectory.dir("generated/webAssets"))
}
tasks.named("preBuild").configure { dependsOn(packageWebBook) }
android.sourceSets.getByName("main").assets.srcDir(packageWebBook)

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
