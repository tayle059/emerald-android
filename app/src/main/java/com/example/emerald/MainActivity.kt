package com.example.emerald

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Divider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.File

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            MaterialTheme {
                AppUI()
            }
        }
    }
}

@Composable
private fun AppUI() {
    val scope = rememberCoroutineScope()

    var modelPath by remember { mutableStateOf("") }
    var prompt by remember { mutableStateOf("Write a short haiku about emeralds.") }
    var maxTokensFloat by remember { mutableStateOf(64f) } // slider backing state
    val maxTokens = maxTokensFloat.toInt()                 // recomputed each recomposition

    var output by remember { mutableStateOf("") }
    var status by remember { mutableStateOf("Idle") }
    var isLoaded by remember { mutableStateOf(false) }
    var isBusy by remember { mutableStateOf(false) }

    val logTag = "EmeraldUI"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = "Emerald • Local LLM Test Bench",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold
        )

        // MODEL PATH
        OutlinedTextField(
            value = modelPath,
            onValueChange = { modelPath = it },
            label = { Text("Model file path (.gguf)") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
                enabled = !isBusy && modelPath.isNotBlank(),
                onClick = {
                    scope.launch(Dispatchers.IO) {
                        try {
                            status = "Loading model..."
                            val file = File(modelPath) // Option A: pass a File to LlamaBridge
                            LlamaBridge.load(file)
                            isLoaded = true
                            status = "Model loaded"
                            Log.i(logTag, "Model loaded from: ${file.absolutePath}")
                        } catch (t: Throwable) {
                            isLoaded = false
                            status = "Load failed: ${t.message}"
                            output = "Load failed:\n${t.stackTraceToString()}"
                            Log.e(logTag, "Load failed", t)
                        }
                    }
                }
            ) { Text("Load") }

            Button(
                enabled = !isBusy && isLoaded,
                onClick = {
                    scope.launch(Dispatchers.IO) {
                        try {
                            status = "Unloading model..."
                            LlamaBridge.unload()
                            isLoaded = false
                            status = "Model unloaded"
                            Log.i(logTag, "Model unloaded")
                        } catch (t: Throwable) {
                            status = "Unload failed: ${t.message}"
                            output = "Unload failed:\n${t.stackTraceToString()}"
                            Log.e(logTag, "Unload failed", t)
                        }
                    }
                }
            ) { Text("Unload") }
        }

        Divider()

        // PROMPT
        OutlinedTextField(
            value = prompt,
            onValueChange = { prompt = it },
            label = { Text("Prompt") },
            minLines = 3,
            modifier = Modifier.fillMaxWidth()
        )

        // TOKENS SLIDER
        Column {
            Text("Max tokens: $maxTokens")
            Slider(
                value = maxTokensFloat,
                onValueChange = { maxTokensFloat = it },
                valueRange = 16f..512f,
                steps = 512 / 16 - 2, // 16..512 by 16s
                enabled = !isBusy,
                colors = SliderDefaults.colors()
            )
        }

        // GENERATE
        Button(
            enabled = isLoaded && !isBusy && prompt.isNotBlank(),
            onClick = {
                scope.launch(Dispatchers.IO) {
                    isBusy = true
                    status = "Generating..."
                    try {
                        val json = LlamaBridge.requestCompletionJson(prompt, maxTokens)
                        output = json
                        status = "Done"
                        Log.i(logTag, "Generation ok")
                    } catch (t: Throwable) {
                        output = "Generation failed:\n${t.stackTraceToString()}"
                        status = "Generation failed: ${t.message}"
                        Log.e(logTag, "Generation failed", t)
                    } finally {
                        isBusy = false
                    }
                }
            }
        ) { Text(if (isBusy) "Working..." else "Generate") }

        // STATUS
        Text("Status: $status", fontWeight = FontWeight.SemiBold)

        // OUTPUT
        Text("Output", style = MaterialTheme.typography.titleMedium)
        SelectionContainer {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 160.dp)
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .padding(12.dp)
            ) {
                Text(output.ifBlank { "— no output yet —" })
            }
        }

        Spacer(Modifier.height(24.dp))
    }
}
