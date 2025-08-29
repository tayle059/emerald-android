package com.example.emerald

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.File

class MainActivity : ComponentActivity() {

    private lateinit var bridge: LlamaBridge

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        bridge = LlamaBridge(applicationContext)

        setContent {
            MaterialTheme {
                AppUI(
                    onLoad = { path ->
                        io {
                            try {
                                bridge.load(File(path))
                                Log.i("jllama", "Model loaded from $path")
                            } catch (t: Throwable) {
                                Log.e("jllama", "load failed", t)
                            }
                        }
                    },
                    onGenerate = { prompt, maxTokens ->
                        io {
                            try {
                                val out = bridge.requestCompletionJson(prompt, maxTokens)
                                Log.i("jllama", "generation ok: $out")
                            } catch (t: Throwable) {
                                Log.e("jllama", "generation failed", t)
                            }
                        }
                    },
                    onUnload = {
                        io {
                            try {
                                bridge.unload()
                                Log.i("jllama", "model unloaded")
                            } catch (_: Throwable) {}
                        }
                    }
                )
            }
        }
    }
}

@Composable
private fun AppUI(
    onLoad: (String) -> Unit,
    onGenerate: (String, Int) -> Unit,
    onUnload: () -> Unit
) {
    var modelPath by remember { mutableStateOf("/sdcard/Download/model.gguf") }
    var prompt by remember { mutableStateOf("Hello!") }
    var maxTokens by remember { mutableStateOf(128) }

    Surface(modifier = Modifier.fillMaxSize()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {

            OutlinedTextField(
                value = modelPath,
                onValueChange = { modelPath = it },
                label = { Text("Model path (.gguf)") }
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onLoad(modelPath) }) { Text("Load model") }
                Button(onClick = onUnload) { Text("Unload") }
            }

            OutlinedTextField(
                value = prompt,
                onValueChange = { prompt = it },
                label = { Text("Prompt") }
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onGenerate(prompt, maxTokens) }) { Text("Generate") }
            }
        }
    }
}

/** Simple IO launcher (avoids lifecycleScope). */
private fun io(block: suspend () -> Unit) {
    CoroutineScope(Dispatchers.IO).launch { block() }
}
