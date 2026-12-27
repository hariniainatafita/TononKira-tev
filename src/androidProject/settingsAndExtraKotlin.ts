import type { AndroidProjectFile } from './types';

export const SETTINGS_AND_SIDEBAR_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/FolderEntity.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Room entity for Admin-created genre folders used to organize songs and instrumentals.',
    content: `package com.tonokira.voromahery.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "folders")
data class FolderEntity(
    @PrimaryKey val id: String,
    val name: String,
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/HistoryEntity.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Room entity recording recently played songs for the Tantara (History) screen.',
    content: `package com.tonokira.voromahery.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "history")
data class HistoryEntity(
    @PrimaryKey val songId: String,
    val playedAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/SettingsRepository.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'SharedPreferences-backed repository exposing AppSettings and sync logs as reactive StateFlows.',
    content: `package com.tonokira.voromahery.data

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject

data class SyncLogEntry(
    val timestampMs: Long,
    val outcome: String,
    val addedCount: Int = 0
)

data class AppSettings(
    val syncAuto: Boolean = true,
    val syncIntervalHours: Int = 12, // 0 = Tsy misy
    val syncWifiOnly: Boolean = true,
    val syncOnOpen: Boolean = true,
    val accentColor: String = ACCENT_LAVANDE,
    val themeMode: String = THEME_DARK,
    val lyricsFontSize: Float = 15f,
    val lyricsLineHeight: Float = 1.4f,
    val lyricsAutoScroll: Boolean = false,
    val keepScreenOn: Boolean = true,
    val animateButtons: Boolean = true,
    val autoNext: Boolean = true,
    val shuffleDefault: Boolean = false,
    val repeatMode: Int = 0, // 0 = OFF, 1 = ONE, 2 = ALL
    val playbackSpeed: Float = 1.0f,
    val sleepTimerDefault: Int = 0, // minutes, 0 = Tsy misy
    val notifNewSong: Boolean = true,
    val notifPlayback: Boolean = true
) {
    companion object {
        const val ACCENT_LAVANDE = "lavande"
        const val ACCENT_MAVOKELY = "mavokely"
        const val ACCENT_MAINTSO = "maintso"
        const val ACCENT_VOLAMENA = "volamena"

        const val THEME_DARK = "dark"
        const val THEME_AMOLED = "amoled"
        const val THEME_NIGHT_BLUE = "night_blue"
    }
}

class SettingsRepository(context: Context) {

    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences("tk_tev_settings", Context.MODE_PRIVATE)

    private val _settings = MutableStateFlow(loadSettings())
    val settings: StateFlow<AppSettings> = _settings.asStateFlow()

    private val _syncLogs = MutableStateFlow(loadSyncLogs())
    val syncLogs: StateFlow<List<SyncLogEntry>> = _syncLogs.asStateFlow()

    private val _lastRemoteVersion = MutableStateFlow(prefs.getInt(KEY_LAST_REMOTE_VERSION, 0))
    val lastRemoteVersion: StateFlow<Int> = _lastRemoteVersion.asStateFlow()

    private val _lastSyncSummary = MutableStateFlow(prefs.getString(KEY_LAST_SYNC_SUMMARY, "Tsy mbola nisy") ?: "Tsy mbola nisy")
    val lastSyncSummary: StateFlow<String> = _lastSyncSummary.asStateFlow()

    private fun loadSettings(): AppSettings {
        return AppSettings(
            syncAuto = prefs.getBoolean(KEY_SYNC_AUTO, true),
            syncIntervalHours = prefs.getInt(KEY_SYNC_INTERVAL, 12),
            syncWifiOnly = prefs.getBoolean(KEY_SYNC_WIFI_ONLY, true),
            syncOnOpen = prefs.getBoolean(KEY_SYNC_ON_OPEN, true),
            accentColor = prefs.getString(KEY_ACCENT_COLOR, AppSettings.ACCENT_LAVANDE) ?: AppSettings.ACCENT_LAVANDE,
            themeMode = prefs.getString(KEY_THEME_MODE, AppSettings.THEME_DARK) ?: AppSettings.THEME_DARK,
            lyricsFontSize = prefs.getFloat(KEY_LYRICS_FONT_SIZE, 15f).coerceIn(12f, 28f),
            lyricsLineHeight = prefs.getFloat(KEY_LYRICS_LINE_HEIGHT, 1.4f).coerceIn(1.0f, 2.0f),
            lyricsAutoScroll = prefs.getBoolean(KEY_LYRICS_AUTO_SCROLL, false),
            keepScreenOn = prefs.getBoolean(KEY_KEEP_SCREEN_ON, true),
            animateButtons = prefs.getBoolean(KEY_ANIMATE_BUTTONS, true),
            autoNext = prefs.getBoolean(KEY_AUTO_NEXT, true),
            shuffleDefault = prefs.getBoolean(KEY_SHUFFLE_DEFAULT, false),
            repeatMode = prefs.getInt(KEY_REPEAT_MODE, 0),
            playbackSpeed = prefs.getFloat(KEY_PLAYBACK_SPEED, 1.0f).coerceIn(0.5f, 2.0f),
            sleepTimerDefault = prefs.getInt(KEY_SLEEP_TIMER_DEFAULT, 0),
            notifNewSong = prefs.getBoolean(KEY_NOTIF_NEW_SONG, true),
            notifPlayback = prefs.getBoolean(KEY_NOTIF_PLAYBACK, true)
        )
    }

    fun update(transform: (AppSettings) -> AppSettings) {
        val next = transform(_settings.value)
        prefs.edit()
            .putBoolean(KEY_SYNC_AUTO, next.syncAuto)
            .putInt(KEY_SYNC_INTERVAL, next.syncIntervalHours)
            .putBoolean(KEY_SYNC_WIFI_ONLY, next.syncWifiOnly)
            .putBoolean(KEY_SYNC_ON_OPEN, next.syncOnOpen)
            .putString(KEY_ACCENT_COLOR, next.accentColor)
            .putString(KEY_THEME_MODE, next.themeMode)
            .putFloat(KEY_LYRICS_FONT_SIZE, next.lyricsFontSize)
            .putFloat(KEY_LYRICS_LINE_HEIGHT, next.lyricsLineHeight)
            .putBoolean(KEY_LYRICS_AUTO_SCROLL, next.lyricsAutoScroll)
            .putBoolean(KEY_KEEP_SCREEN_ON, next.keepScreenOn)
            .putBoolean(KEY_ANIMATE_BUTTONS, next.animateButtons)
            .putBoolean(KEY_AUTO_NEXT, next.autoNext)
            .putBoolean(KEY_SHUFFLE_DEFAULT, next.shuffleDefault)
            .putInt(KEY_REPEAT_MODE, next.repeatMode)
            .putFloat(KEY_PLAYBACK_SPEED, next.playbackSpeed)
            .putInt(KEY_SLEEP_TIMER_DEFAULT, next.sleepTimerDefault)
            .putBoolean(KEY_NOTIF_NEW_SONG, next.notifNewSong)
            .putBoolean(KEY_NOTIF_PLAYBACK, next.notifPlayback)
            .apply()
        _settings.value = next
    }

    fun recordSyncAttempt(outcome: String, addedCount: Int = 0, remoteVersion: Int? = null) {
        val updated = (listOf(SyncLogEntry(System.currentTimeMillis(), outcome, addedCount)) + _syncLogs.value).take(5)
        val arr = JSONArray()
        updated.forEach { entry ->
            arr.put(
                JSONObject().apply {
                    put("ts", entry.timestampMs)
                    put("outcome", entry.outcome)
                    put("added", entry.addedCount)
                }
            )
        }
        val editor = prefs.edit()
            .putString(KEY_SYNC_LOGS, arr.toString())
            .putString(KEY_LAST_SYNC_SUMMARY, outcome)
        if (remoteVersion != null) {
            editor.putInt(KEY_LAST_REMOTE_VERSION, remoteVersion)
            _lastRemoteVersion.value = remoteVersion
        }
        editor.apply()
        _syncLogs.value = updated
        _lastSyncSummary.value = outcome
    }

    private fun loadSyncLogs(): List<SyncLogEntry> {
        val raw = prefs.getString(KEY_SYNC_LOGS, null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.getJSONObject(i)
                    add(
                        SyncLogEntry(
                            timestampMs = obj.optLong("ts", 0L),
                            outcome = obj.optString("outcome", ""),
                            addedCount = obj.optInt("added", 0)
                        )
                    )
                }
            }
        }.getOrDefault(emptyList())
    }

    companion object {
        private const val KEY_SYNC_AUTO = "sync_auto"
        private const val KEY_SYNC_INTERVAL = "sync_interval"
        private const val KEY_SYNC_WIFI_ONLY = "sync_wifi_only"
        private const val KEY_SYNC_ON_OPEN = "sync_on_open"
        private const val KEY_ACCENT_COLOR = "accent_color"
        private const val KEY_THEME_MODE = "theme_mode"
        private const val KEY_LYRICS_FONT_SIZE = "lyrics_font_size"
        private const val KEY_LYRICS_LINE_HEIGHT = "lyrics_line_height"
        private const val KEY_LYRICS_AUTO_SCROLL = "lyrics_auto_scroll"
        private const val KEY_KEEP_SCREEN_ON = "keep_screen_on"
        private const val KEY_ANIMATE_BUTTONS = "animate_buttons"
        private const val KEY_AUTO_NEXT = "auto_next"
        private const val KEY_SHUFFLE_DEFAULT = "shuffle_default"
        private const val KEY_REPEAT_MODE = "repeat_mode"
        private const val KEY_PLAYBACK_SPEED = "playback_speed"
        private const val KEY_SLEEP_TIMER_DEFAULT = "sleep_timer_default"
        private const val KEY_NOTIF_NEW_SONG = "notif_new_song"
        private const val KEY_NOTIF_PLAYBACK = "notif_playback"
        private const val KEY_SYNC_LOGS = "sync_logs_json"
        private const val KEY_LAST_REMOTE_VERSION = "last_remote_version"
        private const val KEY_LAST_SYNC_SUMMARY = "last_sync_summary"

        fun formatRelativeTimeMg(timestampMs: Long): String {
            if (timestampMs <= 0L) return "Tsy mbola nisy"
            val diffMs = (System.currentTimeMillis() - timestampMs).coerceAtLeast(0L)
            val minutes = diffMs / (60L * 1000L)
            val hours = diffMs / (60L * 60L * 1000L)
            val days = diffMs / (24L * 60L * 60L * 1000L)
            return when {
                minutes < 1 -> "Vao teo"
                minutes < 60 -> "\$minutes min lasa"
                hours < 24 -> "\$hours ora lasa"
                days == 1L -> "omaly"
                else -> "\$days andro lasa"
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/components/AppSidebar.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Malagasy ModalDrawerSheet sidebar matching exact TK.TEV styling with no admin, share, or export links.',
    content: `package com.tonokira.voromahery.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Help
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.LibraryMusic
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.NewReleases
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Piano
import androidx.compose.material.icons.rounded.QueueMusic
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.data.SettingsRepository

private data class DrawerNavItem(
    val label: String,
    val route: String,
    val icon: ImageVector
)

private val primaryItems = listOf(
    DrawerNavItem("Hira rehetra", "main", Icons.Rounded.LibraryMusic),
    DrawerNavItem("Tianao", "favorites", Icons.Rounded.Favorite),
    DrawerNavItem("Vao haingana", "new", Icons.Rounded.NewReleases),
    DrawerNavItem("Instrumentale", "instrumentals", Icons.Rounded.Piano),
    DrawerNavItem("Mpihira", "artists", Icons.Rounded.Person),
    DrawerNavItem("Playlists", "playlists", Icons.Rounded.QueueMusic),
    DrawerNavItem("Tantara", "history", Icons.Rounded.History)
)

private val secondaryItems = listOf(
    DrawerNavItem("Synchronisation", "sync", Icons.Rounded.Sync),
    DrawerNavItem("Fandrindrana", "settings", Icons.Rounded.Settings),
    DrawerNavItem("Mombamomba", "about", Icons.Rounded.Info),
    DrawerNavItem("Fanampiana", "help", Icons.Rounded.Help)
)

@Composable
fun AppSidebarContent(
    currentRoute: String,
    songCount: Int,
    favoriteCount: Int,
    lastSyncAt: Long,
    onNavigate: (String) -> Unit
) {
    ModalDrawerSheet(
        drawerContainerColor = MaterialTheme.colorScheme.surface,
        drawerShape = RoundedCornerShape(topEnd = 24.dp, bottomEnd = 24.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxHeight()
                .verticalScroll(rememberScrollState())
        ) {
            // Drawer Header
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                MaterialTheme.colorScheme.surface
                            )
                        )
                    )
                    .padding(20.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(56.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(
                                Brush.linearGradient(
                                    colors = listOf(
                                        MaterialTheme.colorScheme.primary,
                                        MaterialTheme.colorScheme.secondary
                                    )
                                )
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.MusicNote,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(30.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column {
                        Text(
                            text = "Tonokira Tanora\\nElatry ny Voromahery",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface,
                            maxLines = 2
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "\$songCount hira • \$favoriteCount tianao",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            val itemColors = NavigationDrawerItemDefaults.colors(
                selectedContainerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f),
                selectedIconColor = MaterialTheme.colorScheme.primary,
                selectedTextColor = MaterialTheme.colorScheme.onSurface,
                unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                unselectedTextColor = MaterialTheme.colorScheme.onSurface
            )

            primaryItems.forEach { item ->
                val selected = currentRoute == item.route
                NavigationDrawerItem(
                    icon = { Icon(item.icon, contentDescription = null) },
                    label = { Text(item.label) },
                    selected = selected,
                    onClick = { onNavigate(item.route) },
                    shape = RoundedCornerShape(14.dp),
                    colors = itemColors,
                    modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding)
                )
            }

            HorizontalDivider(
                color = MaterialTheme.colorScheme.outline.copy(alpha = 0.3f),
                modifier = Modifier.padding(vertical = 8.dp, horizontal = 16.dp)
            )

            secondaryItems.forEach { item ->
                val selected = currentRoute == item.route
                NavigationDrawerItem(
                    icon = { Icon(item.icon, contentDescription = null) },
                    label = { Text(item.label) },
                    selected = selected,
                    onClick = { onNavigate(item.route) },
                    shape = RoundedCornerShape(14.dp),
                    colors = itemColors,
                    modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding)
                )
            }

            Spacer(modifier = Modifier.weight(1f))

            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "Sync farany: \${SettingsRepository.formatRelativeTimeMg(lastSyncAt)}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "Version \${BuildConfig.VERSION_NAME} (\${BuildConfig.VERSION_CODE})",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.alpha(0.7f)
                )
            }
        }
    }
}
`,
  },
];
