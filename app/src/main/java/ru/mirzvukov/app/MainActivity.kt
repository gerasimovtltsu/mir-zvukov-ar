package ru.mirzvukov.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

private val lessons = listOf(
    "Занятие 1 · Звуки и животные", "Занятие 2 · Слон, лев, зебра",
    "Занятие 3 · Лебедь, олень, верблюд", "Занятие 4 · Животные и насекомые",
    "Занятие 5 · Лось и жук", "Занятие 6 · Животные",
    "Занятие 7 · Тим и Том", "Занятие 8 · Коза",
    "Занятие 9 · Предметы", "Занятие 10 · Корова и воздушный шар",
    "Занятие 11 · Лиса и мышь", "Занятие 12 · Животные и птицы",
    "Занятие 13 · Кубокот", "Занятие 14 · Животные",
    "Занятие 15 · Животные", "Занятие 16 · Жук и цветок",
    "Занятие 17 · Животные", "Занятие 18 · Животные",
    "Занятие 19 · Сердце", "Занятие 20 · Пространство"
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MirZvukovApp() }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MirZvukovApp() {
    var selected by remember { mutableStateOf<String?>(null) }
    MaterialTheme {
        Scaffold(topBar = { TopAppBar(title = { Text("Мир звуков") }) }) { padding ->
            if (selected == null) {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    item { Text("Интерактивная книга для педагога и ребёнка", style = MaterialTheme.typography.titleMedium) }
                    items(lessons) { lesson ->
                        ElevatedCard(onClick = { selected = lesson }, modifier = Modifier.fillMaxWidth()) {
                            Text(lesson, modifier = Modifier.padding(18.dp), style = MaterialTheme.typography.bodyLarge)
                        }
                    }
                }
            } else {
                Column(
                    modifier = Modifier.fillMaxSize().padding(padding).padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Text(selected!!, style = MaterialTheme.typography.headlineSmall)
                    Text("Здесь будет содержание занятия из методических материалов диссертации.")
                    Text("Речевое задание", style = MaterialTheme.typography.titleMedium)
                    Button(onClick = { /* audio player will be connected in the next stage */ }) { Text("Прослушать образец") }
                    Text("Попросите ребёнка произнести звук или слово. Педагог самостоятельно оценивает ответ.")
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = {}) { Text("Верно") }
                        OutlinedButton(onClick = {}) { Text("Нужна помощь") }
                    }
                    OutlinedButton(onClick = { selected = null }) { Text("К списку занятий") }
                    Spacer(Modifier.weight(1f))
                    Text("Нативная Android-версия · AR и аудио подключаются следующими этапами",
                        style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}
