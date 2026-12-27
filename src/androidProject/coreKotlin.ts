import type { AndroidProjectFile } from './types';

export const CORE_KOTLIN_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/tonokira/voromahery/App.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Application subclass initializing database/repository and scheduling periodic WorkManager sync.',
    content: `package com.tonokira.voromahery

import android.app.Application
import com.tonokira.voromahery.data.AppDatabase
import com.tonokira.voromahery.data.Prefs
import com.tonokira.voromahery.data.SettingsRepository
import com.tonokira.voromahery.data.SongRepository
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.sync.SyncManager
import com.tonokira.voromahery.sync.SyncWorker

class App : Application() {

    lateinit var prefs: Prefs
        private set

    lateinit var settingsRepository: SettingsRepository
        private set

    lateinit var database: AppDatabase
        private set

    lateinit var repository: SongRepository
        private set

    lateinit var syncManager: SyncManager
        private set

    override fun onCreate() {
        super.onCreate()
        prefs = Prefs(this)
        settingsRepository = SettingsRepository(this)
        database = AppDatabase.getInstance(this)
        repository = SongRepository(this, database.songDao(), prefs)
        syncManager = SyncManager(this, database.songDao(), prefs, settingsRepository)
        PlayerHolder.attach(database.songDao(), settingsRepository)

        val currentSettings = settingsRepository.settings.value
        SyncWorker.schedulePeriodic(
            context = this,
            enabled = currentSettings.syncAuto,
            intervalHours = currentSettings.syncIntervalHours,
            wifiOnly = currentSettings.syncWifiOnly
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/MainActivity.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Single-activity Compose host with edge-to-edge display and notification permission request on Android 13+.',
    content: `package com.tonokira.voromahery

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.ui.AppNav
import com.tonokira.voromahery.ui.theme.TonokiraTheme

class MainActivity : ComponentActivity() {

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { /* Playback continues even if notification permission is declined. */ }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val app = application as App
        PlayerHolder.connect(applicationContext)
        requestNotificationPermissionIfNeeded()
        val initialRoute = intent?.getStringExtra("open_route")

        setContent {
            val settings by app.settingsRepository.settings.collectAsStateWithLifecycle()
            TonokiraTheme(accentColor = settings.accentColor, themeMode = settings.themeMode) {
                AppNav(initialRoute = initialRoute)
            }
        }
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/SongEntity.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Room entity representing a Malagasy song with local file paths and SHA-256 checksums.',
    content: `package com.tonokira.voromahery.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "songs")
data class SongEntity(
    @PrimaryKey val id: String,
    val title: String,
    val artist: String,
    val lyricsPath: String,
    val instPath: String,
    val lyricsSha256: String,
    val instSha256: String,
    val dateAdded: Long,
    val isFavorite: Boolean = false,
    val isDownloaded: Boolean = true,
    val folderId: String = ""
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/PlaylistEntity.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Room entity for custom user playlists and song membership cross-references.',
    content: `package com.tonokira.voromahery.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "playlists")
data class PlaylistEntity(
    @PrimaryKey val id: String,
    val name: String,
    val description: String = "",
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(
    tableName = "playlist_songs",
    primaryKeys = ["playlistId", "songId"]
)
data class PlaylistSongCrossRef(
    val playlistId: String,
    val songId: String,
    val addedAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/SongDao.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Room DAO exposing reactive Flows for library listing, search, favorites, upsert, and cleanup.',
    content: `package com.tonokira.voromahery.data

import androidx.room.Dao
import androidx.room.Query
import androidx.room.Upsert
import kotlinx.coroutines.flow.Flow

@Dao
interface SongDao {

    @Query("SELECT * FROM songs ORDER BY dateAdded DESC, title ASC")
    fun getAll(): Flow<List<SongEntity>>

    @Query("SELECT * FROM songs WHERE id = :id LIMIT 1")
    suspend fun getById(id: String): SongEntity?

    @Query("SELECT * FROM songs WHERE id = :id LIMIT 1")
    fun observeById(id: String): Flow<SongEntity?>

    @Upsert
    suspend fun upsert(song: SongEntity)

    @Upsert
    suspend fun upsertAll(songs: List<SongEntity>)

    @Query("SELECT id FROM songs")
    suspend fun getAllIds(): List<String>

    @Query("SELECT COUNT(*) FROM songs")
    suspend fun count(): Int

    @Query("DELETE FROM songs WHERE id = :id")
    suspend fun delete(id: String)

    @Query(
        "SELECT * FROM songs " +
            "WHERE title LIKE '%' || :query || '%' COLLATE NOCASE " +
            "OR artist LIKE '%' || :query || '%' COLLATE NOCASE " +
            "ORDER BY dateAdded DESC, title ASC"
    )
    fun search(query: String): Flow<List<SongEntity>>

    @Query("SELECT * FROM songs WHERE isFavorite = 1 ORDER BY title ASC")
    fun getFavorites(): Flow<List<SongEntity>>

    @Query("SELECT id FROM songs WHERE isFavorite = 1")
    suspend fun getFavoriteIds(): List<String>

    @Query("UPDATE songs SET isFavorite = :favorite WHERE id = :id")
    suspend fun setFavorite(id: String, favorite: Boolean)

    @Query("SELECT * FROM playlists ORDER BY createdAt DESC")
    fun getPlaylists(): Flow<List<PlaylistEntity>>

    @Upsert
    suspend fun upsertPlaylist(playlist: PlaylistEntity)

    @Query("DELETE FROM playlists WHERE id = :playlistId")
    suspend fun deletePlaylist(playlistId: String)

    @Upsert
    suspend fun addSongToPlaylist(ref: PlaylistSongCrossRef)

    @Query("SELECT songId FROM playlist_songs WHERE playlistId = :playlistId")
    fun getPlaylistSongIds(playlistId: String): Flow<List<String>>

    @Query("SELECT * FROM playlist_songs")
    fun getAllPlaylistRefs(): Flow<List<PlaylistSongCrossRef>>

    // Admin-managed genre folders
    @Query("SELECT * FROM folders ORDER BY name ASC")
    fun getFolders(): Flow<List<FolderEntity>>

    @Query("SELECT id FROM folders")
    suspend fun getFolderIds(): List<String>

    @Upsert
    suspend fun upsertFolder(folder: FolderEntity)

    @Upsert
    suspend fun upsertFolders(folders: List<FolderEntity>)

    @Query("DELETE FROM folders WHERE id = :folderId")
    suspend fun deleteFolder(folderId: String)

    // Listening history
    @Query("SELECT * FROM history ORDER BY playedAt DESC LIMIT 100")
    fun getHistory(): Flow<List<HistoryEntity>>

    @Upsert
    suspend fun recordHistory(item: HistoryEntity)

    @Query("DELETE FROM history WHERE songId = :songId")
    suspend fun deleteHistoryItem(songId: String)

    @Query("DELETE FROM history")
    suspend fun clearHistory()
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/AppDatabase.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Thread-safe Room database singleton.',
    content: `package com.tonokira.voromahery.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

@Database(
    entities = [
        SongEntity::class,
        PlaylistEntity::class,
        PlaylistSongCrossRef::class,
        FolderEntity::class,
        HistoryEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {

    abstract fun songDao(): SongDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        private val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE songs ADD COLUMN folderId TEXT NOT NULL DEFAULT ''")
                db.execSQL(
                    "CREATE TABLE IF NOT EXISTS folders (" +
                        "id TEXT NOT NULL PRIMARY KEY, " +
                        "name TEXT NOT NULL, " +
                        "createdAt INTEGER NOT NULL)"
                )
                db.execSQL(
                    "CREATE TABLE IF NOT EXISTS history (" +
                        "songId TEXT NOT NULL PRIMARY KEY, " +
                        "playedAt INTEGER NOT NULL)"
                )
            }
        }

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "tonokira_tev.db"
                )
                    .addMigrations(MIGRATION_1_2)
                    .fallbackToDestructiveMigration()
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/Prefs.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'SharedPreferences wrapper for content version, sync timestamps, Wi-Fi-only toggle, and encrypted Admin PAT.',
    content: `package com.tonokira.voromahery.data

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

class Prefs(context: Context) {

    private val appContext = context.applicationContext

    private val prefs: SharedPreferences =
        appContext.getSharedPreferences("tk_tev_prefs", Context.MODE_PRIVATE)

    private val securePrefs: SharedPreferences by lazy {
        val masterKey = MasterKey.Builder(appContext)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        EncryptedSharedPreferences.create(
            appContext,
            "tk_tev_admin_secure",
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    var contentVersion: Int
        get() = prefs.getInt(KEY_CONTENT_VERSION, 0)
        set(value) {
            prefs.edit().putInt(KEY_CONTENT_VERSION, value).apply()
        }

    var lastSyncAt: Long
        get() = prefs.getLong(KEY_LAST_SYNC_AT, 0L)
        set(value) {
            prefs.edit().putLong(KEY_LAST_SYNC_AT, value).apply()
        }

    var wifiOnlySync: Boolean
        get() = prefs.getBoolean(KEY_WIFI_ONLY, false)
        set(value) {
            prefs.edit().putBoolean(KEY_WIFI_ONLY, value).apply()
        }

    var githubPat: String
        get() = securePrefs.getString(KEY_GITHUB_PAT, "") ?: ""
        set(value) {
            securePrefs.edit().putString(KEY_GITHUB_PAT, value.trim()).apply()
        }

    var adminPasswordHashOverride: String
        get() = securePrefs.getString(KEY_ADMIN_PASSWORD_HASH, "") ?: ""
        set(value) {
            securePrefs.edit().putString(KEY_ADMIN_PASSWORD_HASH, value.trim().lowercase()).apply()
        }

    fun shouldAutoSyncOnOpen(): Boolean {
        val twentyFourHoursMs = 24L * 60L * 60L * 1000L
        return System.currentTimeMillis() - lastSyncAt > twentyFourHoursMs
    }

    companion object {
        const val KEY_CONTENT_VERSION = "content_version"
        private const val KEY_LAST_SYNC_AT = "last_sync_at"
        private const val KEY_WIFI_ONLY = "wifi_only_sync"
        private const val KEY_GITHUB_PAT = "github_pat"
        private const val KEY_ADMIN_PASSWORD_HASH = "admin_password_hash_override"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/data/SongRepository.kt',
    category: 'App & Data',
    language: 'kotlin',
    summary: 'Handles one-time offline asset seeding into filesDir/Room, lyrics loading, favorites, and cache cleanup.',
    content: `package com.tonokira.voromahery.data

import android.content.Context
import com.tonokira.voromahery.sync.ManifestParser
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileNotFoundException

class SongRepository(
    private val context: Context,
    private val songDao: SongDao,
    private val prefs: Prefs
) {
    fun observeAllSongs(): Flow<List<SongEntity>> = songDao.getAll()

    fun observeSong(id: String): Flow<SongEntity?> = songDao.observeById(id)

    fun observeFavorites(): Flow<List<SongEntity>> = songDao.getFavorites()

    fun searchSongs(query: String): Flow<List<SongEntity>> = songDao.search(query)

    suspend fun getSongById(id: String): SongEntity? = withContext(Dispatchers.IO) {
        songDao.getById(id)
    }

    suspend fun toggleFavorite(song: SongEntity) = withContext(Dispatchers.IO) {
        songDao.setFavorite(song.id, !song.isFavorite)
    }

    suspend fun readLyrics(song: SongEntity): String = withContext(Dispatchers.IO) {
        val file = File(song.lyricsPath)
        if (!file.exists()) return@withContext ""
        runCatching { file.readText(Charsets.UTF_8).trim() }.getOrDefault("")
    }

    /**
     * Copies bundled assets (manifest.json, .txt lyrics in songs/, and .mp3 tracks in instrumentals/) into
     * internal storage on first install or when an updated APK ships a newer bundled contentVersion.
     */
    suspend fun seedIfDatabaseEmpty() = withContext(Dispatchers.IO) {
        val songsDir = File(context.filesDir, "songs").apply { mkdirs() }
        val instDir = File(context.filesDir, "instrumentals").apply { mkdirs() }

        val manifestJson = runCatching {
            context.assets.open("manifest.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
        }.getOrElse { return@withContext }

        val manifest = runCatching { ManifestParser.parse(manifestJson) }
            .getOrElse { return@withContext }

        if (manifest.folders.isNotEmpty()) {
            songDao.upsertFolders(
                manifest.folders.map { f ->
                    FolderEntity(id = f.id, name = f.name, createdAt = f.createdAt)
                }
            )
        }
        if (manifest.songs.isEmpty()) return@withContext

        val existingIds = songDao.getAllIds().toSet()
        if (existingIds.isNotEmpty() && manifest.contentVersion <= prefs.contentVersion) {
            return@withContext
        }

        val now = System.currentTimeMillis()
        val entities = mutableListOf<SongEntity>()

        manifest.songs.forEachIndexed { index, entry ->
            if (entry.id in existingIds) return@forEachIndexed
            val targetLyrics = File(songsDir, "\${entry.id}.txt")
            val targetInst = File(instDir, "\${entry.id}_inst.mp3")

            copyAssetIfPresent(entry.lyricsFile, targetLyrics)
            copyAssetIfPresent(entry.instFile, targetInst)

            entities.add(
                SongEntity(
                    id = entry.id,
                    title = entry.title,
                    artist = entry.artist,
                    lyricsPath = targetLyrics.absolutePath,
                    instPath = targetInst.absolutePath,
                    lyricsSha256 = entry.lyricsSha256,
                    instSha256 = entry.instSha256,
                    dateAdded = now - index * 1000L,
                    isFavorite = false,
                    isDownloaded = targetInst.exists(),
                    folderId = entry.folderId
                )
            )
        }

        if (entities.isNotEmpty()) {
            songDao.upsertAll(entities)
        }
        if (manifest.contentVersion > prefs.contentVersion) {
            prefs.contentVersion = manifest.contentVersion
        }
    }

    fun deleteDownloadedMediaFiles() {
        File(context.filesDir, "songs").listFiles()?.forEach { it.deleteRecursively() }
        File(context.filesDir, "instrumentals").listFiles()?.forEach { it.deleteRecursively() }
        prefs.contentVersion = 0
    }

    fun clearTemporaryCache(): Long {
        val cacheDir = context.cacheDir
        val freedBytes = folderSize(cacheDir)
        cacheDir.listFiles()?.forEach { it.deleteRecursively() }
        return freedBytes
    }

    fun getCacheSizeBytes(): Long = folderSize(context.cacheDir)

    fun getLibraryStorageBytes(): Long {
        return folderSize(File(context.filesDir, "songs")) +
            folderSize(File(context.filesDir, "instrumentals"))
    }

    private fun copyAssetIfPresent(assetPath: String, destination: File) {
        try {
            destination.parentFile?.mkdirs()
            context.assets.open(assetPath).use { input ->
                destination.outputStream().use { output ->
                    input.copyTo(output)
                }
            }
        } catch (_: FileNotFoundException) {
            // Optional bundled file missing during development; continue seeding remaining items.
        }
    }

    private fun folderSize(dir: File): Long {
        if (!dir.exists()) return 0L
        var size = 0L
        dir.walkTopDown().forEach { if (it.isFile) size += it.length() }
        return size
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/sync/Manifest.kt',
    category: 'Sync & Playback',
    language: 'kotlin',
    summary: 'Manifest data models, org.json parser, and serializer.',
    content: `package com.tonokira.voromahery.sync

import org.json.JSONArray
import org.json.JSONObject

data class ManifestFolder(
    val id: String,
    val name: String,
    val createdAt: Long = System.currentTimeMillis()
)

data class ManifestSong(
    val id: String,
    val title: String,
    val artist: String,
    val lyricsFile: String,
    val instFile: String,
    val lyricsSha256: String,
    val instSha256: String,
    val sizeBytes: Long,
    val folderId: String = ""
)

data class ContentManifest(
    val schemaVersion: Int,
    val contentVersion: Int,
    val updatedAt: String,
    val songs: List<ManifestSong>,
    val folders: List<ManifestFolder> = emptyList()
)

object ManifestParser {

    fun parse(jsonString: String): ContentManifest {
        val root = JSONObject(jsonString)
        val foldersArray = root.optJSONArray("folders") ?: JSONArray()
        val folders = buildList {
            for (i in 0 until foldersArray.length()) {
                val obj = foldersArray.getJSONObject(i)
                add(
                    ManifestFolder(
                        id = obj.getString("id"),
                        name = obj.getString("name"),
                        createdAt = obj.optLong("created_at", System.currentTimeMillis())
                    )
                )
            }
        }
        val songsArray = root.optJSONArray("songs") ?: JSONArray()
        val songs = buildList {
            for (i in 0 until songsArray.length()) {
                val obj = songsArray.getJSONObject(i)
                add(
                    ManifestSong(
                        id = obj.getString("id"),
                        title = obj.getString("title"),
                        artist = obj.optString("artist", "Tanora TEV"),
                        lyricsFile = obj.getString("lyrics_file"),
                        instFile = obj.getString("inst_file"),
                        lyricsSha256 = obj.optString("lyrics_sha256", ""),
                        instSha256 = obj.optString("inst_sha256", ""),
                        sizeBytes = obj.optLong("size_bytes", 0L),
                        folderId = obj.optString("folder_id", "")
                    )
                )
            }
        }
        return ContentManifest(
            schemaVersion = root.optInt("schema_version", 1),
            contentVersion = root.optInt("content_version", 1),
            updatedAt = root.optString("updated_at", ""),
            songs = songs,
            folders = folders
        )
    }

    fun toJson(manifest: ContentManifest): String {
        val foldersArray = JSONArray()
        manifest.folders.forEach { folder ->
            foldersArray.put(
                JSONObject().apply {
                    put("id", folder.id)
                    put("name", folder.name)
                    put("created_at", folder.createdAt)
                }
            )
        }
        val songsArray = JSONArray()
        manifest.songs.forEach { song ->
            songsArray.put(
                JSONObject().apply {
                    put("id", song.id)
                    put("title", song.title)
                    put("artist", song.artist)
                    put("lyrics_file", song.lyricsFile)
                    put("inst_file", song.instFile)
                    put("lyrics_sha256", song.lyricsSha256)
                    put("inst_sha256", song.instSha256)
                    put("size_bytes", song.sizeBytes)
                    put("folder_id", song.folderId)
                }
            )
        }
        return JSONObject().apply {
            put("schema_version", manifest.schemaVersion)
            put("content_version", manifest.contentVersion)
            put("updated_at", manifest.updatedAt)
            put("folders", foldersArray)
            put("songs", songsArray)
        }.toString(2)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/sync/SyncManager.kt',
    category: 'Sync & Playback',
    language: 'kotlin',
    summary: 'Offline-first OkHttp sync manager with SHA-256 checksum validation and idempotent Room upserts.',
    content: `package com.tonokira.voromahery.sync

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.util.Log
import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.data.FolderEntity
import com.tonokira.voromahery.data.Prefs
import com.tonokira.voromahery.data.SettingsRepository
import com.tonokira.voromahery.data.SongDao
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.playback.PlayerHolder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.io.IOException
import java.security.MessageDigest
import java.util.concurrent.TimeUnit

sealed class SyncResult {
    data object AlreadyUpToDate : SyncResult()
    data class Downloaded(val count: Int) : SyncResult()
    data object NoInternet : SyncResult()
    data class Failed(val reason: String) : SyncResult()
}

class SyncManager(
    private val context: Context,
    private val songDao: SongDao,
    private val prefs: Prefs,
    private val settingsRepository: SettingsRepository
) {
    private val client: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .build()

    private val baseUrl: String = BuildConfig.CONTENT_BASE_URL.trimEnd('/')
    private val rawManifestUrl: String =
        "https://raw.githubusercontent.com/\${BuildConfig.GITHUB_REPO.trim('/')}/main/manifest.json"

    suspend fun sync(): SyncResult = withContext(Dispatchers.IO) {
        if (!hasNetworkConnection()) {
            settingsRepository.recordSyncAttempt("Tsy misy internet")
            return@withContext SyncResult.NoInternet
        }

        val localVersion = prefs.contentVersion
        val cacheBust = System.currentTimeMillis()
        val manifestBody = try {
            fetchManifestBody("\$rawManifestUrl?t=\$cacheBust")
                ?: fetchManifestBody("\$baseUrl/manifest.json?t=\$cacheBust")
                ?: run {
                    settingsRepository.recordSyncAttempt("Tsy hita ny manifest")
                    return@withContext SyncResult.Failed("Manifest not found")
                }
        } catch (e: IOException) {
            Log.w(TAG, "Manifest download failed", e)
            settingsRepository.recordSyncAttempt("Tsy misy internet")
            return@withContext SyncResult.NoInternet
        }

        val remoteManifest = runCatching { ManifestParser.parse(manifestBody) }
            .getOrElse {
                settingsRepository.recordSyncAttempt("Manifest tsy mety")
                return@withContext SyncResult.Failed("Invalid manifest JSON")
            }

        // Always sync Admin-created genre folders cleanly
        if (remoteManifest.schemaVersion >= 1) {
            val existingFolderIds = songDao.getFolderIds().toSet()
            val remoteFolderIds = remoteManifest.folders.map { it.id }.toSet()
            (existingFolderIds - remoteFolderIds).forEach { id -> songDao.deleteFolder(id) }
            if (remoteManifest.folders.isNotEmpty()) {
                songDao.upsertFolders(
                    remoteManifest.folders.map { f ->
                        FolderEntity(id = f.id, name = f.name, createdAt = f.createdAt)
                    }
                )
            }
        }

        if (remoteManifest.contentVersion <= localVersion) {
            prefs.lastSyncAt = System.currentTimeMillis()
            settingsRepository.recordSyncAttempt("Tsy nisy vaovao", 0, remoteManifest.contentVersion)
            return@withContext SyncResult.AlreadyUpToDate
        }

        val existingIds = songDao.getAllIds().toSet()
        val songsDir = File(context.filesDir, "songs").apply { mkdirs() }
        val instDir = File(context.filesDir, "instrumentals").apply { mkdirs() }

        var downloadedCount = 0
        var skippedCount = 0

        for (entry in remoteManifest.songs) {
            if (entry.id in existingIds) {
                val existing = songDao.getById(entry.id)
                if (existing != null && existing.folderId != entry.folderId) {
                    songDao.upsert(existing.copy(folderId = entry.folderId))
                }
                val hasFiles = File(songsDir, "\${entry.id}.txt").exists() &&
                    File(instDir, "\${entry.id}_inst.mp3").exists()
                if (hasFiles) continue
            }

            val lyricsTarget = File(songsDir, "\${entry.id}.txt")
            val instTarget = File(instDir, "\${entry.id}_inst.mp3")
            val lyricsTmp = File(songsDir, "\${entry.id}.txt.tmp")
            val instTmp = File(instDir, "\${entry.id}_inst.mp3.tmp")

            val lyricsOk = downloadAndVerify(
                url = "\$baseUrl/\${entry.lyricsFile.trimStart('/')}",
                tempFile = lyricsTmp,
                finalFile = lyricsTarget,
                expectedSha256 = entry.lyricsSha256
            )

            val instOk = if (lyricsOk) {
                downloadAndVerify(
                    url = "\$baseUrl/\${entry.instFile.trimStart('/')}",
                    tempFile = instTmp,
                    finalFile = instTarget,
                    expectedSha256 = entry.instSha256
                )
            } else {
                false
            }

            if (lyricsOk && instOk) {
                val old = songDao.getById(entry.id)
                songDao.upsert(
                    SongEntity(
                        id = entry.id,
                        title = entry.title,
                        artist = entry.artist,
                        lyricsPath = lyricsTarget.absolutePath,
                        instPath = instTarget.absolutePath,
                        lyricsSha256 = entry.lyricsSha256,
                        instSha256 = entry.instSha256,
                        dateAdded = old?.dateAdded ?: System.currentTimeMillis(),
                        isFavorite = old?.isFavorite ?: false,
                        isDownloaded = true,
                        folderId = entry.folderId
                    )
                )
                downloadedCount += 1
            } else {
                lyricsTmp.delete()
                instTmp.delete()
                skippedCount += 1
                Log.w(TAG, "Skipped song \${entry.id} due to download or checksum failure")
            }
        }

        // Remove local songs that were deleted from the remote manifest (including deleting down to 0 songs).
        if (remoteManifest.schemaVersion >= 1) {
            val remoteIds = remoteManifest.songs.map { it.id }.toSet()
            val deletedIds = existingIds - remoteIds
            deletedIds.forEach { id ->
                PlayerHolder.stopIfCurrent(id)
                File(songsDir, "\$id.txt").delete()
                File(instDir, "\${id}_inst.mp3").delete()
                songDao.delete(id)
            }
        }

        if (skippedCount == 0) {
            prefs.contentVersion = remoteManifest.contentVersion
        }
        prefs.lastSyncAt = System.currentTimeMillis()
        val summary = if (downloadedCount > 0) "\$downloadedCount hira vaovao" else "Tsy nisy vaovao"
        settingsRepository.recordSyncAttempt(summary, downloadedCount, remoteManifest.contentVersion)
        SyncResult.Downloaded(downloadedCount)
    }

    private fun fetchManifestBody(url: String): String? {
        val request = Request.Builder()
            .url(url)
            .header("Cache-Control", "no-cache")
            .build()
        return client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) return@use null
            response.body?.string()?.takeIf { it.isNotBlank() }
        }
    }

    private fun downloadAndVerify(
        url: String,
        tempFile: File,
        finalFile: File,
        expectedSha256: String
    ): Boolean {
        return try {
            val request = Request.Builder().url(url).build()
            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return false
                val body = response.body ?: return false
                body.byteStream().use { input ->
                    tempFile.outputStream().use { output ->
                        input.copyTo(output)
                    }
                }
            }

            if (expectedSha256.isNotBlank()) {
                val actual = sha256OfFile(tempFile)
                if (!actual.equals(expectedSha256, ignoreCase = true)) {
                    Log.e(TAG, "SHA-256 mismatch for \$url: expected=\$expectedSha256 actual=\$actual")
                    tempFile.delete()
                    return false
                }
            }

            if (finalFile.exists()) finalFile.delete()
            if (!tempFile.renameTo(finalFile)) {
                tempFile.copyTo(finalFile, overwrite = true)
                tempFile.delete()
            }
            true
        } catch (e: Exception) {
            Log.w(TAG, "Download error for \$url", e)
            tempFile.delete()
            false
        }
    }

    private fun hasNetworkConnection(): Boolean {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = cm.activeNetwork ?: return false
        val capabilities = cm.getNetworkCapabilities(network) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    companion object {
        private const val TAG = "SyncManager"

        fun sha256OfFile(file: File): String {
            val digest = MessageDigest.getInstance("SHA-256")
            file.inputStream().use { input ->
                val buffer = ByteArray(8192)
                var read = input.read(buffer)
                while (read != -1) {
                    digest.update(buffer, 0, read)
                    read = input.read(buffer)
                }
            }
            return digest.digest().joinToString("") { "%02x".format(it) }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/sync/SyncWorker.kt',
    category: 'Sync & Playback',
    language: 'kotlin',
    summary: 'Periodic 12-hour WorkManager job honoring the Wi-Fi-only network constraint.',
    content: `package com.tonokira.voromahery.sync

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.tonokira.voromahery.App
import com.tonokira.voromahery.MainActivity
import com.tonokira.voromahery.R
import java.util.concurrent.TimeUnit

class SyncWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val app = applicationContext as App
        val result = app.syncManager.sync()
        if (result is SyncResult.Downloaded && result.count > 0 && app.settingsRepository.settings.value.notifNewSong) {
            postNewSongsNotification(app, result.count)
        }
        return when (result) {
            is SyncResult.AlreadyUpToDate,
            is SyncResult.Downloaded -> Result.success()
            is SyncResult.NoInternet -> Result.retry()
            is SyncResult.Failed -> Result.retry()
        }
    }

    private fun postNewSongsNotification(context: Context, count: Int) {
        val channelId = "tk_tev_new_songs"
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            nm.createNotificationChannel(
                NotificationChannel(channelId, "Hira vaovao", NotificationManager.IMPORTANCE_DEFAULT)
            )
        }
        val intent = Intent(context, MainActivity::class.java).apply {
            putExtra("open_route", "new")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pi = PendingIntent.getActivity(
            context,
            1001,
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val notif = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.tk_tev_emblem)
            .setContentTitle("TononKira TEV")
            .setContentText("\$count hira vaovao")
            .setContentIntent(pi)
            .setAutoCancel(true)
            .build()
        runCatching { nm.notify(1001, notif) }
    }

    companion object {
        private const val UNIQUE_WORK_NAME = "tk_tev_periodic_sync"

        fun schedulePeriodic(
            context: Context,
            enabled: Boolean = true,
            intervalHours: Int = 12,
            wifiOnly: Boolean = true
        ) {
            val wm = WorkManager.getInstance(context)
            if (!enabled || intervalHours <= 0) {
                wm.cancelUniqueWork(UNIQUE_WORK_NAME)
                return
            }
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(
                    if (wifiOnly) NetworkType.UNMETERED else NetworkType.CONNECTED
                )
                .build()

            val request = PeriodicWorkRequestBuilder<SyncWorker>(intervalHours.toLong(), TimeUnit.HOURS)
                .setConstraints(constraints)
                .build()

            wm.enqueueUniquePeriodicWork(
                UNIQUE_WORK_NAME,
                ExistingPeriodicWorkPolicy.UPDATE,
                request
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/playback/PlaybackService.kt',
    category: 'Sync & Playback',
    language: 'kotlin',
    summary: 'Media3 MediaSessionService handling background playback, audio focus, and media notification.',
    content: `package com.tonokira.voromahery.playback

import android.app.PendingIntent
import android.content.Intent
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.tonokira.voromahery.MainActivity

class PlaybackService : MediaSessionService() {

    private var mediaSession: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val audioAttributes = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build()

        val player = ExoPlayer.Builder(this)
            .setAudioAttributes(audioAttributes, true)
            .setHandleAudioBecomingNoisy(true)
            .build()

        val openAppIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        mediaSession = MediaSession.Builder(this, player)
            .setSessionActivity(openAppIntent)
            .build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? {
        return mediaSession
    }

    override fun onDestroy() {
        mediaSession?.run {
            player.release()
            release()
        }
        mediaSession = null
        super.onDestroy()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/playback/PlayerHolder.kt',
    category: 'Sync & Playback',
    language: 'kotlin',
    summary: 'Singleton MediaController wrapper exposing playback state Flows and 250ms position tracking.',
    content: `package com.tonokira.voromahery.playback

import android.content.ComponentName
import android.content.Context
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.tonokira.voromahery.data.HistoryEntity
import com.tonokira.voromahery.data.SettingsRepository
import com.tonokira.voromahery.data.SongDao
import com.tonokira.voromahery.data.SongEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.io.File

data class PlaybackUiState(
    val currentSong: SongEntity? = null,
    val isPlaying: Boolean = false,
    val positionMs: Long = 0L,
    val durationMs: Long = 0L,
    val shuffleEnabled: Boolean = false,
    val repeatMode: Int = Player.REPEAT_MODE_OFF,
    val playbackSpeed: Float = 1.0f,
    val sleepRemainingMs: Long = 0L
)

object PlayerHolder {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var controller: MediaController? = null
    private var songDao: SongDao? = null
    private var settingsRepo: SettingsRepository? = null
    private var queue: List<SongEntity> = emptyList()
    private var progressJob: Job? = null
    private var sleepJob: Job? = null

    private val _state = MutableStateFlow(PlaybackUiState())
    val state: StateFlow<PlaybackUiState> = _state.asStateFlow()

    fun attach(dao: SongDao, settingsRepository: SettingsRepository) {
        songDao = dao
        settingsRepo = settingsRepository
        val s = settingsRepository.settings.value
        _state.value = _state.value.copy(
            shuffleEnabled = s.shuffleDefault,
            repeatMode = when (s.repeatMode) {
                1 -> Player.REPEAT_MODE_ONE
                2 -> Player.REPEAT_MODE_ALL
                else -> Player.REPEAT_MODE_OFF
            },
            playbackSpeed = s.playbackSpeed
        )
    }

    fun connect(context: Context) {
        if (controller != null) return
        val token = SessionToken(
            context.applicationContext,
            ComponentName(context.applicationContext, PlaybackService::class.java)
        )
        val future = MediaController.Builder(context.applicationContext, token).buildAsync()
        future.addListener(
            {
                runCatching { future.get() }.onSuccess { mc ->
                    controller = mc
                    mc.addListener(listener)
                    applyCurrentSettingsToController(mc)
                    startProgressTicker()
                }
            },
            ContextCompat.getMainExecutor(context.applicationContext)
        )
    }

    private fun applyCurrentSettingsToController(mc: MediaController) {
        val s = settingsRepo?.settings?.value ?: return
        mc.shuffleModeEnabled = s.shuffleDefault
        mc.repeatMode = when (s.repeatMode) {
            1 -> Player.REPEAT_MODE_ONE
            2 -> Player.REPEAT_MODE_ALL
            else -> Player.REPEAT_MODE_OFF
        }
        mc.playbackParameters = PlaybackParameters(s.playbackSpeed)
    }

    fun playSong(song: SongEntity, allSongs: List<SongEntity>) {
        queue = allSongs
        val current = _state.value.currentSong
        val mc = controller ?: return

        if (current?.id == song.id) {
            togglePlayPause()
            return
        }

        val items = allSongs.map { s ->
            MediaItem.Builder()
                .setMediaId(s.id)
                .setUri(Uri.fromFile(File(s.instPath)))
                .setMediaMetadata(
                    MediaMetadata.Builder()
                        .setTitle(s.title)
                        .setArtist(s.artist)
                        .build()
                )
                .build()
        }
        val startIndex = allSongs.indexOfFirst { it.id == song.id }.coerceAtLeast(0)
        applyCurrentSettingsToController(mc)
        mc.setMediaItems(items, startIndex, 0L)
        mc.prepare()
        mc.play()
        _state.value = _state.value.copy(currentSong = song, isPlaying = true, positionMs = 0L)
        recordHistory(song.id)
    }

    fun togglePlayPause() {
        val mc = controller ?: return
        if (mc.isPlaying) mc.pause() else mc.play()
    }

    fun seekTo(positionMs: Long) {
        controller?.seekTo(positionMs.coerceAtLeast(0L))
        _state.value = _state.value.copy(positionMs = positionMs.coerceAtLeast(0L))
    }

    fun skipNext() {
        val mc = controller ?: return
        if (mc.hasNextMediaItem()) mc.seekToNextMediaItem()
    }

    fun skipPrevious() {
        val mc = controller ?: return
        if (mc.currentPosition > 3000L) {
            mc.seekTo(0L)
        } else if (mc.hasPreviousMediaItem()) {
            mc.seekToPreviousMediaItem()
        }
    }

    fun toggleShuffle() {
        val mc = controller ?: return
        mc.shuffleModeEnabled = !mc.shuffleModeEnabled
        _state.value = _state.value.copy(shuffleEnabled = mc.shuffleModeEnabled)
        settingsRepo?.update { it.copy(shuffleDefault = mc.shuffleModeEnabled) }
    }

    fun cycleRepeatMode() {
        val mc = controller ?: return
        val next = when (mc.repeatMode) {
            Player.REPEAT_MODE_OFF -> Player.REPEAT_MODE_ALL
            Player.REPEAT_MODE_ALL -> Player.REPEAT_MODE_ONE
            else -> Player.REPEAT_MODE_OFF
        }
        mc.repeatMode = next
        _state.value = _state.value.copy(repeatMode = next)
        val prefVal = when (next) {
            Player.REPEAT_MODE_ONE -> 1
            Player.REPEAT_MODE_ALL -> 2
            else -> 0
        }
        settingsRepo?.update { it.copy(repeatMode = prefVal) }
    }

    fun setPlaybackSpeed(speed: Float) {
        val clamped = speed.coerceIn(0.5f, 2.0f)
        controller?.playbackParameters = PlaybackParameters(clamped)
        _state.value = _state.value.copy(playbackSpeed = clamped)
    }

    fun startSleepTimer(minutes: Int) {
        sleepJob?.cancel()
        if (minutes <= 0) {
            _state.value = _state.value.copy(sleepRemainingMs = 0L)
            return
        }
        val endAt = System.currentTimeMillis() + minutes * 60L * 1000L
        sleepJob = scope.launch {
            while (true) {
                val left = (endAt - System.currentTimeMillis()).coerceAtLeast(0L)
                _state.value = _state.value.copy(sleepRemainingMs = left)
                if (left <= 0L) {
                    controller?.pause()
                    break
                }
                delay(1000L)
            }
        }
    }

    fun syncCurrentSongMetadata(updated: SongEntity) {
        if (_state.value.currentSong?.id == updated.id) {
            _state.value = _state.value.copy(currentSong = updated)
        }
    }

    fun stopIfCurrent(songId: String) {
        if (_state.value.currentSong?.id == songId) {
            controller?.stop()
            controller?.clearMediaItems()
            queue = queue.filterNot { it.id == songId }
            _state.value = PlaybackUiState(
                shuffleEnabled = _state.value.shuffleEnabled,
                repeatMode = _state.value.repeatMode,
                playbackSpeed = _state.value.playbackSpeed
            )
        } else {
            queue = queue.filterNot { it.id == songId }
        }
    }

    private fun recordHistory(songId: String) {
        val dao = songDao ?: return
        scope.launch(Dispatchers.IO) {
            dao.recordHistory(HistoryEntity(songId = songId, playedAt = System.currentTimeMillis()))
        }
    }

    private fun startProgressTicker() {
        progressJob?.cancel()
        progressJob = scope.launch {
            while (true) {
                val mc = controller
                if (mc != null) {
                    val mediaId = mc.currentMediaItem?.mediaId
                    val matched = queue.firstOrNull { it.id == mediaId } ?: _state.value.currentSong
                    _state.value = _state.value.copy(
                        currentSong = matched,
                        isPlaying = mc.isPlaying,
                        positionMs = mc.currentPosition.coerceAtLeast(0L),
                        durationMs = mc.duration.coerceAtLeast(0L)
                    )
                }
                delay(250L)
            }
        }
    }

    private val listener = object : Player.Listener {
        override fun onIsPlayingChanged(isPlaying: Boolean) {
            _state.value = _state.value.copy(isPlaying = isPlaying)
        }

        override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
            val matched = queue.firstOrNull { it.id == mediaItem?.mediaId }
            if (matched != null) {
                val autoNext = settingsRepo?.settings?.value?.autoNext ?: true
                if (!autoNext && reason == Player.MEDIA_ITEM_TRANSITION_REASON_AUTO) {
                    controller?.pause()
                }
                _state.value = _state.value.copy(currentSong = matched)
                recordHistory(matched.id)
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/admin/AdminAuth.kt',
    category: 'Admin',
    language: 'kotlin',
    summary: 'Constant-time SHA-256 verification against BuildConfig.ADMIN_PASSWORD_HASH.',
    content: `package com.tonokira.voromahery.admin

import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.data.Prefs
import java.security.MessageDigest

object AdminAuth {

    fun verifyPassword(prefs: Prefs, input: String): Boolean {
        val expected = prefs.adminPasswordHashOverride
            .ifBlank { BuildConfig.ADMIN_PASSWORD_HASH }
            .trim()
            .lowercase()
        if (expected.isEmpty() || input.isEmpty()) return false
        val actual = sha256Hex(input)
        return MessageDigest.isEqual(
            expected.toByteArray(Charsets.UTF_8),
            actual.toByteArray(Charsets.UTF_8)
        )
    }

    fun updatePassword(prefs: Prefs, newPassword: String) {
        require(newPassword.length >= 6) { "Password must be at least 6 characters." }
        prefs.adminPasswordHashOverride = sha256Hex(newPassword)
    }

    fun sha256Hex(value: String): String {
        return sha256Hex(value.toByteArray(Charsets.UTF_8))
    }

    fun sha256Hex(bytes: ByteArray): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
        return digest.joinToString("") { "%02x".format(it) }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/admin/AdminUploader.kt',
    category: 'Admin',
    language: 'kotlin',
    summary: 'Publishes .txt lyrics, .mp3 instrumental, and incremented manifest.json via GitHub Contents API.',
    content: `package com.tonokira.voromahery.admin

import android.util.Base64
import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.sync.ContentManifest
import com.tonokira.voromahery.sync.ManifestFolder
import com.tonokira.voromahery.sync.ManifestParser
import com.tonokira.voromahery.sync.ManifestSong
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import java.util.UUID
import java.util.concurrent.TimeUnit

data class PublishResult(
    val songId: String,
    val newContentVersion: Int,
    val folderId: String
)

class AdminUploader {

    private val client = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(90, TimeUnit.SECONDS)
        .writeTimeout(90, TimeUnit.SECONDS)
        .build()

    private val apiBase = BuildConfig.GITHUB_API_BASE.trimEnd('/')
    private val repo = BuildConfig.GITHUB_REPO.trim('/')
    private val jsonMedia = "application/json; charset=utf-8".toMediaType()

    suspend fun publishSong(
        pat: String,
        title: String,
        artist: String,
        lyricsBytes: ByteArray,
        instBytes: ByteArray,
        folderId: String = "",
        onStep: (String) -> Unit
    ): Result<PublishResult> = withContext(Dispatchers.IO) {
        runCatching {
            val songId = "hira_" + UUID.randomUUID().toString().replace("-", "").take(10)
            val lyricsPath = "songs/\$songId.txt"
            val instPath = "instrumentals/\${songId}_inst.mp3"

            onStep("Computing SHA-256 checksums...")
            val lyricsSha = AdminAuth.sha256Hex(lyricsBytes)
            val instSha = AdminAuth.sha256Hex(instBytes)

            onStep("Uploading lyrics (.txt)...")
            putFile(
                pat = pat,
                repoPath = lyricsPath,
                bytes = lyricsBytes,
                message = "Add lyrics for \$title (\$songId)",
                existingSha = fetchExistingSha(pat, lyricsPath)
            )

            onStep("Uploading instrumental (.mp3)...")
            putFile(
                pat = pat,
                repoPath = instPath,
                bytes = instBytes,
                message = "Add instrumental for \$title (\$songId)",
                existingSha = fetchExistingSha(pat, instPath)
            )

            onStep("Fetching current manifest.json...")
            val (manifestSha, currentManifest) = fetchManifest(pat)

            val newVersion = currentManifest.contentVersion + 1
            val updatedSongs = currentManifest.songs + ManifestSong(
                id = songId,
                title = title.trim(),
                artist = artist.trim().ifEmpty { "Tanora TEV" },
                lyricsFile = lyricsPath,
                instFile = instPath,
                lyricsSha256 = lyricsSha,
                instSha256 = instSha,
                sizeBytes = (lyricsBytes.size + instBytes.size).toLong(),
                folderId = folderId
            )
            val updatedManifest = ContentManifest(
                schemaVersion = 1,
                contentVersion = newVersion,
                updatedAt = isoNow(),
                songs = updatedSongs,
                folders = currentManifest.folders
            )

            onStep("Publishing manifest v\$newVersion...")
            putFile(
                pat = pat,
                repoPath = "manifest.json",
                bytes = ManifestParser.toJson(updatedManifest).toByteArray(Charsets.UTF_8),
                message = "Bump content_version to \$newVersion (\$title)",
                existingSha = manifestSha
            )

            PublishResult(songId = songId, newContentVersion = newVersion, folderId = folderId)
        }
    }

    suspend fun publishFolder(
        pat: String,
        name: String,
        onStep: (String) -> Unit
    ): Result<Pair<ManifestFolder, Int>> = withContext(Dispatchers.IO) {
        runCatching {
            onStep("Updating folders in manifest.json...")
            val (manifestSha, currentManifest) = fetchManifest(pat)
            val folder = ManifestFolder(
                id = "dosie_" + UUID.randomUUID().toString().replace("-", "").take(8),
                name = name.trim(),
                createdAt = System.currentTimeMillis()
            )
            val newVersion = currentManifest.contentVersion + 1
            val updatedManifest = currentManifest.copy(
                contentVersion = newVersion,
                updatedAt = isoNow(),
                folders = currentManifest.folders + folder
            )
            putFile(
                pat = pat,
                repoPath = "manifest.json",
                bytes = ManifestParser.toJson(updatedManifest).toByteArray(Charsets.UTF_8),
                message = "Add folder \${folder.name} (v\$newVersion)",
                existingSha = manifestSha
            )
            folder to newVersion
        }
    }

    suspend fun deleteFolder(
        pat: String,
        folderId: String,
        folderName: String,
        onStep: (String) -> Unit
    ): Result<Int> = withContext(Dispatchers.IO) {
        runCatching {
            onStep("Removing folder from manifest.json...")
            val (manifestSha, currentManifest) = fetchManifest(pat)
            val newVersion = currentManifest.contentVersion + 1
            val updatedSongs = currentManifest.songs.map { s ->
                if (s.folderId == folderId) s.copy(folderId = "") else s
            }
            val updatedManifest = currentManifest.copy(
                contentVersion = newVersion,
                updatedAt = isoNow(),
                songs = updatedSongs,
                folders = currentManifest.folders.filterNot { it.id == folderId }
            )
            putFile(
                pat = pat,
                repoPath = "manifest.json",
                bytes = ManifestParser.toJson(updatedManifest).toByteArray(Charsets.UTF_8),
                message = "Delete folder \$folderName (v\$newVersion)",
                existingSha = manifestSha
            )
            newVersion
        }
    }

    suspend fun deleteSong(
        pat: String,
        song: SongEntity,
        onStep: (String) -> Unit
    ): Result<Int> = withContext(Dispatchers.IO) {
        runCatching {
            val lyricsPath = "songs/\${song.id}.txt"
            val instPath = "instrumentals/\${song.id}_inst.mp3"

            onStep("Removing lyrics from GitHub...")
            fetchExistingSha(pat, lyricsPath)?.let { sha ->
                deleteFile(pat, lyricsPath, sha, "Delete lyrics for \${song.title} (\${song.id})")
            }

            onStep("Removing instrumental from GitHub...")
            fetchExistingSha(pat, instPath)?.let { sha ->
                deleteFile(pat, instPath, sha, "Delete instrumental for \${song.title} (\${song.id})")
            }

            onStep("Updating manifest.json...")
            val (manifestSha, currentManifest) = fetchManifest(pat)
            val newVersion = currentManifest.contentVersion + 1
            val remainingSongs = currentManifest.songs.filterNot { it.id == song.id }
            val updatedManifest = ContentManifest(
                schemaVersion = 1,
                contentVersion = newVersion,
                updatedAt = isoNow(),
                songs = remainingSongs,
                folders = currentManifest.folders
            )

            putFile(
                pat = pat,
                repoPath = "manifest.json",
                bytes = ManifestParser.toJson(updatedManifest).toByteArray(Charsets.UTF_8),
                message = "Delete \${song.title} and bump content_version to \$newVersion",
                existingSha = manifestSha
            )
            newVersion
        }
    }

    private fun fetchExistingSha(pat: String, repoPath: String): String? {
        val request = Request.Builder()
            .url("\$apiBase/repos/\$repo/contents/\$repoPath")
            .header("Authorization", "Bearer \$pat")
            .header("Accept", "application/vnd.github+json")
            .header("X-GitHub-Api-Version", "2022-11-28")
            .build()
        return client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) return@use null
            val body = response.body?.string() ?: return@use null
            JSONObject(body).optString("sha").takeIf { it.isNotBlank() }
        }
    }

    private fun fetchManifest(pat: String): Pair<String?, ContentManifest> {
        val request = Request.Builder()
            .url("\$apiBase/repos/\$repo/contents/manifest.json")
            .header("Authorization", "Bearer \$pat")
            .header("Accept", "application/vnd.github+json")
            .header("X-GitHub-Api-Version", "2022-11-28")
            .build()
        return client.newCall(request).execute().use { response ->
            if (response.code == 404) {
                return@use null to ContentManifest(1, 0, isoNow(), emptyList())
            }
            if (!response.isSuccessful) {
                error("Failed to fetch manifest.json (HTTP \${response.code})")
            }
            val json = JSONObject(response.body?.string() ?: error("Empty manifest response"))
            val sha = json.getString("sha")
            val encoded = json.getString("content").replace("\\n", "")
            val decoded = String(Base64.decode(encoded, Base64.DEFAULT), Charsets.UTF_8)
            sha to ManifestParser.parse(decoded)
        }
    }

    private fun putFile(
        pat: String,
        repoPath: String,
        bytes: ByteArray,
        message: String,
        existingSha: String?
    ) {
        val payload = JSONObject().apply {
            put("message", message)
            put("content", Base64.encodeToString(bytes, Base64.NO_WRAP))
            if (!existingSha.isNullOrBlank()) {
                put("sha", existingSha)
            }
        }
        val request = Request.Builder()
            .url("\$apiBase/repos/\$repo/contents/\$repoPath")
            .header("Authorization", "Bearer \$pat")
            .header("Accept", "application/vnd.github+json")
            .header("X-GitHub-Api-Version", "2022-11-28")
            .put(payload.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) {
                val detail = response.body?.string().orEmpty().take(200)
                error("GitHub PUT \$repoPath failed (\${response.code}): \$detail")
            }
        }
    }

    private fun deleteFile(
        pat: String,
        repoPath: String,
        sha: String,
        message: String
    ) {
        val payload = JSONObject().apply {
            put("message", message)
            put("sha", sha)
        }
        val request = Request.Builder()
            .url("\$apiBase/repos/\$repo/contents/\$repoPath")
            .header("Authorization", "Bearer \$pat")
            .header("Accept", "application/vnd.github+json")
            .header("X-GitHub-Api-Version", "2022-11-28")
            .delete(payload.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful && response.code != 404) {
                val detail = response.body?.string().orEmpty().take(200)
                error("GitHub DELETE \$repoPath failed (\${response.code}): \$detail")
            }
        }
    }

    private fun isoNow(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
        sdf.timeZone = TimeZone.getTimeZone("UTC")
        return sdf.format(Date())
    }
}
`,
  },
];
