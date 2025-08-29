package com.llama.cpp;

import java.io.File;

/**
 * Thin Java wrapper whose native methods are implemented via JNI
 * in app/src/main/cpp/emerald_jni_bridge.cpp.
 *
 * Expected JNI symbols:
 *  - Java_com_llama_cpp_LlamaModel_load
 *  - Java_com_llama_cpp_LlamaModel_unload
 *  - Java_com_llama_cpp_LlamaModel_requestCompletionJson
 */
public class LlamaModel {

    // Loads libjllama.so from your APK's packaged native libs.
    static {
        System.loadLibrary("jllama");
    }

    /** Required public no-arg constructor (used by reflection). */
    public LlamaModel() {}

    /** Load a model from a file on device (e.g. /sdcard/Download/model.gguf). */
    public native void load(File modelFile);

    /** Release any native resources. */
    public native void unload();

    /**
     * Request a completion and return a JSON string:
     *   {"ok":true, "text":"...", "tokens":123}
     */
    public native String requestCompletionJson(String prompt, int maxTokens);
}
