package com.example.emerald

import android.util.Log
import com.llama.cpp.LlamaModel
import java.io.File

/**
 * Simple bridge around the native-backed LlamaModel.
 * MainActivity calls these methods directly.
 */
object LlamaBridge {
    private const val TAG = "jllama"

    // Single model instance for the app lifetime
    private val model: LlamaModel by lazy {
        try {
            LlamaModel()
        } catch (t: Throwable) {
            Log.e(TAG, "Unable to create LlamaModel instance", t)
            throw IllegalStateException("Unable to create LlamaModel instance", t)
        }
    }

    /** Load a model file (e.g. /sdcard/Download/model.gguf). */
    fun load(modelFile: File) {
        try {
            model.load(modelFile)
            Log.i(TAG, "Model loaded: ${modelFile.absolutePath}")
        } catch (t: Throwable) {
            Log.e(TAG, "load failed", t)
            throw t
        }
    }

    /** Unload and free native resources. */
    fun unload() {
        try {
            model.unload()
            Log.i(TAG, "Model unloaded")
        } catch (t: Throwable) {
            Log.e(TAG, "unload failed", t)
        }
    }

    /**
     * Request a completion and get a JSON string back.
     * Your JNI stub currently echoes the prompt:
     *   {"ok":true,"text":"Echo: <prompt>","tokens":<maxTokens>}
     */
    fun requestCompletionJson(prompt: String, maxTokens: Int): String {
        return try {
            val json = model.requestCompletionJson(prompt, maxTokens)
            json ?: """{"ok":false,"error":"native returned null"}"""
        } catch (t: Throwable) {
            Log.e(TAG, "generation failed", t)
            """{"ok":false,"error":"${t.message ?: "exception"}"}"""
        }
    }
}
