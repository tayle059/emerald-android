// Imports must be at the top
import org.gradle.api.tasks.Exec
import java.io.File

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.example.emerald"          // ← change if yours is different
    compileSdk = 34
    ndkVersion = "26.1.10909125"               // stable with llama.cpp on Android

    defaultConfig {
        applicationId = "com.example.emerald"  // ← change if needed
        minSdk = 28                            // ensures native build targets android-28
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        ndk {
            abiFilters.clear()
            abiFilters += listOf("arm64-v8a", "x86_64")
        }


        // Hook CMake (no extra arguments here)
        externalNativeBuild {
            cmake {
                cppFlags += ""
            }
        }
    }

    // Jetpack Compose
    buildFeatures { compose = true }

    // Java/Kotlin toolchains
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }

    // --- java-llama.cpp wiring ---
    val jllamaLib = rootProject.file("java-llama.cpp")

    // Point CMake to the submodule's CMakeLists.txt
    externalNativeBuild {
        cmake {
            path = jllamaLib.resolve("CMakeLists.txt")
            // If Studio complains about a specific CMake version, keep only the 'path' line.
            // version = "3.22.1"
        }
    }

    // Include the library’s Java sources so you can call LlamaModel from Kotlin
    sourceSets {
        getByName("main") {
            java.srcDir(jllamaLib.resolve("src/main/java"))
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug { isMinifyEnabled = false }
    }
}

// ---- Precompile java-llama.cpp helpers (OSInfo etc.) before CMake ----
val jllamaLibDir = rootProject.file("java-llama.cpp")

fun findMavenExecutable(): String {
    val isWindows = System.getProperty("os.name").lowercase().contains("windows")
    val exe = if (isWindows) "mvn.cmd" else "mvn"
    val candidates = listOfNotNull(
        System.getenv("MAVEN_HOME")?.let { "$it/bin/$exe" },
        System.getenv("M2_HOME")?.let { "$it/bin/$exe" },
        "C:/Tools/apache-maven-3.9.11/bin/$exe",
        "C:/Tools/apache-maven-3.9.11-bin/apache-maven-3.9.11/bin/$exe"
    )
    return candidates.firstOrNull { File(it).exists() } ?: exe
}

tasks.register<Exec>("compileJavaLlama") {
    // Skip if already compiled
    onlyIf { !jllamaLibDir.resolve("target/classes").exists() }
    workingDir(jllamaLibDir)
    commandLine(findMavenExecutable(), "-q", "-f", "pom.xml", "compile")
}

// Ensure all CMake "configure" tasks depend on the Java compile
tasks.matching { it.name.startsWith("configureCMake") }.configureEach {
    dependsOn("compileJavaLlama")
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.ui.test.junit4)

    debugImplementation(libs.androidx.ui.tooling)
    debugImplementation(libs.androidx.ui.test.manifest)
}
