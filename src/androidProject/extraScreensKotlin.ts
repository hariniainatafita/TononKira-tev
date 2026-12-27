import type { AndroidProjectFile } from './types';

export const EXTRA_SCREENS_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/viewmodel/LibraryViewModel.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Coordinates user playlists, Admin-created genre folders, artists, and listening history.',
    content: `package com.tonokira.voromahery.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tonokira.voromahery.App
import com.tonokira.voromahery.data.FolderEntity
import com.tonokira.voromahery.data.HistoryEntity
import com.tonokira.voromahery.data.PlaylistEntity
import com.tonokira.voromahery.data.PlaylistSongCrossRef
import com.tonokira.voromahery.data.SongEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID

data class ArtistSummary(
    val name: String,
    val songCount: Int
)

data class HistoryItem(
    val song: SongEntity,
    val playedAt: Long
)

class LibraryViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as App
    private val dao = app.database.songDao()

    val allSongs: StateFlow<List<SongEntity>> = dao.getAll()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val folders: StateFlow<List<FolderEntity>> = dao.getFolders()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val playlists: StateFlow<List<PlaylistEntity>> = dao.getPlaylists()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allPlaylistRefs: StateFlow<List<PlaylistSongCrossRef>> = dao.getAllPlaylistRefs()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val artists: StateFlow<List<ArtistSummary>> = combine(allSongs) { arr ->
        val songs = arr[0]
        songs.groupBy { it.artist.ifBlank { "Tanora TEV" } }
            .map { (name, list) -> ArtistSummary(name, list.size) }
            .sortedBy { it.name.lowercase() }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val historyItems: StateFlow<List<HistoryItem>> = combine(
        dao.getHistory(),
        dao.getAll()
    ) { hist, songs ->
        val byId = songs.associateBy { it.id }
        hist.mapNotNull { h ->
            byId[h.songId]?.let { song -> HistoryItem(song, h.playedAt) }
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun songsInPlaylist(playlistId: String): Flow<List<SongEntity>> {
        return combine(dao.getPlaylistSongIds(playlistId), dao.getAll()) { ids, songs ->
            val idSet = ids.toSet()
            songs.filter { it.id in idSet }
        }
    }

    fun createPlaylist(name: String) {
        val clean = name.trim()
        if (clean.isEmpty()) return
        viewModelScope.launch {
            val entity = PlaylistEntity(
                id = "pl_" + UUID.randomUUID().toString().replace("-", "").take(10),
                name = clean
            )
            dao.upsertPlaylist(entity)
        }
    }

    fun deletePlaylist(playlistId: String) {
        viewModelScope.launch {
            dao.deletePlaylist(playlistId)
        }
    }

    fun addSongToPlaylist(playlistId: String, songId: String) {
        viewModelScope.launch {
            dao.addSongToPlaylist(PlaylistSongCrossRef(playlistId = playlistId, songId = songId))
        }
    }

    fun removeFromHistory(songId: String) {
        viewModelScope.launch {
            dao.deleteHistoryItem(songId)
        }
    }

    fun clearHistory() {
        viewModelScope.launch {
            dao.clearHistory()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/screens/SettingsScreen.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Full 6-section Malagasy Settings screen (Fandrindrana) with live theme/accent/lyrics previews, playback controls, and storage management.',
    content: `package com.tonokira.voromahery.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.DeleteForever
import androidx.compose.material.icons.rounded.FormatLineSpacing
import androidx.compose.material.icons.rounded.FormatSize
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.LibraryMusic
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.PhoneAndroid
import androidx.compose.material.icons.rounded.Policy
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Shuffle
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material.icons.rounded.Storage
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.data.AppSettings
import com.tonokira.voromahery.data.SettingsRepository
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.sync.SyncResult
import com.tonokira.voromahery.ui.viewmodel.MainViewModel

private data class AccentOption(
    val key: String,
    val label: String,
    val start: Color,
    val end: Color
)

private val accentOptions = listOf(
    AccentOption(AppSettings.ACCENT_LAVANDE, "Lavande", Color(0xFFB794F6), Color(0xFFF472B6)),
    AccentOption(AppSettings.ACCENT_MAVOKELY, "Mavokely", Color(0xFFF472B6), Color(0xFFFB7185)),
    AccentOption(AppSettings.ACCENT_MAINTSO, "Maintso", Color(0xFF34D399), Color(0xFF10B981)),
    AccentOption(AppSettings.ACCENT_VOLAMENA, "Volamena", Color(0xFFFBBF24), Color(0xFFF59E0B))
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    viewModel: MainViewModel,
    onBack: () -> Unit
) {
    val settings by viewModel.settings.collectAsStateWithLifecycle()
    val isRefreshing by viewModel.isRefreshing.collectAsStateWithLifecycle()
    val allSongs by viewModel.allSongs.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }

    var storageBytes by remember { mutableLongStateOf(viewModel.getLibraryStorageBytes()) }
    var showIntervalDialog by remember { mutableStateOf(false) }
    var showAccentSheet by remember { mutableStateOf(false) }
    var showThemeDialog by remember { mutableStateOf(false) }
    var showRepeatDialog by remember { mutableStateOf(false) }
    var showSpeedDialog by remember { mutableStateOf(false) }
    var showSleepSheet by remember { mutableStateOf(false) }
    var showClearFilesDialog by remember { mutableStateOf(false) }
    var showAboutDialog by remember { mutableStateOf(false) }
    var showPrivacyDialog by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        viewModel.syncEvents.collect { result ->
            storageBytes = viewModel.getLibraryStorageBytes()
            val msg = when (result) {
                is SyncResult.Downloaded -> if (result.count > 0) "\${result.count} hira vaovao" else "Efa nohavaozina"
                is SyncResult.AlreadyUpToDate -> "Efa nohavaozina"
                is SyncResult.NoInternet -> "Tsy misy internet"
                is SyncResult.Failed -> "Tsy misy internet"
            }
            snackbarHostState.showSnackbar(msg)
        }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            TopAppBar(
                title = { Text("Fandrindrana") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Hiverina")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    titleContentColor = MaterialTheme.colorScheme.onBackground,
                    navigationIconContentColor = MaterialTheme.colorScheme.onBackground
                )
            )
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(bottom = 32.dp)
        ) {
            // 2.1 SYNCHRONISATION
            item { SectionHeader("SYNCHRONISATION") }
            item {
                SettingsCard {
                    SwitchRow(
                        icon = Icons.Rounded.Sync,
                        title = "Sync automatique",
                        checked = settings.syncAuto,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(syncAuto = v) } }
                    )
                    RowDivider()
                    ValueRow(
                        icon = Icons.Rounded.Schedule,
                        title = "Intervalle de sync",
                        value = intervalLabel(settings.syncIntervalHours),
                        onClick = { showIntervalDialog = true }
                    )
                    RowDivider()
                    SwitchRow(
                        icon = Icons.Rounded.Wifi,
                        title = "Wi-Fi uniquement",
                        subtitle = "Aza misintona raha data finday",
                        checked = settings.syncWifiOnly,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(syncWifiOnly = v) } }
                    )
                    RowDivider()
                    SwitchRow(
                        icon = Icons.Rounded.Sync,
                        title = "Sync amin'ny fisokafana",
                        checked = settings.syncOnOpen,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(syncOnOpen = v) } }
                    )
                }
            }
            item { Spacer(Modifier.height(10.dp)) }
            item {
                SettingsCard {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable(enabled = !isRefreshing) { viewModel.refreshCatalog() }
                            .padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Sync,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(Modifier.width(14.dp))
                        Text(
                            text = "Sync ankehitriny",
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.weight(1f)
                        )
                        if (isRefreshing) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                strokeWidth = 2.dp,
                                color = MaterialTheme.colorScheme.primary
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.Sync,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                    }
                    RowDivider()
                    InfoRow(
                        icon = Icons.Rounded.Schedule,
                        title = "Sync farany",
                        value = SettingsRepository.formatRelativeTimeMg(viewModel.getLastSyncAt())
                    )
                    RowDivider()
                    InfoRow(
                        icon = Icons.Rounded.Storage,
                        title = "Espace utilisé",
                        value = formatMb(storageBytes)
                    )
                }
            }

            // 2.2 APARENCE
            item { SectionHeader("APARENCE") }
            item {
                SettingsCard {
                    val accent = accentOptions.firstOrNull { it.key == settings.accentColor } ?: accentOptions.first()
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showAccentSheet = true }
                            .padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Palette,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(Modifier.width(14.dp))
                        Text(
                            text = "Loko fototra",
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.weight(1f)
                        )
                        Box(
                            modifier = Modifier
                                .size(22.dp)
                                .clip(CircleShape)
                                .background(Brush.linearGradient(listOf(accent.start, accent.end)))
                        )
                        Spacer(Modifier.width(6.dp))
                        Icon(
                            Icons.Rounded.ChevronRight,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    RowDivider()
                    ValueRow(
                        icon = Icons.Rounded.Palette,
                        title = "Mise en page",
                        value = themeLabel(settings.themeMode),
                        onClick = { showThemeDialog = true }
                    )
                }
            }
            item { Spacer(Modifier.height(10.dp)) }
            item {
                SettingsCard {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Rounded.FormatSize,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(24.dp)
                            )
                            Spacer(Modifier.width(14.dp))
                            Text(
                                text = "Haben'ny tononkira",
                                style = MaterialTheme.typography.bodyLarge,
                                color = MaterialTheme.colorScheme.onSurface,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = "\${settings.lyricsFontSize.toInt()}sp",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        Slider(
                            value = settings.lyricsFontSize,
                            onValueChange = { v -> viewModel.updateSettings { it.copy(lyricsFontSize = v) } },
                            valueRange = 12f..28f,
                            steps = 15
                        )
                        Text(
                            text = "O! Elatry ny Voromahery, manidina ambony...",
                            fontSize = settings.lyricsFontSize.sp,
                            lineHeight = (settings.lyricsFontSize * settings.lyricsLineHeight).sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(bottom = 8.dp)
                        )
                    }
                    RowDivider()
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Rounded.FormatLineSpacing,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(24.dp)
                            )
                            Spacer(Modifier.width(14.dp))
                            Text(
                                text = "Elanelan'ny andalana",
                                style = MaterialTheme.typography.bodyLarge,
                                color = MaterialTheme.colorScheme.onSurface,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = String.format("%.1f", settings.lyricsLineHeight),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        Slider(
                            value = settings.lyricsLineHeight,
                            onValueChange = { v ->
                                val rounded = (v * 10f).toInt() / 10f
                                viewModel.updateSettings { it.copy(lyricsLineHeight = rounded) }
                            },
                            valueRange = 1.0f..2.0f,
                            steps = 9
                        )
                    }
                    RowDivider()
                    SwitchRow(
                        icon = Icons.Rounded.AutoAwesome,
                        title = "Auto-scroll tononkira",
                        checked = settings.lyricsAutoScroll,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(lyricsAutoScroll = v) } }
                    )
                }
            }
            item { Spacer(Modifier.height(10.dp)) }
            item {
                SettingsCard {
                    SwitchRow(
                        icon = Icons.Rounded.PhoneAndroid,
                        title = "Tsy maty ny écran",
                        subtitle = "Mandritra ny filalaovana hira",
                        checked = settings.keepScreenOn,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(keepScreenOn = v) } }
                    )
                    RowDivider()
                    SwitchRow(
                        icon = Icons.Rounded.AutoAwesome,
                        title = "Animer les boutons",
                        checked = settings.animateButtons,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(animateButtons = v) } }
                    )
                }
            }

            // 2.3 FANDRINDRANA NY FEON'NY HIRA
            item { SectionHeader("FANDRINDRANA NY FEON'NY HIRA") }
            item {
                SettingsCard {
                    SwitchRow(
                        icon = Icons.Rounded.SkipNext,
                        title = "Hira manaraka auto",
                        checked = settings.autoNext,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(autoNext = v) } }
                    )
                    RowDivider()
                    SwitchRow(
                        icon = Icons.Rounded.Shuffle,
                        title = "Shuffle",
                        checked = settings.shuffleDefault,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(shuffleDefault = v) } }
                    )
                    RowDivider()
                    ValueRow(
                        icon = Icons.Rounded.Repeat,
                        title = "Famerina",
                        value = repeatLabel(settings.repeatMode),
                        onClick = { showRepeatDialog = true }
                    )
                }
            }
            item { Spacer(Modifier.height(10.dp)) }
            item {
                SettingsCard {
                    ValueRow(
                        icon = Icons.Rounded.Speed,
                        title = "Hafainganana",
                        value = "\${settings.playbackSpeed}x",
                        onClick = { showSpeedDialog = true }
                    )
                    RowDivider()
                    ValueRow(
                        icon = Icons.Rounded.Timer,
                        title = "Timer de sommeil",
                        value = sleepLabel(settings.sleepTimerDefault),
                        onClick = { showSleepSheet = true }
                    )
                }
            }

            // 2.4 DATA
            item { SectionHeader("DATA") }
            item {
                SettingsCard {
                    InfoRow(
                        icon = Icons.Rounded.LibraryMusic,
                        title = "Tontalin'ny hira",
                        value = "\${allSongs.size} hira"
                    )
                    RowDivider()
                    InfoRow(
                        icon = Icons.Rounded.Storage,
                        title = "Haben'ny rakikira",
                        value = formatMb(storageBytes)
                    )
                    RowDivider()
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showClearFilesDialog = true }
                            .padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            Icons.Rounded.DeleteForever,
                            contentDescription = null,
                            tint = Color(0xFFF87171),
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(Modifier.width(14.dp))
                        Text(
                            text = "Vider les fichiers",
                            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Medium),
                            color = Color(0xFFF87171)
                        )
                    }
                }
            }

            // 2.5 FANAMPIANA (Notifications)
            item { SectionHeader("FANAMPIANA") }
            item {
                SettingsCard {
                    SwitchRow(
                        icon = Icons.Rounded.Notifications,
                        title = "Fampandrenesana hira vaovao",
                        checked = settings.notifNewSong,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(notifNewSong = v) } }
                    )
                    RowDivider()
                    SwitchRow(
                        icon = Icons.Rounded.Notifications,
                        title = "Fampandrenesana playback",
                        checked = settings.notifPlayback,
                        onCheckedChange = { v -> viewModel.updateSettings { it.copy(notifPlayback = v) } }
                    )
                }
            }

            // 2.6 MOMBAMOMBA
            item { SectionHeader("MOMBAMOMBA") }
            item {
                SettingsCard {
                    InfoRow(
                        icon = Icons.Rounded.Info,
                        title = "Anaran'ny application",
                        value = "TEV"
                    )
                    RowDivider()
                    InfoRow(
                        icon = Icons.Rounded.Info,
                        title = "Version",
                        value = "\${BuildConfig.VERSION_NAME} (build \${BuildConfig.VERSION_CODE})"
                    )
                    RowDivider()
                    ValueRow(
                        icon = Icons.Rounded.Info,
                        title = "Mombamomba",
                        value = "",
                        onClick = { showAboutDialog = true }
                    )
                    RowDivider()
                    ValueRow(
                        icon = Icons.Rounded.Policy,
                        title = "Fanamarinana ny lalàna",
                        value = "",
                        onClick = { showPrivacyDialog = true }
                    )
                }
            }
        }
    }

    if (showIntervalDialog) {
        OptionDialog(
            title = "Intervalle de sync",
            options = listOf(6 to "6 ora", 12 to "12 ora", 24 to "24 ora", 0 to "Tsy misy"),
            selected = settings.syncIntervalHours,
            onSelect = { hours ->
                viewModel.updateSettings { it.copy(syncIntervalHours = hours) }
                showIntervalDialog = false
            },
            onDismiss = { showIntervalDialog = false }
        )
    }

    if (showThemeDialog) {
        OptionDialog(
            title = "Mise en page",
            options = listOf(
                AppSettings.THEME_DARK to "Maizina",
                AppSettings.THEME_AMOLED to "Mainty tanteraka (AMOLED)",
                AppSettings.THEME_NIGHT_BLUE to "Bleu nuit"
            ),
            selected = settings.themeMode,
            onSelect = { mode ->
                viewModel.updateSettings { it.copy(themeMode = mode) }
                showThemeDialog = false
            },
            onDismiss = { showThemeDialog = false }
        )
    }

    if (showRepeatDialog) {
        OptionDialog(
            title = "Famerina",
            options = listOf(0 to "Tsy misy", 1 to "Hira iray", 2 to "Ny rehetra"),
            selected = settings.repeatMode,
            onSelect = { mode ->
                viewModel.updateSettings { it.copy(repeatMode = mode) }
                showRepeatDialog = false
            },
            onDismiss = { showRepeatDialog = false }
        )
    }

    if (showSpeedDialog) {
        OptionDialog(
            title = "Hafainganana",
            options = listOf(0.5f, 0.75f, 1.0f, 1.25f, 1.5f, 2.0f).map { it to "\${it}x" },
            selected = settings.playbackSpeed,
            onSelect = { speed ->
                viewModel.updateSettings { it.copy(playbackSpeed = speed) }
                PlayerHolder.setPlaybackSpeed(speed)
                showSpeedDialog = false
            },
            onDismiss = { showSpeedDialog = false }
        )
    }

    if (showAccentSheet) {
        ModalBottomSheet(
            onDismissRequest = { showAccentSheet = false },
            containerColor = MaterialTheme.colorScheme.surface
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    "Loko fototra",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(Modifier.height(16.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    accentOptions.forEach { opt ->
                        val isSelected = settings.accentColor == opt.key
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.clickable {
                                viewModel.updateSettings { it.copy(accentColor = opt.key) }
                                showAccentSheet = false
                            }
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(52.dp)
                                    .clip(CircleShape)
                                    .background(Brush.linearGradient(listOf(opt.start, opt.end)))
                                    .then(
                                        if (isSelected) Modifier.border(3.dp, Color.White, CircleShape)
                                        else Modifier
                                    )
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(
                                opt.label,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                Spacer(Modifier.height(24.dp))
            }
        }
    }

    if (showSleepSheet) {
        ModalBottomSheet(
            onDismissRequest = { showSleepSheet = false },
            containerColor = MaterialTheme.colorScheme.surface
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    "Timer de sommeil",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(Modifier.height(12.dp))
                listOf(0, 15, 30, 60).forEach { mins ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                viewModel.updateSettings { it.copy(sleepTimerDefault = mins) }
                                PlayerHolder.startSleepTimer(mins)
                                showSleepSheet = false
                            }
                            .padding(vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        RadioButton(selected = settings.sleepTimerDefault == mins, onClick = null)
                        Spacer(Modifier.width(10.dp))
                        Text(sleepLabel(mins), color = MaterialTheme.colorScheme.onSurface)
                    }
                }
                Spacer(Modifier.height(16.dp))
            }
        }
    }

    if (showClearFilesDialog) {
        AlertDialog(
            onDismissRequest = { showClearFilesDialog = false },
            title = { Text("Vider les fichiers") },
            text = {
                Text("Hamafa ny fichiers rehetra ve ianao? Tsy ho afaka milalao hira ianao mandra-pisync vaovao.")
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.clearDownloadedFilesAndResync()
                        storageBytes = viewModel.getLibraryStorageBytes()
                        showClearFilesDialog = false
                    }
                ) {
                    Text("Fafao", color = Color(0xFFF87171))
                }
            },
            dismissButton = {
                TextButton(onClick = { showClearFilesDialog = false }) {
                    Text("Tsia")
                }
            }
        )
    }

    if (showAboutDialog) {
        AlertDialog(
            onDismissRequest = { showAboutDialog = false },
            title = { Text("Tonokira Tanora Elatry ny Voromahery") },
            text = {
                Text(
                    "TANORA ELATRY NY VOROMAHERY (TEV) — Fiaram Ampangabe Tsinjony.\\n" +
                        "Teny filamatra: Manantanteraka aloha vao mitaraina.\\n\\n" +
                        "Application offline-first ho an'ny tononkira sy instrumentale."
                )
            },
            confirmButton = {
                TextButton(onClick = { showAboutDialog = false }) {
                    Text("Eny")
                }
            }
        )
    }

    if (showPrivacyDialog) {
        AlertDialog(
            onDismissRequest = { showPrivacyDialog = false },
            title = { Text("Fanamarinana ny lalàna") },
            text = {
                Text("Tsy manangona data ny application. Tsy misy analytics. Tsy misy doka. Voatahiry ao anaty findainao irery ny tianao sy ny fikirana.")
            },
            confirmButton = {
                TextButton(onClick = { showPrivacyDialog = false }) {
                    Text("Eny")
                }
            }
        )
    }
}

@Composable
private fun SectionHeader(title: String) {
    Text(
        text = title,
        style = MaterialTheme.typography.labelSmall.copy(
            fontWeight = FontWeight.Bold,
            letterSpacing = 1.sp
        ),
        color = MaterialTheme.colorScheme.primary,
        modifier = Modifier.padding(horizontal = 20.dp, vertical = 10.dp).padding(top = 12.dp)
    )
}

@Composable
private fun SettingsCard(content: @Composable () -> Unit) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface
    ) {
        Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)) {
            content()
        }
    }
}

@Composable
private fun RowDivider() {
    HorizontalDivider(
        color = MaterialTheme.colorScheme.outline.copy(alpha = 0.25f),
        modifier = Modifier.padding(vertical = 4.dp)
    )
}

@Composable
private fun SwitchRow(
    icon: ImageVector,
    title: String,
    subtitle: String? = null,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(24.dp))
        Spacer(Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurface)
            if (subtitle != null) {
                Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        Spacer(Modifier.width(8.dp))
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}

@Composable
private fun ValueRow(
    icon: ImageVector,
    title: String,
    value: String,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(24.dp))
        Spacer(Modifier.width(14.dp))
        Text(title, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.weight(1f))
        if (value.isNotBlank()) {
            Text(value, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.width(4.dp))
        }
        Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun InfoRow(
    icon: ImageVector,
    title: String,
    value: String
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(24.dp))
        Spacer(Modifier.width(14.dp))
        Text(title, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.weight(1f))
        Text(value, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun <T> OptionDialog(
    title: String,
    options: List<Pair<T, String>>,
    selected: T,
    onSelect: (T) -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = {
            Column {
                options.forEach { (value, label) ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onSelect(value) }
                            .padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        RadioButton(selected = value == selected, onClick = null)
                        Spacer(Modifier.width(8.dp))
                        Text(label)
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("Tsia") }
        }
    )
}

private fun intervalLabel(hours: Int): String = when (hours) {
    6 -> "6 ora"
    12 -> "12 ora"
    24 -> "24 ora"
    else -> "Tsy misy"
}

private fun themeLabel(mode: String): String = when (mode) {
    AppSettings.THEME_AMOLED -> "Mainty tanteraka"
    AppSettings.THEME_NIGHT_BLUE -> "Bleu nuit"
    else -> "Maizina"
}

private fun repeatLabel(mode: Int): String = when (mode) {
    1 -> "Hira iray"
    2 -> "Ny rehetra"
    else -> "Tsy misy"
}

private fun sleepLabel(mins: Int): String = if (mins <= 0) "Tsy misy" else "\$mins min"

private fun formatMb(bytes: Long): String {
    val mb = bytes / (1024f * 1024f)
    return String.format("%.1f MB", mb)
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/screens/AdditionalScreens.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Malagasy Artists, Playlists + Admin Genre Folders, History, Sync Dashboard, About (full TEV text), and Help FAQ screens.',
    content: `package com.tonokira.voromahery.ui.screens

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.QueueMusic
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.data.SettingsRepository
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.ui.components.SongCard
import com.tonokira.voromahery.ui.components.SongGradients
import com.tonokira.voromahery.ui.viewmodel.HistoryItem
import com.tonokira.voromahery.ui.viewmodel.LibraryViewModel
import com.tonokira.voromahery.ui.viewmodel.MainViewModel
import java.util.Calendar

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SimpleScreenScaffold(
    title: String,
    onBack: () -> Unit,
    actions: @Composable () -> Unit = {},
    floatingActionButton: @Composable () -> Unit = {},
    content: @Composable (PaddingValues) -> Unit
) {
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Hiverina")
                    }
                },
                actions = { actions() },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    titleContentColor = MaterialTheme.colorScheme.onBackground,
                    navigationIconContentColor = MaterialTheme.colorScheme.onBackground
                )
            )
        },
        floatingActionButton = floatingActionButton,
        content = content
    )
}

@Composable
fun ArtistsScreen(
    libraryViewModel: LibraryViewModel,
    onBack: () -> Unit,
    onOpenArtist: (String) -> Unit
) {
    val artists by libraryViewModel.artists.collectAsStateWithLifecycle()

    SimpleScreenScaffold(title = "Mpihira", onBack = onBack) { padding ->
        if (artists.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentAlignment = Alignment.Center
            ) {
                Text("Tsy mbola misy mpihira.", color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(artists, key = { it.name }) { artist ->
                    val g = SongGradients.forId(artist.name)
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.fillMaxWidth().clickable { onOpenArtist(artist.name) }
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(48.dp)
                                    .clip(CircleShape)
                                    .background(Brush.linearGradient(listOf(g.start, g.end))),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = artist.name.take(1).uppercase(),
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = Color.White
                                )
                            }
                            Spacer(Modifier.width(14.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    artist.name,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    "\${artist.songCount} hira",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PlaylistsScreen(
    libraryViewModel: LibraryViewModel,
    onBack: () -> Unit,
    onOpenPlaylist: (String) -> Unit,
    onOpenFolder: (String) -> Unit
) {
    val playlists by libraryViewModel.playlists.collectAsStateWithLifecycle()
    val folders by libraryViewModel.folders.collectAsStateWithLifecycle()
    val allSongs by libraryViewModel.allSongs.collectAsStateWithLifecycle()
    val refs by libraryViewModel.allPlaylistRefs.collectAsStateWithLifecycle()

    var showCreateDialog by remember { mutableStateOf(false) }
    var newPlaylistName by remember { mutableStateOf("") }

    SimpleScreenScaffold(
        title = "Playlists",
        onBack = onBack,
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showCreateDialog = true },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary
            ) {
                Icon(Icons.Rounded.Add, contentDescription = "Hamorona playlist")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (folders.isNotEmpty()) {
                item {
                    Text(
                        "DOSIE (GENRE)",
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                }
                items(folders, key = { "folder_" + it.id }) { folder ->
                    val count = allSongs.count { it.folderId == folder.id }
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.fillMaxWidth().clickable { onOpenFolder(folder.id) }
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(46.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.7f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Rounded.Folder, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            }
                            Spacer(Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(folder.name, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurface)
                                Text("\$count hira", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
                item { Spacer(Modifier.height(8.dp)) }
            }

            item {
                Text(
                    "PLAYLISTS",
                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.padding(bottom = 4.dp)
                )
            }

            if (playlists.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 32.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            "Tsy mbola misy playlist. Tsindrio ny + raha te-hamorona.",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                    }
                }
            } else {
                items(playlists, key = { it.id }) { pl ->
                    val count = refs.count { it.playlistId == pl.id }
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.fillMaxWidth().clickable { onOpenPlaylist(pl.id) }
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(46.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.6f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Rounded.QueueMusic, contentDescription = null, tint = MaterialTheme.colorScheme.secondary)
                            }
                            Spacer(Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(pl.name, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurface)
                                Text("\$count hira", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            IconButton(onClick = { libraryViewModel.deletePlaylist(pl.id) }) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = "Fafao", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showCreateDialog) {
        AlertDialog(
            onDismissRequest = { showCreateDialog = false },
            title = { Text("Playlist vaovao") },
            text = {
                OutlinedTextField(
                    value = newPlaylistName,
                    onValueChange = { newPlaylistName = it },
                    label = { Text("Anaran'ny playlist") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        libraryViewModel.createPlaylist(newPlaylistName)
                        newPlaylistName = ""
                        showCreateDialog = false
                    }
                ) { Text("Ampio") }
            },
            dismissButton = {
                TextButton(onClick = { showCreateDialog = false }) { Text("Tsia") }
            }
        )
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun HistoryScreen(
    libraryViewModel: LibraryViewModel,
    mainViewModel: MainViewModel,
    onBack: () -> Unit,
    onOpenPlayer: (String) -> Unit
) {
    val history by libraryViewModel.historyItems.collectAsStateWithLifecycle()
    val allSongs by mainViewModel.allSongs.collectAsStateWithLifecycle()
    val playback by PlayerHolder.state.collectAsStateWithLifecycle()
    val settings by mainViewModel.settings.collectAsStateWithLifecycle()
    var showClearDialog by remember { mutableStateOf(false) }
    var itemToRemove by remember { mutableStateOf<HistoryItem?>(null) }

    val grouped = remember(history) {
        history.groupBy { dayGroupLabel(it.playedAt) }
    }

    SimpleScreenScaffold(
        title = "Tantara",
        onBack = onBack,
        actions = {
            if (history.isNotEmpty()) {
                TextButton(onClick = { showClearDialog = true }) {
                    Text("Fafao daholo", color = MaterialTheme.colorScheme.secondary)
                }
            }
        }
    ) { padding ->
        if (history.isEmpty()) {
            Column(
                modifier = Modifier.fillMaxSize().padding(padding).padding(32.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(Icons.Rounded.History, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(56.dp))
                Spacer(Modifier.height(12.dp))
                Text("Tsy mbola misy tantara.", color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                grouped.forEach { (label, groupItems) ->
                    item {
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.padding(top = 8.dp, bottom = 2.dp)
                        )
                    }
                    items(groupItems, key = { it.song.id }) { item ->
                        Box(
                            modifier = Modifier.combinedClickable(
                                onClick = {
                                    PlayerHolder.playSong(item.song, allSongs)
                                    onOpenPlayer(item.song.id)
                                },
                                onLongClick = { itemToRemove = item }
                            )
                        ) {
                            SongCard(
                                song = item.song,
                                isCurrentSong = playback.currentSong?.id == item.song.id,
                                isPlaying = playback.isPlaying && playback.currentSong?.id == item.song.id,
                                animateButtons = settings.animateButtons,
                                onCardClick = {
                                    PlayerHolder.playSong(item.song, allSongs)
                                    onOpenPlayer(item.song.id)
                                },
                                onPlayClick = { PlayerHolder.playSong(item.song, allSongs) },
                                onLongClick = { itemToRemove = item }
                            )
                        }
                    }
                }
            }
        }
    }

    if (showClearDialog) {
        AlertDialog(
            onDismissRequest = { showClearDialog = false },
            title = { Text("Hamafa ny tantara?") },
            text = { Text("Hofafana avokoa ny lisitry ny hira vao nohenoina.") },
            confirmButton = {
                TextButton(onClick = {
                    libraryViewModel.clearHistory()
                    showClearDialog = false
                }) { Text("Fafao", color = MaterialTheme.colorScheme.secondary) }
            },
            dismissButton = {
                TextButton(onClick = { showClearDialog = false }) { Text("Tsia") }
            }
        )
    }

    itemToRemove?.let { target ->
        AlertDialog(
            onDismissRequest = { itemToRemove = null },
            title = { Text("Hanesorina?") },
            text = { Text("Hanesorina amin'ny tantara ve ity hira ity?") },
            confirmButton = {
                TextButton(onClick = {
                    libraryViewModel.removeFromHistory(target.song.id)
                    itemToRemove = null
                }) { Text("Eny") }
            },
            dismissButton = {
                TextButton(onClick = { itemToRemove = null }) { Text("Tsia") }
            }
        )
    }
}

@Composable
fun SyncScreen(
    mainViewModel: MainViewModel,
    onBack: () -> Unit
) {
    val isRefreshing by mainViewModel.isRefreshing.collectAsStateWithLifecycle()
    val syncLogs by mainViewModel.syncLogs.collectAsStateWithLifecycle()
    val remoteVersion by mainViewModel.lastRemoteVersion.collectAsStateWithLifecycle()
    val lastSummary by mainViewModel.lastSyncSummary.collectAsStateWithLifecycle()

    SimpleScreenScaffold(title = "Synchronisation", onBack = onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(20.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("Sync farany", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            SettingsRepository.formatRelativeTimeMg(mainViewModel.getLastSyncAt()),
                            style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(lastSummary, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
                        Spacer(Modifier.height(16.dp))
                        Button(
                            onClick = { mainViewModel.refreshCatalog() },
                            enabled = !isRefreshing,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = MaterialTheme.colorScheme.primaryContainer,
                                contentColor = MaterialTheme.colorScheme.onPrimaryContainer
                            ),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            if (isRefreshing) {
                                CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                            } else {
                                Icon(Icons.Rounded.Sync, contentDescription = null)
                                Spacer(Modifier.width(8.dp))
                                Text("Sync ankehitriny")
                            }
                        }
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Local", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("v\${mainViewModel.getContentVersion()}", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onSurface)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Remote", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("v\$remoteVersion", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
                        }
                    }
                }
            }

            item {
                Text(
                    "TANTARAN'NY SYNC",
                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }

            if (syncLogs.isEmpty()) {
                item {
                    Text("Tsy mbola nisy sync.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else {
                items(syncLogs) { log ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(log.outcome, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.weight(1f))
                            Text(
                                SettingsRepository.formatRelativeTimeMg(log.timestampMs),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun AboutScreen(onBack: () -> Unit) {
    SimpleScreenScaffold(title = "Mombamomba", onBack = onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            item {
                Box(
                    modifier = Modifier
                        .size(84.dp)
                        .clip(RoundedCornerShape(24.dp))
                        .background(
                            Brush.linearGradient(
                                listOf(MaterialTheme.colorScheme.primary, MaterialTheme.colorScheme.secondary)
                            )
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Rounded.MusicNote, contentDescription = null, tint = Color.White, modifier = Modifier.size(44.dp))
                }
                Spacer(Modifier.height(12.dp))
                Text(
                    "Tonokira Tanora Elatry ny Voromahery",
                    style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.onBackground,
                    textAlign = TextAlign.Center
                )
                Text(
                    "Version \${BuildConfig.VERSION_NAME} (build \${BuildConfig.VERSION_CODE})",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            item {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(
                            "Filazana mombamomba ny Tanora Elatry ny Voromahery — Fiaram Ampangabe Tsinjony",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            "Ny Tanora dia sampam-panompoana na fikambanana iray najoron’i Jesosy sy ny mpaminany eto amin’ny fiangonana ara-pilazantsara izay ratsana iray afaka manao ireo asa rehetra tandrify azy eto amin’ny fiangonana, arahana fitsipika izay ifampifehezan’ny fikambanana izay efa nifanekena tamin’i Jesosy tompo hatramin’ny nihoerenan’ny asa mandrak’androany.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Ka amin’ny maha fikambanana azy dia manana ny sata mifehy azy ny Tanora Ara-pilazantsara, izay ahitana ireo rafitra rehetra napetraka hatrany ampiandohana, izay taritin’ireo mpiandraikitra isatsokajiny, dia ny tonia sy ny tonia lefitra ny tanora, ao anatin’izany ireo mpikambana tsirairay avy izay samy manana ny anjara andraikitra ao amin’ny fikambanana toy ny Chef de Section sy ny chef de groupe, eo ihany koa ny mpiandraikitra ny resaka fiodinambola ao amin’ny fikambanana ka ahitana ny Mpitambola na Tresorier sy ny Mpitantsoratra na ny Secretaire.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Mitazona ny anjara toerana goavana ny tanora eo amin’ny asa fanompoana ka mandray anjara voalohany amin’ny asa fitoriana filazantsara Ankalamanjana, ny porte porte, eo ihany koa ny fitoriana ankira izay atao antsehatra amin’ny alalan’ny fitetezamparitra sy eto antoerana, izay atao isaky ny fotoana voatendry anaovana izany.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Ny fikambanana Tanora Ara-pilazantsara eto Ampangabe Tsinjony dia misalotra ny anarana nomen’i Jesosy Tompo azy hoe: TANORA ELATRY NY VOROMAHERY (TEV). Izay ahitana mpikambana miisa 25 isa, ny mpikambana tsirairay dia manana ny antontantaratasy manamarina ny maha tanora Fiaram Ampangabe Tsinjony azy, izay manamora ny fanarahamaso ny ara-panahin’izy ireo eo anivon’ny asa fanompoana atao.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Ny Tanora dia tsy maintsy manantateraka vavaka sy fifadiankanina indrai-mandeha isam-bolana farafahakeliny mba entina hanaovana ny asa sy hitahirizana ny fanahin’ireo mpikambana tsirairay, ary koa manao ny asa fifankatiavana isambolana koa mba ho fandraisana anjara amin’ny asa fanorenana sy ho fanampiana ny caisse tanora.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Manantanteraka fivoriana masina isaky ny Sabotsy ny tanora mba entina hitaizana ny fanahy sy anaovana ireo formation na fihofanana rehetra mifanaraka amin’ireo tanjona tiana tsatsarina amin’ny fanopoana. Hita sy tonga ihany koa amin’ny fivoriana atao amin’ny andavanandro toy ny Fivoriambavaka amin’ny androny avy, ka izany rehetra izany dia voaramaso amin’ny alalan’ny carnet maha mpikambana ahitana ny fandraisana ireo fotoana nahatongavana isampotoana avy, eo ihany koa ny badge maha tanora mba anamorana ny fahafantarana ny maha tanora raha sendra misy ny fotoana mivoaka ivelan’ny vakiparitra mba hisorohana amin’ireo mety ho karazana endrika mety hisian’ny hosoka sy ny fihazampanahy.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Mandray anjara feno amin’ny asa fanorenana atao eto anivon’ny fiangonana anefa ny tanora ka tompon’andraikitra feno amin’izany asa izany.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Teny Filamatra : « Manantanteraka aloha vao mitaraina »",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.secondary
                        )
                        Text(
                            "Izay hanaporofoina ny fahavononana amin’ny asa rehetra atao, miezaka ihany koa anefa ny hikaroka ny hevitra rehetra hampandrosoana ny asa ho voninahitr’i Jesosy. Sady vonona hanaraka ny fandrosoana mifanaraka amin’ny fenitry ny fanahy takian’i Jesosy Tompo.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Credit", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
                        Text("Tanora Elatry ny Voromahery (TEV) · 2026", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
                        Text(
                            "Tsy manangona data ianao. Tsy misy analytics. Tsy misy doka.",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun HelpScreen(onBack: () -> Unit) {
    val faqs = listOf(
        "Ahoana no mampiasa ny application?" to "Tsindrio fotsiny ny hira iray eo amin'ny lisitra dia misokatra avy hatrany ny tononkira miaraka amin'ny feon'ny instrumentale. Afaka manindry ny kisary Play eo amin'ny karatra koa ianao raha te-hihaino avy hatrany.",
        "Ahoana no mampiditra hira vaovao?" to "Tsindrio ny bokotra Synchronisation (na ny kisary ↻ eo ambony) rehefa misy internet dia ho azo avy hatrany ny hira sy instrumentale vaovao.",
        "Tsy misy internet aho, afaka milalao ve?" to "Eny! Rehefa voatahiry ao anaty findainao ny hira sy ny instrumentale dia mandeha 100% tsy mila internet intsony.",
        "Ahoana no manisy tianao?" to "Sokafy ny hira iray dia tsindrio ny kisary fo eo ambony havanana. Hita ao amin'ny fizarana Tianao avy eo ny lisitra rehetra.",
        "Ahoana no manamboatra playlist?" to "Sokafy ny menu havia (☰) dia midira ao amin'ny Playlists, tsindrio ny bokotra + raha hamorona playlist vaovao. Tsindrio elaela ny hira iray eo amin'ny lisitra raha hampiditra azy ao anaty playlist."
    )

    SimpleScreenScaffold(title = "Fanampiana", onBack = onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(faqs) { (q, a) ->
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(q, style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold), color = MaterialTheme.colorScheme.primary)
                        Spacer(Modifier.height(6.dp))
                        Text(a, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
                    }
                }
            }
        }
    }
}

private fun dayGroupLabel(timestampMs: Long): String {
    val nowCal = Calendar.getInstance()
    val cal = Calendar.getInstance().apply { timeInMillis = timestampMs }
    val sameYear = nowCal.get(Calendar.YEAR) == cal.get(Calendar.YEAR)
    val dayDiff = if (sameYear) nowCal.get(Calendar.DAY_OF_YEAR) - cal.get(Calendar.DAY_OF_YEAR) else 99
    return when {
        dayDiff == 0 -> "Androany"
        dayDiff == 1 -> "Omaly"
        dayDiff in 2..7 -> "Ity herinandro ity"
        else -> "Taloha"
    }
}
`,
  },
];
