package com.llama.cpp;

import java.io.File;

/**
 * Minimal JVM wrapper that llama.cpp JNI can attach to.
 * Method names match what many bindings expose: load / requestCompletionJson / delete.
 * LlamaBridge already knows to look for this class.
 */
public class LlamaModel {

    static {
        // Try a few common library names so we don't guess wrong
        UnsatisfiedLinkError last = null;
        String[] libs = {"jllama", "llama", "llamajni"};
        for (String lib : libs) {
            try {
                System.loadLibrary(lib);
                last = null;
                break;
            } catch (UnsatisfiedLinkError e) {
                last = e;
            }
        }
        if (last != null) throw last;
    }

    public LlamaModel() { }

    // Convenience overload
    public void load(File modelFile) {
        load(modelFile.getAbsolutePath(), 4096,
                Math.max(1, Runtime.getRuntime().availableProcessors() - 1),
                128);
    }

    // ---- Native entry points (implemented in your jni C++: jllama.cpp) ----
    public native void load(String modelPath, int nCtx, int nThreads, int batch);
    public native String requestCompletionJson(String prompt, int maxTokens);
    public native void delete();

    // Optional helpers for callers that expect these names
    public String generate(String prompt) { return requestCompletionJson(prompt, 128); }
    public void close() { delete(); }
}
