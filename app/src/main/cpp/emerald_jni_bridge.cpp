#include <jni.h>
#include <string>
#include <android/log.h>

#define LOGI(...) __android_log_print(ANDROID_LOG_INFO,  "jllama", __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, "jllama", __VA_ARGS__)

static std::string jstringToUtf8(JNIEnv* env, jstring js) {
    if (!js) return {};
    const char* utf = env->GetStringUTFChars(js, nullptr);
    std::string out = utf ? utf : "";
    if (utf) env->ReleaseStringUTFChars(js, utf);
    return out;
}

// void com.llama.cpp.LlamaModel.load(File modelFile)
extern "C"
JNIEXPORT void JNICALL
Java_com_llama_cpp_LlamaModel_load(JNIEnv* env, jobject /*thiz*/, jobject fileObj) {
    if (fileObj) {
        jclass fileClz = env->GetObjectClass(fileObj);
        jmethodID mid  = env->GetMethodID(fileClz, "getAbsolutePath", "()Ljava/lang/String;");
        jstring jpath  = (jstring) env->CallObjectMethod(fileObj, mid);
        std::string path = jstringToUtf8(env, jpath);
        LOGI("Stub load() called with: %s", path.c_str());
    } else {
        LOGI("Stub load() called with: (null)");
    }
}

// void com.llama.cpp.LlamaModel.unload()
extern "C"
JNIEXPORT void JNICALL
Java_com_llama_cpp_LlamaModel_unload(JNIEnv* /*env*/, jobject /*thiz*/) {
    LOGI("Stub unload() called");
}

// String com.llama.cpp.LlamaModel.requestCompletionJson(String prompt, int maxTokens)
extern "C"
JNIEXPORT jstring JNICALL
Java_com_llama_cpp_LlamaModel_requestCompletionJson(JNIEnv* env, jobject /*thiz*/,
                                                    jstring jprompt, jint maxTokens) {
    std::string prompt = jstringToUtf8(env, jprompt);
    LOGI("Stub requestCompletionJson() prompt='%s' maxTokens=%d", prompt.c_str(), (int)maxTokens);

    std::string json =
        std::string("{\"ok\":true,")
        + "\"text\":\"Echo: " + prompt + "\","
        + "\"tokens\":" + std::to_string((int)maxTokens) + "}";

    return env->NewStringUTF(json.c_str());
}
