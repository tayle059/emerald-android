package com.example.emerald

import android.content.Context
import android.util.Log
import java.io.File
import java.lang.reflect.Modifier

/**
 * Reflection wrapper around a LlamaModel binding.
 * Tries multiple class names and creation patterns, incl. Context/Application constructors.
 */
class LlamaBridge(private val appContext: Context) {

    companion object { private const val TAG = "jllama" }

    private val model: Any by lazy { obtainModelInstance() }

    // ---------------- Public API ----------------

    fun load(modelFile: File) {
        val c = model.javaClass
        val tried = mutableListOf<String>()
        val candidates = c.methods.filter { it.name in setOf("load", "loadModel", "open", "initModel") }

        for (m in candidates) {
            try {
                val p = m.parameterTypes
                m.isAccessible = true
                when {
                    p.size == 1 && p[0] == File::class.java -> { m.invoke(model, modelFile); return }
                    p.size == 1 && p[0] == String::class.java -> { m.invoke(model, modelFile.absolutePath); return }
                }
            } catch (t: Throwable) {
                tried += "${m.name}(${m.parameterTypes.joinToString { it.simpleName }}) -> ${t.message}"
            }
        }

        throw IllegalStateException("Could not call a load-like method on ${c.name}. Tried: ${tried.joinToString(" | ")}")
    }

    fun requestCompletionJson(prompt: String, maxTokens: Int = 128): String {
        val c = model.javaClass
        val tried = mutableListOf<String>()
        val names = setOf("requestCompletionJson", "completionJson", "generate", "complete", "inference")

        for (m in c.methods) {
            if (m.name !in names) continue
            try {
                val p = m.parameterTypes
                m.isAccessible = true
                val res: Any? = when {
                    p.size == 1 && p[0] == String::class.java -> m.invoke(model, prompt)
                    p.size == 2 && p[0] == String::class.java &&
                            (p[1] == Int::class.java || p[1] == Integer.TYPE) -> m.invoke(model, prompt, maxTokens)
                    else -> null
                }
                if (res != null) return res.toString()
            } catch (t: Throwable) {
                tried += "${m.name}(${m.parameterTypes.joinToString { it.simpleName }}) -> ${t.message}"
            }
        }

        throw IllegalStateException("No generation method found on ${c.name}. Tried: ${tried.joinToString(" | ")}")
    }

    fun unload() {
        val c = model.javaClass
        for (m in c.methods) {
            if (m.name in setOf("delete", "close", "unload", "dispose")) {
                try {
                    m.isAccessible = true
                    m.invoke(model)
                    return
                } catch (_: Throwable) { /* try next */ }
            }
        }
    }

    // -------------- Instance resolution --------------

    private fun obtainModelInstance(): Any {
        val errors = mutableListOf<String>()
        val classNames = listOf(
            "com.llama.cpp.LlamaModel",
            "org.llama.cpp.LlamaModel",
            "com.github.ggerganov.llama.LlamaModel",
            "com.github.jllama.LlamaModel",
            "ai.llama.LlamaModel",
            "LlamaModel"
        )

        for (cn in classNames) {
            val clazz = try {
                Class.forName(cn, true, appContext.classLoader)
            } catch (t: Throwable) {
                errors += "$cn: ${t.javaClass.simpleName}: ${t.message}"
                null
            } ?: continue

            Log.i(TAG, "Found LlamaModel class: $cn")

            // 1) Kotlin object-like singleton field
            try {
                val f = clazz.getField("INSTANCE")
                f.isAccessible = true
                val inst = f.get(null)
                if (inst != null) { Log.i(TAG, "Using $cn.INSTANCE"); return inst }
            } catch (_: Throwable) {}

            // 2) Static getInstance / instance / get (0 or 1 arg)
            val getNames = setOf("getInstance", "instance", "get")
            val getters = clazz.methods.filter { it.name in getNames }.sortedBy { it.parameterCount }
            for (m in getters) {
                try {
                    m.isAccessible = true
                    val types = m.parameterTypes
                    val inst: Any? = when {
                        types.isEmpty() -> m.invoke(null)
                        types.size == 1 && types[0] == Context::class.java -> m.invoke(null, appContext)
                        types.size == 1 && types[0] == android.app.Application::class.java ->
                            m.invoke(null, appContext.applicationContext)
                        else -> null
                    }
                    if (inst != null) { Log.i(TAG, "Using $cn.${m.name}(...)"); return inst }
                } catch (_: Throwable) {}
            }

            // 3) Static factories
            val factoryNames = setOf("create", "init", "initialize", "newInstance", "build", "builder")
            val factories = clazz.methods.filter { it.name in factoryNames && (it.modifiers and Modifier.STATIC) != 0 }
            for (m in factories) {
                try {
                    m.isAccessible = true
                    val types = m.parameterTypes
                    val inst: Any? = when {
                        types.isEmpty() -> m.invoke(null)
                        types.size == 1 && types[0] == Context::class.java -> m.invoke(null, appContext)
                        types.size == 1 && types[0] == android.app.Application::class.java ->
                            m.invoke(null, appContext.applicationContext)
                        else -> null
                    }
                    if (inst != null) { Log.i(TAG, "Using $cn.${m.name}(...) static factory"); return inst }
                } catch (_: Throwable) {}
            }

            // 4) Constructors: (), (Context), (Application)
            for (ctor in clazz.declaredConstructors) {
                try {
                    ctor.isAccessible = true
                    val types = ctor.parameterTypes
                    val inst: Any? = when {
                        types.isEmpty() -> ctor.newInstance()
                        types.size == 1 && types[0] == Context::class.java -> ctor.newInstance(appContext)
                        types.size == 1 && types[0] == android.app.Application::class.java ->
                            ctor.newInstance(appContext.applicationContext)
                        else -> null
                    }
                    if (inst != null) {
                        Log.i(TAG, "Using $cn constructor ${types.joinToString { it.simpleName }}")
                        return inst
                    }
                } catch (_: Throwable) {}
            }

            errors += "$cn: no usable INSTANCE/getInstance/factory/ctor"
        }

        throw IllegalStateException(
            "Unable to obtain LlamaModel instance. Tried classes: ${errors.joinToString(" | ")}"
        )
    }
}
