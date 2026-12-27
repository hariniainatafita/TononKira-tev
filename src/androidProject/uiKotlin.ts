import type { AndroidProjectFile } from './types';

export const UI_KOTLIN_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/theme/Color.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Exact TK.TEV dark mode Material 3 color palette.',
    content: `package com.tonokira.voromahery.ui.theme

import androidx.compose.ui.graphics.Color

val TkPrimary = Color(0xFFB794F6)
val TkOnPrimary = Color(0xFF1E1B4B)
val TkPrimaryContainer = Color(0xFF4C1D95)
val TkOnPrimaryContainer = Color(0xFFE9D5FF)
val TkSecondary = Color(0xFFF472B6)
val TkOnSecondary = Color(0xFF4A0E2E)
val TkSecondaryContainer = Color(0xFF831843)
val TkOnSecondaryContainer = Color(0xFFFBCFE8)
val TkTertiary = Color(0xFF34D399)
val TkBackground = Color(0xFF0F0F19)
val TkOnBackground = Color(0xFFE8E6F0)
val TkSurface = Color(0xFF1C1C2B)
val TkOnSurface = Color(0xFFE8E6F0)
val TkSurfaceVariant = Color(0xFF2A2A3D)
val TkOnSurfaceVariant = Color(0xFFA0A0B8)
val TkOutline = Color(0xFF3F3F55)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/theme/Type.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Heavy sans-serif Material 3 typography scale.',
    content: `package com.tonokira.voromahery.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val TonokiraTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Black,
        fontSize = 34.sp,
        lineHeight = 40.sp,
        letterSpacing = (-0.5).sp
    ),
    headlineLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 34.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 28.sp
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.5.sp
    )
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/theme/Shape.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Rounded Material 3 shape hierarchy (8dp to 28dp).',
    content: `package com.tonokira.voromahery.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.unit.dp

val TonokiraShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(28.dp)
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/theme/Theme.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Dynamic dark MaterialTheme supporting 4 accent gradients and 3 dark background modes.',
    content: `package com.tonokira.voromahery.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import com.tonokira.voromahery.data.AppSettings

@Composable
fun TonokiraTheme(
    accentColor: String = AppSettings.ACCENT_LAVANDE,
    themeMode: String = AppSettings.THEME_DARK,
    content: @Composable () -> Unit
) {
    val (primary, primaryContainer, onPrimaryContainer, secondary, secondaryContainer, onSecondaryContainer) =
        when (accentColor) {
            AppSettings.ACCENT_MAVOKELY -> AccentPalette(
                primary = Color(0xFFF472B6),
                primaryContainer = Color(0xFF831843),
                onPrimaryContainer = Color(0xFFFCE7F3),
                secondary = Color(0xFFFB7185),
                secondaryContainer = Color(0xFF881337),
                onSecondaryContainer = Color(0xFFFFE4E6)
            )
            AppSettings.ACCENT_MAINTSO -> AccentPalette(
                primary = Color(0xFF34D399),
                primaryContainer = Color(0xFF065F46),
                onPrimaryContainer = Color(0xFFD1FAE5),
                secondary = Color(0xFF10B981),
                secondaryContainer = Color(0xFF064E3B),
                onSecondaryContainer = Color(0xFFA7F3D0)
            )
            AppSettings.ACCENT_VOLAMENA -> AccentPalette(
                primary = Color(0xFFFBBF24),
                primaryContainer = Color(0xFF78350F),
                onPrimaryContainer = Color(0xFFFEF3C7),
                secondary = Color(0xFFF59E0B),
                secondaryContainer = Color(0xFF92400E),
                onSecondaryContainer = Color(0xFFFDE68A)
            )
            else -> AccentPalette(
                primary = TkPrimary,
                primaryContainer = TkPrimaryContainer,
                onPrimaryContainer = TkOnPrimaryContainer,
                secondary = TkSecondary,
                secondaryContainer = TkSecondaryContainer,
                onSecondaryContainer = TkOnSecondaryContainer
            )
        }

    val (background, surface, surfaceVariant, outline) = when (themeMode) {
        AppSettings.THEME_AMOLED -> BackgroundPalette(
            background = Color(0xFF000000),
            surface = Color(0xFF0D0D14),
            surfaceVariant = Color(0xFF1A1A26),
            outline = Color(0xFF2E2E40)
        )
        AppSettings.THEME_NIGHT_BLUE -> BackgroundPalette(
            background = Color(0xFF0A1120),
            surface = Color(0xFF131D33),
            surfaceVariant = Color(0xFF1E2B47),
            outline = Color(0xFF334466)
        )
        else -> BackgroundPalette(
            background = TkBackground,
            surface = TkSurface,
            surfaceVariant = TkSurfaceVariant,
            outline = TkOutline
        )
    }

    val colorScheme = darkColorScheme(
        primary = primary,
        onPrimary = Color(0xFF141226),
        primaryContainer = primaryContainer,
        onPrimaryContainer = onPrimaryContainer,
        secondary = secondary,
        onSecondary = Color(0xFF2A0C1B),
        secondaryContainer = secondaryContainer,
        onSecondaryContainer = onSecondaryContainer,
        tertiary = TkTertiary,
        background = background,
        onBackground = TkOnBackground,
        surface = surface,
        onSurface = TkOnSurface,
        surfaceVariant = surfaceVariant,
        onSurfaceVariant = TkOnSurfaceVariant,
        outline = outline
    )

    MaterialTheme(
        colorScheme = colorScheme,
        typography = TonokiraTypography,
        shapes = TonokiraShapes,
        content = content
    )
}

private data class AccentPalette(
    val primary: Color,
    val primaryContainer: Color,
    val onPrimaryContainer: Color,
    val secondary: Color,
    val secondaryContainer: Color,
    val onSecondaryContainer: Color
)

private data class BackgroundPalette(
    val background: Color,
    val surface: Color,
    val surfaceVariant: Color,
    val outline: Color
)
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/components/GradientArt.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Deterministic 14-gradient artwork generator keyed by song ID hash.',
    content: `package com.tonokira.voromahery.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.abs

data class SongGradient(
    val start: Color,
    val end: Color,
    val accent: Color
)

object SongGradients {
    val palette: List<SongGradient> = listOf(
        SongGradient(Color(0xFF7C3AED), Color(0xFF4C1D95), Color(0xFFB794F6)),
        SongGradient(Color(0xFFEC4899), Color(0xFF9D174D), Color(0xFFF472B6)),
        SongGradient(Color(0xFF06B6D4), Color(0xFF155E75), Color(0xFF67E8F9)),
        SongGradient(Color(0xFF10B981), Color(0xFF065F46), Color(0xFF34D399)),
        SongGradient(Color(0xFFF59E0B), Color(0xFF92400E), Color(0xFFFCD34D)),
        SongGradient(Color(0xFFA78BFA), Color(0xFF5B21B6), Color(0xFFDDD6FE)),
        SongGradient(Color(0xFFFB7185), Color(0xFF9F1239), Color(0xFFFDA4AF)),
        SongGradient(Color(0xFF818CF8), Color(0xFF3730A3), Color(0xFFA5B4FC)),
        SongGradient(Color(0xFF14B8A6), Color(0xFF115E59), Color(0xFF5EEAD4)),
        SongGradient(Color(0xFFD946EF), Color(0xFF701A75), Color(0xFFF0ABFC)),
        SongGradient(Color(0xFF38BDF8), Color(0xFF075985), Color(0xFF7DD3FC)),
        SongGradient(Color(0xFFF97316), Color(0xFF9A3412), Color(0xFFFDBA74)),
        SongGradient(Color(0xFF34D399), Color(0xFF047857), Color(0xFF6EE7B7)),
        SongGradient(Color(0xFF6366F1), Color(0xFF312E81), Color(0xFFC4B5FD))
    )

    fun forId(id: String): SongGradient {
        val index = abs(id.hashCode()) % palette.size
        return palette[index]
    }
}

@Composable
fun GradientArt(
    id: String,
    size: Dp,
    cornerRadius: Dp = 18.dp,
    showIcon: Boolean = true,
    modifier: Modifier = Modifier
) {
    val g = SongGradients.forId(id)
    Box(
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(cornerRadius))
            .background(Brush.linearGradient(listOf(g.start, g.end))),
        contentAlignment = Alignment.Center
    ) {
        if (showIcon) {
            Icon(
                imageVector = Icons.Rounded.MusicNote,
                contentDescription = null,
                tint = Color.White.copy(alpha = 0.92f),
                modifier = Modifier.size(size * 0.45f)
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/components/SearchBar.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Dark surfaceVariant search input with clear button.',
    content: `package com.tonokira.voromahery.ui.components

import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tonokira.voromahery.R

@Composable
fun SearchBar(
    query: String,
    onQueryChange: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surfaceVariant
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Rounded.Search,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.width(10.dp))
            BasicTextField(
                value = query,
                onValueChange = onQueryChange,
                singleLine = true,
                textStyle = MaterialTheme.typography.bodyLarge.copy(
                    color = MaterialTheme.colorScheme.onSurface
                ),
                cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                modifier = Modifier.weight(1f),
                decorationBox = { innerTextField ->
                    if (query.isEmpty()) {
                        Text(
                            text = stringResource(R.string.search_hint),
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    innerTextField()
                }
            )
            if (query.isNotEmpty()) {
                IconButton(onClick = { onQueryChange("") }) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/components/SongCard.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Animated song card with GradientArt, equalizer overlay, lyrics badge, optional VAOVAO badge, long-press support, and glowing play button.',
    content: `package com.tonokira.voromahery.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Lyrics
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.tonokira.voromahery.R
import com.tonokira.voromahery.data.SongEntity

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun SongCard(
    song: SongEntity,
    isCurrentSong: Boolean,
    isPlaying: Boolean,
    onCardClick: () -> Unit,
    onPlayClick: () -> Unit,
    modifier: Modifier = Modifier,
    animateButtons: Boolean = true,
    showNewBadge: Boolean = false,
    onLongClick: (() -> Unit)? = null
) {
    val gradient = SongGradients.forId(song.id)
    val glowAlpha = if (animateButtons) {
        val infinite = rememberInfiniteTransition(label = "playGlow")
        val animated by infinite.animateFloat(
            initialValue = 0.4f,
            targetValue = 0.7f,
            animationSpec = infiniteRepeatable(
                animation = tween(durationMillis = 1200),
                repeatMode = RepeatMode.Reverse
            ),
            label = "glowAlpha"
        )
        animated
    } else {
        0.5f
    }

    val containerColor = if (isCurrentSong) {
        MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f)
    } else {
        MaterialTheme.colorScheme.surface
    }

    val cardModifier = if (onLongClick != null) {
        modifier
            .fillMaxWidth()
            .animateContentSize()
            .combinedClickable(onClick = onCardClick, onLongClick = onLongClick)
    } else {
        modifier
            .fillMaxWidth()
            .animateContentSize()
            .clickable(onClick = onCardClick)
    }

    Card(
        modifier = cardModifier,
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = containerColor),
        elevation = CardDefaults.cardElevation(
            defaultElevation = if (isCurrentSong) 8.dp else 0.dp
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(modifier = Modifier.size(72.dp)) {
                GradientArt(id = song.id, size = 72.dp, cornerRadius = 18.dp)
                this@Row.AnimatedVisibility(
                    visible = isCurrentSong && isPlaying,
                    enter = fadeIn() + scaleIn(initialScale = 0.6f),
                    exit = fadeOut() + scaleOut(targetScale = 0.6f)
                ) {
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Color.Black.copy(alpha = 0.52f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.GraphicEq,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier
                                .size(30.dp)
                                .alpha(0.65f + glowAlpha * 0.35f)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = song.title,
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f, fill = false)
                    )
                    if (showNewBadge) {
                        Spacer(modifier = Modifier.width(6.dp))
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = MaterialTheme.colorScheme.secondaryContainer
                        ) {
                            Text(
                                text = "VAOVAO",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSecondaryContainer,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = song.artist,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(6.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Rounded.Lyrics,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(13.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = stringResource(R.string.badge_lyrics_inst),
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                        color = MaterialTheme.colorScheme.primary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            Spacer(modifier = Modifier.width(10.dp))

            Box(
                modifier = Modifier.size(54.dp),
                contentAlignment = Alignment.Center
            ) {
                if (isCurrentSong && isPlaying && animateButtons) {
                    Box(
                        modifier = Modifier
                            .size(54.dp)
                            .clip(CircleShape)
                            .background(gradient.accent.copy(alpha = glowAlpha * 0.6f))
                    )
                }
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(gradient.start, gradient.end)))
                        .clickable(onClick = onPlayClick),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (isCurrentSong && isPlaying) {
                            Icons.Rounded.Pause
                        } else {
                            Icons.Rounded.PlayArrow
                        },
                        contentDescription = stringResource(
                            if (isCurrentSong && isPlaying) R.string.cd_pause else R.string.cd_play
                        ),
                        tint = Color.White,
                        modifier = Modifier.size(26.dp)
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/components/MiniPlayer.kt',
    category: 'UI Theme & Components',
    language: 'kotlin',
    summary: 'Bottom floating mini player with top gradient progress bar.',
    content: `package com.tonokira.voromahery.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.tonokira.voromahery.R
import com.tonokira.voromahery.data.SongEntity

@Composable
fun MiniPlayer(
    song: SongEntity,
    isPlaying: Boolean,
    progress: Float,
    onClick: () -> Unit,
    onPlayPause: () -> Unit,
    modifier: Modifier = Modifier
) {
    val gradient = SongGradients.forId(song.id)

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surfaceVariant,
        shadowElevation = 12.dp
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(MaterialTheme.colorScheme.outline.copy(alpha = 0.35f))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(progress.coerceIn(0f, 1f))
                        .height(3.dp)
                        .background(Brush.horizontalGradient(listOf(gradient.start, gradient.accent)))
                )
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                GradientArt(id = song.id, size = 44.dp, cornerRadius = 12.dp)
                Spacer(modifier = Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = song.title,
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = song.artist,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(gradient.start, gradient.end)))
                        .clickable(onClick = onPlayPause),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = stringResource(if (isPlaying) R.string.cd_pause else R.string.cd_play),
                        tint = Color.White
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/viewmodel/MainViewModel.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Manages asset seeding, search/filter state, favorites, settings, folders, sync logs, and storage cleanup.',
    content: `package com.tonokira.voromahery.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tonokira.voromahery.App
import com.tonokira.voromahery.data.AppSettings
import com.tonokira.voromahery.data.FolderEntity
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.data.SyncLogEntry
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.sync.SyncResult
import com.tonokira.voromahery.sync.SyncWorker
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

enum class SongFilter { ALL, FAVORITES, NEW, INSTRUMENTAL }

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as App
    private val repository = app.repository
    private val syncManager = app.syncManager
    private val prefs = app.prefs
    private val settingsRepo = app.settingsRepository

    private val _isSeeding = MutableStateFlow(true)
    val isSeeding: StateFlow<Boolean> = _isSeeding.asStateFlow()

    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing: StateFlow<Boolean> = _isRefreshing.asStateFlow()

    private val _query = MutableStateFlow("")
    val query: StateFlow<String> = _query.asStateFlow()

    private val _filter = MutableStateFlow(SongFilter.ALL)
    val filter: StateFlow<SongFilter> = _filter.asStateFlow()

    private val _syncEvents = MutableSharedFlow<SyncResult>()
    val syncEvents = _syncEvents.asSharedFlow()

    val settings: StateFlow<AppSettings> = settingsRepo.settings
    val syncLogs: StateFlow<List<SyncLogEntry>> = settingsRepo.syncLogs
    val lastRemoteVersion: StateFlow<Int> = settingsRepo.lastRemoteVersion
    val lastSyncSummary: StateFlow<String> = settingsRepo.lastSyncSummary

    val allSongs: StateFlow<List<SongEntity>> = repository.observeAllSongs()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val folders: StateFlow<List<FolderEntity>> = app.database.songDao().getFolders()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val songs: StateFlow<List<SongEntity>> = combine(
        repository.observeAllSongs(),
        _query,
        _filter
    ) { all, q, filter ->
        val sevenDaysAgo = System.currentTimeMillis() - 7L * 24L * 60L * 60L * 1000L
        all.filter { song ->
            val matchesQuery = q.isBlank() ||
                song.title.contains(q, ignoreCase = true) ||
                song.artist.contains(q, ignoreCase = true)
            val matchesFilter = when (filter) {
                SongFilter.ALL -> true
                SongFilter.FAVORITES -> song.isFavorite
                SongFilter.NEW -> song.dateAdded >= sevenDaysAgo
                SongFilter.INSTRUMENTAL -> song.isDownloaded
            }
            matchesQuery && matchesFilter
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init {
        viewModelScope.launch {
            repository.seedIfDatabaseEmpty()
            _isSeeding.value = false
            if (settingsRepo.settings.value.syncOnOpen && prefs.shouldAutoSyncOnOpen()) {
                refreshCatalog()
            }
        }
    }

    fun onQueryChange(newQuery: String) {
        _query.value = newQuery
    }

    fun onFilterChange(newFilter: SongFilter) {
        _filter.value = newFilter
    }

    fun refreshCatalog() {
        if (_isRefreshing.value) return
        viewModelScope.launch {
            _isRefreshing.value = true
            val result = syncManager.sync()
            _isRefreshing.value = false
            _syncEvents.emit(result)
        }
    }

    fun toggleFavorite(song: SongEntity) {
        viewModelScope.launch {
            repository.toggleFavorite(song)
        }
    }

    fun updateSettings(transform: (AppSettings) -> AppSettings) {
        val prev = settingsRepo.settings.value
        settingsRepo.update(transform)
        val next = settingsRepo.settings.value
        prefs.wifiOnlySync = next.syncWifiOnly
        if (prev.syncAuto != next.syncAuto ||
            prev.syncIntervalHours != next.syncIntervalHours ||
            prev.syncWifiOnly != next.syncWifiOnly
        ) {
            SyncWorker.schedulePeriodic(
                context = app,
                enabled = next.syncAuto,
                intervalHours = next.syncIntervalHours,
                wifiOnly = next.syncWifiOnly
            )
        }
        if (prev.playbackSpeed != next.playbackSpeed) {
            PlayerHolder.setPlaybackSpeed(next.playbackSpeed)
        }
    }

    fun clearDownloadedFilesAndResync() {
        viewModelScope.launch {
            repository.deleteDownloadedMediaFiles()
            prefs.contentVersion = 0
            refreshCatalog()
        }
    }

    fun getLastSyncAt(): Long = prefs.lastSyncAt

    fun getLibraryStorageBytes(): Long = repository.getLibraryStorageBytes()

    fun clearCache(): Long = repository.clearTemporaryCache()

    fun getCacheSizeBytes(): Long = repository.getCacheSizeBytes()

    fun getContentVersion(): Int = prefs.contentVersion
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/viewmodel/PlayerViewModel.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Loads lyrics for the active song and coordinates favorite toggling with Room and PlayerHolder.',
    content: `package com.tonokira.voromahery.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tonokira.voromahery.App
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.playback.PlayerHolder
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class PlayerViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = (application as App).repository

    private val _song = MutableStateFlow<SongEntity?>(null)
    val song: StateFlow<SongEntity?> = _song.asStateFlow()

    private val _lyrics = MutableStateFlow("")
    val lyrics: StateFlow<String> = _lyrics.asStateFlow()

    fun loadSong(songId: String) {
        viewModelScope.launch {
            val loaded = repository.getSongById(songId)
            _song.value = loaded
            if (loaded != null) {
                _lyrics.value = repository.readLyrics(loaded)
                repository.observeSong(songId).collect { latest ->
                    if (latest != null) {
                        _song.value = latest
                        PlayerHolder.syncCurrentSongMetadata(latest)
                    }
                }
            }
        }
    }

    fun toggleFavorite() {
        val current = _song.value ?: return
        viewModelScope.launch {
            repository.toggleFavorite(current)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/viewmodel/AdminViewModel.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Manages encrypted PAT persistence, Admin-only genre folders, and GitHub Contents API song publishing steps.',
    content: `package com.tonokira.voromahery.ui.viewmodel

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tonokira.voromahery.App
import com.tonokira.voromahery.admin.AdminAuth
import com.tonokira.voromahery.admin.AdminUploader
import com.tonokira.voromahery.data.FolderEntity
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.playback.PlayerHolder
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.io.File

data class AdminUiState(
    val pat: String = "",
    val title: String = "",
    val artist: String = "",
    val selectedFolderId: String = "",
    val lyricsUri: Uri? = null,
    val lyricsName: String = "",
    val instUri: Uri? = null,
    val instName: String = "",
    val isPublishing: Boolean = false,
    val statusMessage: String = "",
    val isSuccess: Boolean = false
)

class AdminViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as App
    private val uploader = AdminUploader()

    private val _state = MutableStateFlow(AdminUiState(pat = app.prefs.githubPat))
    val state: StateFlow<AdminUiState> = _state.asStateFlow()

    val songs: StateFlow<List<SongEntity>> = app.repository.observeAllSongs()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val folders: StateFlow<List<FolderEntity>> = app.database.songDao().getFolders()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun updatePat(value: String) {
        app.prefs.githubPat = value
        _state.value = _state.value.copy(pat = value)
    }

    fun updateTitle(value: String) {
        _state.value = _state.value.copy(title = value)
    }

    fun updateArtist(value: String) {
        _state.value = _state.value.copy(artist = value)
    }

    fun setSelectedFolderId(folderId: String) {
        _state.value = _state.value.copy(selectedFolderId = folderId)
    }

    fun setLyricsFile(uri: Uri, displayName: String) {
        _state.value = _state.value.copy(lyricsUri = uri, lyricsName = displayName)
    }

    fun setInstFile(uri: Uri, displayName: String) {
        _state.value = _state.value.copy(instUri = uri, instName = displayName)
    }

    fun createFolder(name: String) {
        val pat = _state.value.pat.trim()
        val cleanName = name.trim()
        if (pat.isBlank() || cleanName.isBlank()) {
            _state.value = _state.value.copy(
                statusMessage = "Fenoy ny GitHub PAT sy ny anaran'ny dosie.",
                isSuccess = false
            )
            return
        }
        viewModelScope.launch {
            _state.value = _state.value.copy(
                isPublishing = true,
                statusMessage = "Mamorona dosie \$cleanName...",
                isSuccess = false
            )
            val result = uploader.publishFolder(pat = pat, name = cleanName) { step ->
                _state.value = _state.value.copy(statusMessage = step)
            }
            result.onSuccess { (folder, newVersion) ->
                app.database.songDao().upsertFolder(
                    FolderEntity(id = folder.id, name = folder.name, createdAt = folder.createdAt)
                )
                app.prefs.contentVersion = newVersion
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = true,
                    selectedFolderId = folder.id,
                    statusMessage = "Voamorona ny dosie \${folder.name} (v\$newVersion)."
                )
            }.onFailure { err ->
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = false,
                    statusMessage = err.message ?: "Tsy nahomby ny famoronana dosie."
                )
            }
        }
    }

    fun deleteFolder(folder: FolderEntity) {
        val pat = _state.value.pat.trim()
        if (pat.isBlank()) {
            _state.value = _state.value.copy(
                statusMessage = "Fenoy aloha ny GitHub PAT alohan'ny hamafana dosie.",
                isSuccess = false
            )
            return
        }
        viewModelScope.launch {
            _state.value = _state.value.copy(
                isPublishing = true,
                statusMessage = "Mamafa dosie \${folder.name}...",
                isSuccess = false
            )
            val result = uploader.deleteFolder(
                pat = pat,
                folderId = folder.id,
                folderName = folder.name
            ) { step ->
                _state.value = _state.value.copy(statusMessage = step)
            }
            result.onSuccess { newVersion ->
                val affected = songs.value.filter { it.folderId == folder.id }
                affected.forEach { s ->
                    app.database.songDao().upsert(s.copy(folderId = ""))
                }
                app.database.songDao().deleteFolder(folder.id)
                if (_state.value.selectedFolderId == folder.id) {
                    _state.value = _state.value.copy(selectedFolderId = "")
                }
                app.prefs.contentVersion = newVersion
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = true,
                    statusMessage = "Voafafa ny dosie \${folder.name} (v\$newVersion)."
                )
            }.onFailure { err ->
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = false,
                    statusMessage = err.message ?: "Tsy nahomby ny famafana dosie."
                )
            }
        }
    }

    fun publish() {
        val s = _state.value
        val lyricsUri = s.lyricsUri
        val instUri = s.instUri
        if (s.pat.isBlank() || s.title.isBlank() || lyricsUri == null || instUri == null) {
            _state.value = s.copy(
                statusMessage = "Fenoy PAT, lohateny, tononkira (.txt), ary instrumentale (.mp3).",
                isSuccess = false
            )
            return
        }

        viewModelScope.launch {
            _state.value = _state.value.copy(isPublishing = true, statusMessage = "Mamaky fichiers...", isSuccess = false)
            val cr = app.contentResolver
            val lyricsBytes = runCatching {
                cr.openInputStream(lyricsUri)?.use { it.readBytes() } ?: error("Tsy voavaky ny tononkira")
            }.getOrElse {
                _state.value = _state.value.copy(isPublishing = false, statusMessage = it.message ?: "Hadisoana tononkira")
                return@launch
            }
            val instBytes = runCatching {
                cr.openInputStream(instUri)?.use { it.readBytes() } ?: error("Tsy voavaky ny instrumentale")
            }.getOrElse {
                _state.value = _state.value.copy(isPublishing = false, statusMessage = it.message ?: "Hadisoana instrumentale")
                return@launch
            }

            val result = uploader.publishSong(
                pat = s.pat.trim(),
                title = s.title,
                artist = s.artist,
                lyricsBytes = lyricsBytes,
                instBytes = instBytes,
                folderId = s.selectedFolderId,
                onStep = { step ->
                    _state.value = _state.value.copy(statusMessage = step)
                }
            )

            result.onSuccess { pub ->
                val songsDir = File(app.filesDir, "songs").apply { mkdirs() }
                val instDir = File(app.filesDir, "instrumentals").apply { mkdirs() }
                val localLyrics = File(songsDir, "\${pub.songId}.txt").apply { writeBytes(lyricsBytes) }
                val localInst = File(instDir, "\${pub.songId}_inst.mp3").apply { writeBytes(instBytes) }
                app.database.songDao().upsert(
                    SongEntity(
                        id = pub.songId,
                        title = s.title.trim(),
                        artist = s.artist.trim().ifEmpty { "Tanora TEV" },
                        lyricsPath = localLyrics.absolutePath,
                        instPath = localInst.absolutePath,
                        lyricsSha256 = AdminAuth.sha256Hex(lyricsBytes),
                        instSha256 = AdminAuth.sha256Hex(instBytes),
                        dateAdded = System.currentTimeMillis(),
                        isFavorite = false,
                        isDownloaded = true,
                        folderId = pub.folderId
                    )
                )
                app.prefs.contentVersion = pub.newContentVersion
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = true,
                    title = "",
                    artist = "",
                    lyricsUri = null,
                    lyricsName = "",
                    instUri = null,
                    instName = "",
                    statusMessage = "Voalefa \${pub.songId} (manifest v\${pub.newContentVersion})."
                )
            }.onFailure { err ->
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = false,
                    statusMessage = err.message ?: "Tsy nahomby ny fandefasana."
                )
            }
        }
    }

    fun deleteSong(song: SongEntity) {
        val pat = _state.value.pat.trim()
        if (pat.isBlank()) {
            _state.value = _state.value.copy(
                statusMessage = "Fenoy aloha ny GitHub PAT alohan'ny hamafana.",
                isSuccess = false
            )
            return
        }
        viewModelScope.launch {
            _state.value = _state.value.copy(
                isPublishing = true,
                statusMessage = "Mamafa \${song.title}...",
                isSuccess = false
            )
            val result = uploader.deleteSong(pat = pat, song = song) { step ->
                _state.value = _state.value.copy(statusMessage = step)
            }
            result.onSuccess { newVersion ->
                PlayerHolder.stopIfCurrent(song.id)
                File(song.lyricsPath).delete()
                File(song.instPath).delete()
                app.database.songDao().delete(song.id)
                app.prefs.contentVersion = newVersion
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = true,
                    statusMessage = "Voafafa \${song.title} (manifest v\$newVersion)."
                )
            }.onFailure { err ->
                _state.value = _state.value.copy(
                    isPublishing = false,
                    isSuccess = false,
                    statusMessage = err.message ?: "Tsy nahomby ny famafana."
                )
            }
        }
    }

    fun changeAdminPassword(currentPassword: String, newPassword: String, confirmPassword: String) {
        if (!AdminAuth.verifyPassword(app.prefs, currentPassword)) {
            _state.value = _state.value.copy(
                statusMessage = "Diso ny tenimiafina ankehitriny.",
                isSuccess = false
            )
            return
        }
        if (newPassword.length < 6) {
            _state.value = _state.value.copy(
                statusMessage = "Tokony ho 6 litera farafahakeliny ny tenimiafina.",
                isSuccess = false
            )
            return
        }
        if (newPassword != confirmPassword) {
            _state.value = _state.value.copy(
                statusMessage = "Tsy mitovy ny tenimiafina vaovao.",
                isSuccess = false
            )
            return
        }
        AdminAuth.updatePassword(app.prefs, newPassword)
        _state.value = _state.value.copy(
            statusMessage = "Voahova ny tenimiafina admin.",
            isSuccess = true
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/screens/MainScreen.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Malagasy song catalog with drawer hamburger button, 5-tap secret TK.TEV emblem, Admin genre folder chips, long-press playlist sheet, and MiniPlayer.',
    content: `package com.tonokira.voromahery.ui.screens

import android.widget.Toast
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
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
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.Menu
import androidx.compose.material.icons.rounded.QueueMusic
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.tonokira.voromahery.R
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.sync.SyncResult
import com.tonokira.voromahery.ui.components.MiniPlayer
import com.tonokira.voromahery.ui.components.SearchBar
import com.tonokira.voromahery.ui.components.SongCard
import com.tonokira.voromahery.ui.viewmodel.LibraryViewModel
import com.tonokira.voromahery.ui.viewmodel.MainViewModel
import com.tonokira.voromahery.ui.viewmodel.SongFilter

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen(
    viewModel: MainViewModel,
    libraryViewModel: LibraryViewModel,
    onOpenDrawer: () -> Unit,
    onOpenPlayer: (String) -> Unit,
    onUnlockAdmin: () -> Unit,
    screenTitle: String? = null,
    fixedFilter: SongFilter? = null,
    filterArtist: String? = null,
    filterPlaylistId: String? = null,
    filterFolderId: String? = null,
    showBackButton: Boolean = false,
    onBack: () -> Unit = {}
) {
    val context = LocalContext.current
    val isSeeding by viewModel.isSeeding.collectAsStateWithLifecycle()
    val isRefreshing by viewModel.isRefreshing.collectAsStateWithLifecycle()
    val allSongs by viewModel.allSongs.collectAsStateWithLifecycle()
    val folders by viewModel.folders.collectAsStateWithLifecycle()
    val playlists by libraryViewModel.playlists.collectAsStateWithLifecycle()
    val settings by viewModel.settings.collectAsStateWithLifecycle()
    val query by viewModel.query.collectAsStateWithLifecycle()
    val playback by PlayerHolder.state.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }

    val playlistSongs by remember(filterPlaylistId) {
        if (filterPlaylistId != null) {
            libraryViewModel.songsInPlaylist(filterPlaylistId)
        } else {
            kotlinx.coroutines.flow.flowOf(emptyList<SongEntity>())
        }
    }.collectAsStateWithLifecycle(initialValue = emptyList())

    var selectedFolderChip by remember(filterFolderId) { mutableStateOf(filterFolderId ?: "") }
    var songForPlaylist by remember { mutableStateOf<SongEntity?>(null) }

    // Hidden admin access: 5 taps on the TK.TEV emblem within 3 seconds.
    val logoTapTimestamps = remember { mutableStateListOf<Long>() }

    val sevenDaysAgo = remember { System.currentTimeMillis() - 7L * 24L * 60L * 60L * 1000L }

    val baseSongs = when {
        filterPlaylistId != null -> playlistSongs
        filterArtist != null -> allSongs.filter {
            it.artist.ifBlank { "Tanora TEV" }.equals(filterArtist, ignoreCase = true)
        }
        filterFolderId != null -> allSongs.filter { it.folderId == filterFolderId }
        fixedFilter == SongFilter.FAVORITES -> allSongs.filter { it.isFavorite }
        fixedFilter == SongFilter.NEW -> allSongs.filter { it.dateAdded >= sevenDaysAgo }
        fixedFilter == SongFilter.INSTRUMENTAL -> allSongs.filter { s ->
            s.isDownloaded && (selectedFolderChip.isBlank() || s.folderId == selectedFolderChip)
        }
        else -> allSongs.filter { s ->
            selectedFolderChip.isBlank() || s.folderId == selectedFolderChip
        }
    }

    val displayedSongs = baseSongs.filter { song ->
        query.isBlank() ||
            song.title.contains(query, ignoreCase = true) ||
            song.artist.contains(query, ignoreCase = true)
    }

    LaunchedEffect(Unit) {
        viewModel.syncEvents.collect { result ->
            when (result) {
                is SyncResult.AlreadyUpToDate -> {
                    Toast.makeText(
                        context,
                        "Efa nohavaozina",
                        Toast.LENGTH_SHORT
                    ).show()
                }
                is SyncResult.Downloaded -> {
                    val msg = if (result.count == 0) {
                        "Efa nohavaozina"
                    } else {
                        "\${result.count} hira vaovao"
                    }
                    Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
                }
                is SyncResult.NoInternet, is SyncResult.Failed -> {
                    snackbarHostState.showSnackbar("Tsy misy internet")
                }
            }
        }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(280.dp)
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                Color.Transparent
                            )
                        )
                    )
            )

            if (isSeeding) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(32.dp),
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Image(
                        painter = painterResource(R.drawable.tk_tev_emblem),
                        contentDescription = stringResource(R.string.cd_emblem),
                        modifier = Modifier
                            .size(96.dp)
                            .clip(CircleShape),
                        contentScale = ContentScale.Crop
                    )
                    Spacer(modifier = Modifier.height(20.dp))
                    CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.height(14.dp))
                    Text(
                        text = stringResource(R.string.seeding_title),
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = stringResource(R.string.seeding_subtitle),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            } else {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .systemBarsPadding()
                        .padding(bottom = innerPadding.calculateBottomPadding())
                ) {
                    // Header row: hamburger icon (or back arrow) + emblem + title + sync
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 10.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (showBackButton) {
                            IconButton(onClick = onBack) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                                    contentDescription = "Hiverina",
                                    tint = MaterialTheme.colorScheme.onBackground
                                )
                            }
                        } else {
                            IconButton(onClick = onOpenDrawer) {
                                Icon(
                                    imageVector = Icons.Rounded.Menu,
                                    contentDescription = "Menu",
                                    tint = MaterialTheme.colorScheme.onBackground
                                )
                            }
                        }

                        if (screenTitle == null) {
                            Image(
                                painter = painterResource(R.drawable.tk_tev_emblem),
                                contentDescription = stringResource(R.string.cd_emblem),
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(CircleShape)
                                    .clickable(
                                        interactionSource = remember { MutableInteractionSource() },
                                        indication = null
                                    ) {
                                        val now = System.currentTimeMillis()
                                        logoTapTimestamps.removeAll { now - it > 3000L }
                                        logoTapTimestamps.add(now)
                                        if (logoTapTimestamps.size >= 5) {
                                            logoTapTimestamps.clear()
                                            onUnlockAdmin()
                                        }
                                    }
                            )
                            Spacer(modifier = Modifier.width(10.dp))
                        }

                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = screenTitle ?: stringResource(R.string.header_title),
                                style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Black),
                                color = MaterialTheme.colorScheme.onBackground,
                                maxLines = 1
                            )
                            if (screenTitle == null) {
                                Text(
                                    text = stringResource(R.string.header_subtitle),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1
                                )
                            }
                        }

                        IconButton(onClick = { viewModel.refreshCatalog() }) {
                            Icon(
                                imageVector = Icons.Rounded.Refresh,
                                contentDescription = stringResource(R.string.cd_sync),
                                tint = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    SearchBar(
                        query = query,
                        onQueryChange = viewModel::onQueryChange,
                        modifier = Modifier.padding(horizontal = 16.dp)
                    )

                    if (folders.isNotEmpty() && (fixedFilter == SongFilter.INSTRUMENTAL || screenTitle == null)) {
                        Spacer(modifier = Modifier.height(10.dp))
                        LazyRow(
                            contentPadding = PaddingValues(horizontal = 16.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            item {
                                FilterChip(
                                    selected = selectedFolderChip.isBlank(),
                                    onClick = { selectedFolderChip = "" },
                                    label = { Text("Rehetra") },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = MaterialTheme.colorScheme.primaryContainer,
                                        selectedLabelColor = MaterialTheme.colorScheme.onPrimaryContainer
                                    )
                                )
                            }
                            items(folders, key = { it.id }) { folder ->
                                FilterChip(
                                    selected = selectedFolderChip == folder.id,
                                    onClick = {
                                        selectedFolderChip = if (selectedFolderChip == folder.id) "" else folder.id
                                    },
                                    leadingIcon = {
                                        Icon(
                                            Icons.Rounded.Folder,
                                            contentDescription = null,
                                            modifier = Modifier.size(16.dp)
                                        )
                                    },
                                    label = { Text(folder.name) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = MaterialTheme.colorScheme.primaryContainer,
                                        selectedLabelColor = MaterialTheme.colorScheme.onPrimaryContainer
                                    )
                                )
                            }
                        }
                    }

                    Text(
                        text = "\${displayedSongs.size} hira",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp)
                    )

                    PullToRefreshBox(
                        isRefreshing = isRefreshing,
                        onRefresh = viewModel::refreshCatalog,
                        modifier = Modifier.weight(1f)
                    ) {
                        if (displayedSongs.isEmpty()) {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(horizontal = 32.dp),
                                verticalArrangement = Arrangement.Center,
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                if (fixedFilter == SongFilter.FAVORITES && query.isBlank()) {
                                    Box(
                                        modifier = Modifier
                                            .size(64.dp)
                                            .clip(CircleShape)
                                            .background(
                                                Brush.linearGradient(
                                                    listOf(
                                                        MaterialTheme.colorScheme.primary,
                                                        MaterialTheme.colorScheme.secondary
                                                    )
                                                )
                                            ),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            Icons.Rounded.Favorite,
                                            contentDescription = null,
                                            tint = Color.White,
                                            modifier = Modifier.size(30.dp)
                                        )
                                    }
                                    Spacer(Modifier.height(14.dp))
                                }
                                val emptyText = when {
                                    query.isNotBlank() -> stringResource(R.string.empty_search)
                                    fixedFilter == SongFilter.FAVORITES -> "Tsy mbola nanisy tianao ianao."
                                    fixedFilter == SongFilter.NEW -> "Tsy misy hira vaovao amin'izao."
                                    fixedFilter == SongFilter.INSTRUMENTAL -> "Tsy misy instrumentale amin'izao."
                                    filterPlaylistId != null -> "Tsy mbola misy hira ao anatin'ity playlist ity."
                                    filterFolderId != null -> "Tsy mbola misy hira ao anatin'ity dosie ity."
                                    else -> stringResource(R.string.empty_catalog)
                                }
                                Text(
                                    text = emptyText,
                                    style = MaterialTheme.typography.bodyLarge,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    textAlign = TextAlign.Center
                                )
                                if (query.isBlank() && fixedFilter == null && filterPlaylistId == null && filterArtist == null && filterFolderId == null) {
                                    Spacer(modifier = Modifier.height(14.dp))
                                    Button(
                                        onClick = viewModel::refreshCatalog,
                                        enabled = !isRefreshing
                                    ) {
                                        Text(stringResource(R.string.btn_sync_now))
                                    }
                                }
                            }
                        } else {
                            LazyColumn(
                                contentPadding = PaddingValues(
                                    start = 16.dp,
                                    end = 16.dp,
                                    top = 4.dp,
                                    bottom = if (playback.currentSong != null) 96.dp else 24.dp
                                ),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                items(displayedSongs, key = { it.id }) { song ->
                                    SongCard(
                                        song = song,
                                        isCurrentSong = playback.currentSong?.id == song.id,
                                        isPlaying = playback.isPlaying && playback.currentSong?.id == song.id,
                                        animateButtons = settings.animateButtons,
                                        showNewBadge = fixedFilter == SongFilter.NEW || song.dateAdded >= sevenDaysAgo,
                                        onCardClick = {
                                            PlayerHolder.playSong(song, displayedSongs)
                                            onOpenPlayer(song.id)
                                        },
                                        onPlayClick = {
                                            PlayerHolder.playSong(song, displayedSongs)
                                        },
                                        onLongClick = {
                                            songForPlaylist = song
                                        }
                                    )
                                }
                            }
                        }
                    }
                }

                playback.currentSong?.let { current ->
                    val progress = if (playback.durationMs > 0L) {
                        playback.positionMs.toFloat() / playback.durationMs.toFloat()
                    } else 0f
                    MiniPlayer(
                        song = current,
                        isPlaying = playback.isPlaying,
                        progress = progress,
                        onClick = { onOpenPlayer(current.id) },
                        onPlayPause = PlayerHolder::togglePlayPause,
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .systemBarsPadding()
                            .padding(horizontal = 12.dp, vertical = 10.dp)
                    )
                }
            }
        }
    }

    songForPlaylist?.let { target ->
        ModalBottomSheet(
            onDismissRequest = { songForPlaylist = null },
            containerColor = MaterialTheme.colorScheme.surface
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    text = "Ampidiro ao anaty playlist",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = target.title,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(Modifier.height(14.dp))
                if (playlists.isEmpty()) {
                    Text(
                        text = "Tsy mbola misy playlist. Mamoròna ao amin'ny Playlists.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                } else {
                    playlists.forEach { pl ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .clickable {
                                    libraryViewModel.addSongToPlaylist(pl.id, target.id)
                                    Toast.makeText(context, "Voampiditra ao amin'ny \${pl.name}", Toast.LENGTH_SHORT).show()
                                    songForPlaylist = null
                                }
                                .padding(vertical = 12.dp, horizontal = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                Icons.Rounded.QueueMusic,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                            Spacer(Modifier.width(12.dp))
                            Text(pl.name, color = MaterialTheme.colorScheme.onSurface)
                        }
                    }
                }
                Spacer(Modifier.height(18.dp))
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/screens/PlayerScreen.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Full-screen player with song-colored gradient backdrop, dynamic lyrics sizing/auto-scroll, keep-screen-on, sleep timer badge, waveform, and transport controls.',
    content: `package com.tonokira.voromahery.ui.screens

import android.app.Activity
import android.view.WindowManager
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Lyrics
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.RepeatOne
import androidx.compose.material.icons.rounded.Shuffle
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.media3.common.Player
import com.tonokira.voromahery.App
import com.tonokira.voromahery.R
import com.tonokira.voromahery.playback.PlayerHolder
import com.tonokira.voromahery.ui.components.GradientArt
import com.tonokira.voromahery.ui.components.SongGradients
import com.tonokira.voromahery.ui.viewmodel.PlayerViewModel
import kotlinx.coroutines.delay
import kotlin.math.sin

@Composable
fun PlayerScreen(
    songId: String,
    viewModel: PlayerViewModel,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val settings by (context.applicationContext as App).settingsRepository.settings.collectAsStateWithLifecycle()
    val song by viewModel.song.collectAsStateWithLifecycle()
    val lyrics by viewModel.lyrics.collectAsStateWithLifecycle()
    val playback by PlayerHolder.state.collectAsStateWithLifecycle()
    val lyricsScrollState = rememberScrollState()

    LaunchedEffect(songId) {
        viewModel.loadSong(songId)
    }

    DisposableEffect(settings.keepScreenOn) {
        val window = (context as? Activity)?.window
        if (settings.keepScreenOn) {
            window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        onDispose {
            window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    LaunchedEffect(settings.lyricsAutoScroll, playback.isPlaying, lyrics) {
        if (settings.lyricsAutoScroll && playback.isPlaying && lyrics.isNotBlank()) {
            while (true) {
                delay(60L)
                if (lyricsScrollState.value < lyricsScrollState.maxValue) {
                    lyricsScrollState.scrollTo((lyricsScrollState.value + 1).coerceAtMost(lyricsScrollState.maxValue))
                }
            }
        }
    }

    val activeSong = song ?: playback.currentSong
    val gradient = SongGradients.forId(activeSong?.id ?: songId)

    var isDragging by remember { mutableStateOf(false) }
    var dragFraction by remember { mutableFloatStateOf(0f) }

    val durationMs = playback.durationMs.coerceAtLeast(1L)
    val sliderFraction = if (isDragging) {
        dragFraction
    } else {
        (playback.positionMs.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        gradient.start.copy(alpha = 0.32f),
                        MaterialTheme.colorScheme.background,
                        MaterialTheme.colorScheme.background
                    )
                )
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .systemBarsPadding()
                .padding(horizontal = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Top Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onBack) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = stringResource(R.string.cd_back),
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }
                Column(
                    modifier = Modifier.weight(1f),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = activeSong?.title.orEmpty(),
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.onBackground,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = activeSong?.artist.orEmpty(),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                if (playback.sleepRemainingMs > 0L) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.6f),
                        modifier = Modifier.padding(end = 4.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                Icons.Rounded.Timer,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(13.dp)
                            )
                            Spacer(Modifier.width(3.dp))
                            Text(
                                text = formatDuration(playback.sleepRemainingMs),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        }
                    }
                }
                IconButton(onClick = viewModel::toggleFavorite) {
                    val fav = activeSong?.isFavorite == true
                    Icon(
                        imageVector = if (fav) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                        contentDescription = stringResource(R.string.cd_favorite),
                        tint = if (fav) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            GradientArt(
                id = activeSong?.id ?: songId,
                size = 120.dp,
                cornerRadius = 26.dp,
                modifier = Modifier.shadow(
                    elevation = 24.dp,
                    shape = RoundedCornerShape(26.dp),
                    ambientColor = gradient.start,
                    spotColor = gradient.accent
                )
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Lyrics Panel
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                shape = RoundedCornerShape(24.dp),
                color = MaterialTheme.colorScheme.surface.copy(alpha = 0.72f)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(18.dp)
                        .verticalScroll(lyricsScrollState)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.Lyrics,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = stringResource(R.string.lyrics_header),
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = lyrics.ifBlank { stringResource(R.string.lyrics_empty) },
                        fontSize = settings.lyricsFontSize.sp,
                        lineHeight = (settings.lyricsFontSize * settings.lyricsLineHeight).sp,
                        color = if (lyrics.isBlank()) {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        } else {
                            MaterialTheme.colorScheme.onSurface
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Subtle instrumental waveform
            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(22.dp)
            ) {
                val barCount = 36
                val gap = 4.dp.toPx()
                val barWidth = (size.width - gap * (barCount - 1)) / barCount
                for (i in 0 until barCount) {
                    val phase = (i * 0.45f) + (playback.positionMs / 240f)
                    val ratio = if (playback.isPlaying) {
                        (0.35f + 0.6f * kotlin.math.abs(sin(phase))).coerceIn(0.2f, 1f)
                    } else 0.25f
                    val h = size.height * ratio
                    val x = i * (barWidth + gap)
                    val active = (i.toFloat() / barCount) <= sliderFraction
                    drawRoundRect(
                        color = if (active) gradient.accent else Color.White.copy(alpha = 0.16f),
                        topLeft = Offset(x, (size.height - h) / 2f),
                        size = Size(barWidth, h),
                        cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f)
                    )
                }
            }

            Slider(
                value = sliderFraction,
                onValueChange = {
                    isDragging = true
                    dragFraction = it
                },
                onValueChangeFinished = {
                    PlayerHolder.seekTo((dragFraction * durationMs).toLong())
                    isDragging = false
                },
                colors = SliderDefaults.colors(
                    thumbColor = gradient.accent,
                    activeTrackColor = gradient.accent,
                    inactiveTrackColor = MaterialTheme.colorScheme.outline.copy(alpha = 0.3f)
                )
            )

            Row(modifier = Modifier.fillMaxWidth()) {
                Text(
                    text = formatDuration(
                        if (isDragging) (dragFraction * durationMs).toLong() else playback.positionMs
                    ),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.weight(1f))
                Text(
                    text = formatDuration(playback.durationMs),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Controls Row
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 20.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = PlayerHolder::toggleShuffle) {
                    Icon(
                        imageVector = Icons.Rounded.Shuffle,
                        contentDescription = null,
                        tint = if (playback.shuffleEnabled) gradient.accent else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                IconButton(
                    onClick = PlayerHolder::skipPrevious,
                    modifier = Modifier.size(52.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.SkipPrevious,
                        contentDescription = stringResource(R.string.cd_prev),
                        tint = MaterialTheme.colorScheme.onBackground,
                        modifier = Modifier.size(34.dp)
                    )
                }
                Box(
                    modifier = Modifier
                        .size(72.dp)
                        .shadow(12.dp, CircleShape, ambientColor = gradient.start, spotColor = gradient.accent)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(gradient.start, gradient.end)))
                        .clickable(onClick = PlayerHolder::togglePlayPause),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (playback.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = stringResource(if (playback.isPlaying) R.string.cd_pause else R.string.cd_play),
                        tint = Color.White,
                        modifier = Modifier.size(38.dp)
                    )
                }
                IconButton(
                    onClick = PlayerHolder::skipNext,
                    modifier = Modifier.size(52.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.SkipNext,
                        contentDescription = stringResource(R.string.cd_next),
                        tint = MaterialTheme.colorScheme.onBackground,
                        modifier = Modifier.size(34.dp)
                    )
                }
                IconButton(onClick = PlayerHolder::cycleRepeatMode) {
                    Icon(
                        imageVector = if (playback.repeatMode == Player.REPEAT_MODE_ONE) {
                            Icons.Rounded.RepeatOne
                        } else {
                            Icons.Rounded.Repeat
                        },
                        contentDescription = null,
                        tint = if (playback.repeatMode != Player.REPEAT_MODE_OFF) {
                            gradient.accent
                        } else {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        }
                    )
                }
            }
        }
    }
}

private fun formatDuration(ms: Long): String {
    val totalSeconds = (ms / 1000L).coerceAtLeast(0L)
    val minutes = totalSeconds / 60L
    val seconds = totalSeconds % 60L
    return "%d:%02d".format(minutes, seconds)
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/screens/AdminLoginScreen.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Hidden password-only login screen verified against BuildConfig.ADMIN_PASSWORD_HASH.',
    content: `package com.tonokira.voromahery.ui.screens

import android.widget.Toast
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.tonokira.voromahery.App
import com.tonokira.voromahery.R
import com.tonokira.voromahery.admin.AdminAuth

@Composable
fun AdminLoginScreen(
    onBack: () -> Unit,
    onAuthenticated: () -> Unit
) {
    val context = LocalContext.current
    var password by remember { mutableStateOf("") }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .systemBarsPadding()
                .padding(24.dp)
        ) {
            IconButton(onClick = onBack) {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = stringResource(R.string.cd_back),
                    tint = MaterialTheme.colorScheme.onBackground
                )
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(
                    imageVector = Icons.Rounded.Lock,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = "Admin Access",
                    style = MaterialTheme.typography.headlineMedium,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Spacer(modifier = Modifier.height(20.dp))
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Tenimiafina") },
                    visualTransformation = PasswordVisualTransformation(),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {
                        val app = context.applicationContext as App
                        if (AdminAuth.verifyPassword(app.prefs, password)) {
                            onAuthenticated()
                        } else {
                            Toast.makeText(
                                context,
                                context.getString(R.string.admin_wrong_password),
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Hiditra")
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/screens/AdminPanelScreen.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Organized 4-tab Admin Panel (Hampiditra, Dosie, Hira, Fiarovana) with stats strip, rounded section cards, song search, Admin-only genre folders, SAF pickers, and GitHub uploader.',
    content: `package com.tonokira.voromahery.ui.screens

import android.net.Uri
import android.provider.OpenableColumns
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.CloudUpload
import androidx.compose.material.icons.rounded.CreateNewFolder
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.LibraryMusic
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.tonokira.voromahery.BuildConfig
import com.tonokira.voromahery.R
import com.tonokira.voromahery.data.FolderEntity
import com.tonokira.voromahery.data.SongEntity
import com.tonokira.voromahery.ui.viewmodel.AdminViewModel

private enum class AdminSection(val label: String, val icon: ImageVector) {
    UPLOAD("Hampiditra", Icons.Rounded.CloudUpload),
    FOLDERS("Dosie", Icons.Rounded.Folder),
    SONGS("Hira", Icons.Rounded.LibraryMusic),
    SECURITY("Fiarovana", Icons.Rounded.Shield)
}

@Composable
fun AdminPanelScreen(
    viewModel: AdminViewModel,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val state by viewModel.state.collectAsStateWithLifecycle()
    val songs by viewModel.songs.collectAsStateWithLifecycle()
    val folders by viewModel.folders.collectAsStateWithLifecycle()

    var activeSection by remember { mutableStateOf(AdminSection.UPLOAD) }
    var songSearch by remember { mutableStateOf("") }
    var songToDelete by remember { mutableStateOf<SongEntity?>(null) }
    var folderToDelete by remember { mutableStateOf<FolderEntity?>(null) }
    var newFolderName by remember { mutableStateOf("") }
    var currentPass by remember { mutableStateOf("") }
    var newPass by remember { mutableStateOf("") }
    var confirmPass by remember { mutableStateOf("") }

    val lyricsPicker = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) {
            viewModel.setLyricsFile(uri, queryDisplayName(context.contentResolver, uri))
        }
    }

    val instPicker = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) {
            viewModel.setInstFile(uri, queryDisplayName(context.contentResolver, uri))
        }
    }

    val folderNameById = remember(folders) { folders.associate { it.id to it.name } }
    val songCountByFolder = remember(songs) {
        songs.mapNotNull { it.folderId }.groupingBy { it }.eachCount()
    }
    val filteredSongs = remember(songs, songSearch) {
        val q = songSearch.trim().lowercase()
        if (q.isEmpty()) songs
        else songs.filter {
            it.title.lowercase().contains(q) || it.artist.lowercase().contains(q)
        }
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .systemBarsPadding()
        ) {
            // Header + stats + section tabs
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = stringResource(R.string.cd_back),
                            tint = MaterialTheme.colorScheme.onBackground
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Fitantanana Admin",
                            style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onBackground,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = BuildConfig.GITHUB_REPO,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }

                // Compact stats strip
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    AdminStatCard(
                        value = songs.size.toString(),
                        label = "Hira",
                        modifier = Modifier.weight(1f)
                    )
                    AdminStatCard(
                        value = folders.size.toString(),
                        label = "Dosie",
                        modifier = Modifier.weight(1f)
                    )
                    AdminStatCard(
                        value = if (state.pat.isNotBlank()) "Vonona" else "Tsy misy",
                        label = "Token",
                        valueColor = if (state.pat.isNotBlank()) Color(0xFF34D399) else Color(0xFFF472B6),
                        modifier = Modifier.weight(1f)
                    )
                }

                // Tab bar
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    contentPadding = PaddingValues(vertical = 2.dp)
                ) {
                    items(AdminSection.entries) { section ->
                        val selected = activeSection == section
                        val badge = when (section) {
                            AdminSection.FOLDERS -> folders.size
                            AdminSection.SONGS -> songs.size
                            else -> null
                        }
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
                            modifier = Modifier.clickable { activeSection = section }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(
                                    imageVector = section.icon,
                                    contentDescription = null,
                                    tint = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = if (badge != null) "\${section.label} (\$badge)" else section.label,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.25f))

            // Scrollable section body
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                when (activeSection) {
                    AdminSection.UPLOAD -> {
                        if (state.pat.isBlank()) {
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.dp, Color(0xFFF472B6).copy(alpha = 0.4f)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { activeSection = AdminSection.SECURITY }
                            ) {
                                Row(
                                    modifier = Modifier.padding(14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Warning,
                                        contentDescription = null,
                                        tint = Color(0xFFF472B6),
                                        modifier = Modifier.size(20.dp)
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "GitHub PAT tsy mbola voapetraka",
                                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = "Tsindrio eto raha hametraka token.",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }

                        AdminSectionBlock("MOMBA NY HIRA") {
                            OutlinedTextField(
                                value = state.title,
                                onValueChange = viewModel::updateTitle,
                                label = { Text("Lohatenin'ny hira") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = state.artist,
                                onValueChange = viewModel::updateArtist,
                                label = { Text("Mpihira") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Dosie / Genre (tsy voatery)",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                TextButton(
                                    onClick = { activeSection = AdminSection.FOLDERS },
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp)
                                ) {
                                    Text("+ Hitantana dosie", style = MaterialTheme.typography.labelSmall)
                                }
                            }
                            LazyRow(
                                contentPadding = PaddingValues(vertical = 2.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                item {
                                    FilterChip(
                                        selected = state.selectedFolderId.isBlank(),
                                        onClick = { viewModel.setSelectedFolderId("") },
                                        label = { Text("Tsy misy") }
                                    )
                                }
                                items(folders, key = { it.id }) { folder ->
                                    FilterChip(
                                        selected = state.selectedFolderId == folder.id,
                                        onClick = { viewModel.setSelectedFolderId(folder.id) },
                                        leadingIcon = {
                                            Icon(
                                                Icons.Rounded.Folder,
                                                contentDescription = null,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        },
                                        label = { Text(folder.name) }
                                    )
                                }
                            }
                        }

                        AdminSectionBlock("RAKIKIRA (.TXT SY .MP3)") {
                            FilePickerCard(
                                icon = Icons.Rounded.Description,
                                title = "Tononkira (.txt)",
                                subtitle = state.lyricsName.ifBlank { "Tsindrio eto hifidy fichier .txt" },
                                selected = state.lyricsName.isNotBlank(),
                                onClick = { lyricsPicker.launch(arrayOf("text/plain")) }
                            )
                            FilePickerCard(
                                icon = Icons.Rounded.MusicNote,
                                title = "Instrumentale (.mp3)",
                                subtitle = state.instName.ifBlank { "Tsindrio eto hifidy fichier .mp3" },
                                selected = state.instName.isNotBlank(),
                                onClick = { instPicker.launch(arrayOf("audio/mpeg", "audio/*")) }
                            )
                        }

                        Button(
                            onClick = viewModel::publish,
                            enabled = !state.isPublishing,
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(50.dp)
                        ) {
                            if (state.isPublishing) {
                                CircularProgressIndicator(
                                    color = MaterialTheme.colorScheme.onPrimary,
                                    strokeWidth = 2.dp,
                                    modifier = Modifier.size(20.dp)
                                )
                            } else {
                                Icon(
                                    Icons.Rounded.CloudUpload,
                                    contentDescription = null,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(8.dp))
                                Text("Alefa any amin'ny GitHub")
                            }
                        }

                        if (state.statusMessage.isNotBlank()) {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = if (state.isSuccess) Color(0xFF064E3B).copy(alpha = 0.35f)
                                else Color(0xFF831843).copy(alpha = 0.35f),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(14.dp),
                                    verticalAlignment = Alignment.Top,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Icon(
                                        imageVector = if (state.isSuccess) Icons.Rounded.CheckCircle else Icons.Rounded.Warning,
                                        contentDescription = null,
                                        tint = if (state.isSuccess) Color(0xFF6EE7B7) else Color(0xFFFBCFE8),
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Text(
                                        text = state.statusMessage,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = if (state.isSuccess) Color(0xFF6EE7B7) else Color(0xFFFBCFE8)
                                    )
                                }
                            }
                        }
                    }

                    AdminSection.FOLDERS -> {
                        AdminSectionBlock("HAMORONA DOSIE VAOVAO") {
                            Text(
                                text = "Ny Admin ihany no afaka mamorona sy mamafa dosie (genre) handaminana ny instrumentale sy ny hira.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            OutlinedTextField(
                                value = newFolderName,
                                onValueChange = { newFolderName = it },
                                label = { Text("Anaran'ny dosie (ohatra: Fiderana)") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            Button(
                                onClick = {
                                    val trimmed = newFolderName.trim()
                                    if (trimmed.isNotEmpty()) {
                                        viewModel.createFolder(trimmed)
                                        newFolderName = ""
                                    }
                                },
                                enabled = !state.isPublishing && newFolderName.isNotBlank(),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Icon(Icons.Rounded.CreateNewFolder, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(8.dp))
                                Text("Mamorona dosie")
                            }
                        }

                        AdminSectionBlock("LISITRY NY DOSIE (\${folders.size})") {
                            if (folders.isEmpty()) {
                                Text(
                                    text = "Tsy mbola misy dosie.",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(vertical = 8.dp)
                                )
                            } else {
                                folders.forEachIndexed { idx, folder ->
                                    val count = songCountByFolder[folder.id] ?: 0
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(vertical = 4.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(40.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.6f)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.Folder,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.primary,
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                        Spacer(Modifier.width(12.dp))
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = folder.name,
                                                style = MaterialTheme.typography.titleMedium,
                                                color = MaterialTheme.colorScheme.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "\$count hira",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                        IconButton(
                                            onClick = { folderToDelete = folder },
                                            enabled = !state.isPublishing
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.DeleteOutline,
                                                contentDescription = "Fafao \${folder.name}",
                                                tint = MaterialTheme.colorScheme.secondary
                                            )
                                        }
                                    }
                                    if (idx < folders.lastIndex) {
                                        HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.2f))
                                    }
                                }
                            }
                        }
                    }

                    AdminSection.SONGS -> {
                        OutlinedTextField(
                            value = songSearch,
                            onValueChange = { songSearch = it },
                            placeholder = { Text("Mitady hira na mpihira...") },
                            leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                            trailingIcon = {
                                if (songSearch.isNotEmpty()) {
                                    IconButton(onClick = { songSearch = "" }) {
                                        Icon(Icons.Rounded.Close, contentDescription = "Fafao")
                                    }
                                }
                            },
                            singleLine = true,
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.fillMaxWidth()
                        )

                        AdminSectionBlock("FITANTANANA HIRA (\${filteredSongs.size})") {
                            if (filteredSongs.isEmpty()) {
                                Text(
                                    text = "Tsy nahitana hira.",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(vertical = 8.dp)
                                )
                            } else {
                                filteredSongs.forEachIndexed { idx, song ->
                                    val folderLabel = song.folderId?.let { folderNameById[it] }
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(vertical = 4.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = song.title,
                                                style = MaterialTheme.typography.titleMedium,
                                                color = MaterialTheme.colorScheme.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Row(
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                                            ) {
                                                Text(
                                                    text = song.artist,
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                                if (!folderLabel.isNullOrBlank()) {
                                                    Surface(
                                                        shape = RoundedCornerShape(6.dp),
                                                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f)
                                                    ) {
                                                        Text(
                                                            text = folderLabel,
                                                            style = MaterialTheme.typography.labelSmall,
                                                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                                                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp)
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                        IconButton(
                                            onClick = { songToDelete = song },
                                            enabled = !state.isPublishing
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.DeleteOutline,
                                                contentDescription = "Fafao \${song.title}",
                                                tint = MaterialTheme.colorScheme.secondary
                                            )
                                        }
                                    }
                                    if (idx < filteredSongs.lastIndex) {
                                        HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.2f))
                                    }
                                }
                            }
                        }
                    }

                    AdminSection.SECURITY -> {
                        AdminSectionBlock("GITHUB & TOKEN") {
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.background,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Dépôt",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        text = BuildConfig.GITHUB_REPO,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                            OutlinedTextField(
                                value = state.pat,
                                onValueChange = viewModel::updatePat,
                                label = { Text("GitHub PAT (Contents: Read & Write)") },
                                visualTransformation = PasswordVisualTransformation(),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            Text(
                                text = "Voatahiry ao amin'ny EncryptedSharedPreferences ity token ity.",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        AdminSectionBlock("HANOVA TENIMIAFINA ADMIN") {
                            OutlinedTextField(
                                value = currentPass,
                                onValueChange = { currentPass = it },
                                label = { Text("Tenimiafina ankehitriny") },
                                visualTransformation = PasswordVisualTransformation(),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = newPass,
                                onValueChange = { newPass = it },
                                label = { Text("Tenimiafina vaovao (6+ litera)") },
                                visualTransformation = PasswordVisualTransformation(),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = confirmPass,
                                onValueChange = { confirmPass = it },
                                label = { Text("Hamafiso ny tenimiafina vaovao") },
                                visualTransformation = PasswordVisualTransformation(),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedButton(
                                onClick = {
                                    viewModel.changeAdminPassword(currentPass, newPass, confirmPass)
                                    if (newPass == confirmPass && newPass.length >= 6) {
                                        currentPass = ""
                                        newPass = ""
                                        confirmPass = ""
                                    }
                                },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text("Tehirizo ny tenimiafina")
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }

    songToDelete?.let { target ->
        AlertDialog(
            onDismissRequest = { songToDelete = null },
            title = { Text("Hamafa hira?") },
            text = {
                Text("Fafana ve \\\"\${target.title}\\\" ao amin'ny GitHub, manifest.json, ary ity finday ity?")
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteSong(target)
                        songToDelete = null
                    }
                ) {
                    Text("Fafao", color = MaterialTheme.colorScheme.secondary)
                }
            },
            dismissButton = {
                TextButton(onClick = { songToDelete = null }) {
                    Text("Tsia")
                }
            }
        )
    }

    folderToDelete?.let { target ->
        AlertDialog(
            onDismissRequest = { folderToDelete = null },
            title = { Text("Hamafa dosie?") },
            text = {
                Text("Fafana ve ny dosie \\\"\${target.name}\\\"? Tsy ho voafafa ny hira ao anatiny.")
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteFolder(target)
                        folderToDelete = null
                    }
                ) {
                    Text("Fafao", color = MaterialTheme.colorScheme.secondary)
                }
            },
            dismissButton = {
                TextButton(onClick = { folderToDelete = null }) {
                    Text("Tsia")
                }
            }
        )
    }
}

@Composable
private fun AdminStatCard(
    value: String,
    label: String,
    modifier: Modifier = Modifier,
    valueColor: Color = MaterialTheme.colorScheme.onSurface
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        modifier = modifier
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                color = valueColor,
                maxLines = 1
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1
            )
        }
    }
}

@Composable
private fun AdminSectionBlock(
    title: String,
    content: @Composable ColumnScope.() -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            text = title,
            style = MaterialTheme.typography.labelSmall.copy(
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.sp
            ),
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.padding(horizontal = 4.dp)
        )
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                content = content
            )
        }
    }
}

@Composable
private fun FilePickerCard(
    icon: ImageVector,
    title: String,
    subtitle: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.background,
        border = BorderStroke(
            width = 1.dp,
            color = if (selected) MaterialTheme.colorScheme.primary.copy(alpha = 0.65f)
            else MaterialTheme.colorScheme.outline.copy(alpha = 0.45f)
        ),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(
                        if (selected) MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.7f)
                        else MaterialTheme.colorScheme.surface
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(20.dp)
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.labelSmall,
                    color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Icon(
                imageVector = Icons.Rounded.CloudUpload,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

private fun queryDisplayName(
    resolver: android.content.ContentResolver,
    uri: Uri
): String {
    resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) {
            val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            if (idx >= 0) return cursor.getString(idx) ?: uri.lastPathSegment.orEmpty()
        }
    }
    return uri.lastPathSegment.orEmpty()
}
`,
  },
  {
    path: 'app/src/main/java/com/tonokira/voromahery/ui/AppNav.kt',
    category: 'UI Screens & ViewModels',
    language: 'kotlin',
    summary: 'Compose Navigation graph wrapped in ModalNavigationDrawer connecting all Malagasy screens, playlists, folders, and hidden Admin routes.',
    content: `package com.tonokira.voromahery.ui

import android.net.Uri
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.tonokira.voromahery.ui.components.AppSidebarContent
import com.tonokira.voromahery.ui.screens.AboutScreen
import com.tonokira.voromahery.ui.screens.AdminLoginScreen
import com.tonokira.voromahery.ui.screens.AdminPanelScreen
import com.tonokira.voromahery.ui.screens.ArtistsScreen
import com.tonokira.voromahery.ui.screens.HelpScreen
import com.tonokira.voromahery.ui.screens.HistoryScreen
import com.tonokira.voromahery.ui.screens.MainScreen
import com.tonokira.voromahery.ui.screens.PlayerScreen
import com.tonokira.voromahery.ui.screens.PlaylistsScreen
import com.tonokira.voromahery.ui.screens.SettingsScreen
import com.tonokira.voromahery.ui.screens.SyncScreen
import com.tonokira.voromahery.ui.viewmodel.AdminViewModel
import com.tonokira.voromahery.ui.viewmodel.LibraryViewModel
import com.tonokira.voromahery.ui.viewmodel.MainViewModel
import com.tonokira.voromahery.ui.viewmodel.PlayerViewModel
import com.tonokira.voromahery.ui.viewmodel.SongFilter
import kotlinx.coroutines.launch

private object Routes {
    const val MAIN = "main"
    const val FAVORITES = "favorites"
    const val NEW = "new"
    const val INSTRUMENTALS = "instrumentals"
    const val ARTISTS = "artists"
    const val ARTIST = "artist/{name}"
    const val PLAYLISTS = "playlists"
    const val PLAYLIST = "playlist/{id}"
    const val FOLDER = "folder/{id}"
    const val HISTORY = "history"
    const val SYNC = "sync"
    const val SETTINGS = "settings"
    const val ABOUT = "about"
    const val HELP = "help"
    const val PLAYER = "player/{songId}"
    const val ADMIN_LOGIN = "admin_login"
    const val ADMIN_PANEL = "admin_panel"
}

@Composable
fun AppNav(initialRoute: String? = null) {
    val navController = rememberNavController()
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    val mainViewModel: MainViewModel = viewModel()
    val libraryViewModel: LibraryViewModel = viewModel()

    val allSongs by mainViewModel.allSongs.collectAsStateWithLifecycle()
    val folders by libraryViewModel.folders.collectAsStateWithLifecycle()
    val playlists by libraryViewModel.playlists.collectAsStateWithLifecycle()
    val favoriteCount = allSongs.count { it.isFavorite }

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route ?: Routes.MAIN

    val gesturesEnabled = currentRoute in setOf(
        Routes.MAIN,
        Routes.FAVORITES,
        Routes.NEW,
        Routes.INSTRUMENTALS,
        Routes.ARTISTS,
        Routes.PLAYLISTS,
        Routes.HISTORY
    )

    LaunchedEffect(initialRoute) {
        if (!initialRoute.isNullOrBlank() && initialRoute != Routes.MAIN) {
            runCatching { navController.navigate(initialRoute) }
        }
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        gesturesEnabled = gesturesEnabled,
        drawerContent = {
            AppSidebarContent(
                currentRoute = currentRoute,
                songCount = allSongs.size,
                favoriteCount = favoriteCount,
                lastSyncAt = mainViewModel.getLastSyncAt(),
                onNavigate = { route ->
                    scope.launch { drawerState.close() }
                    if (currentRoute != route) {
                        navController.navigate(route) {
                            popUpTo(Routes.MAIN) { saveState = true }
                            launchSingleTop = true
                            restoreState = true
                        }
                    }
                }
            )
        }
    ) {
        NavHost(
            navController = navController,
            startDestination = Routes.MAIN,
            enterTransition = { fadeIn() + slideInHorizontally(initialOffsetX = { it / 6 }) },
            exitTransition = { fadeOut() },
            popEnterTransition = { fadeIn() },
            popExitTransition = { fadeOut() + slideOutHorizontally(targetOffsetX = { it / 6 }) }
        ) {
            composable(Routes.MAIN) {
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { id -> navController.navigate("player/\$id") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(Routes.FAVORITES) {
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    screenTitle = "Tianao",
                    fixedFilter = SongFilter.FAVORITES,
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { id -> navController.navigate("player/\$id") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(Routes.NEW) {
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    screenTitle = "Vao haingana",
                    fixedFilter = SongFilter.NEW,
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { id -> navController.navigate("player/\$id") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(Routes.INSTRUMENTALS) {
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    screenTitle = "Instrumentale",
                    fixedFilter = SongFilter.INSTRUMENTAL,
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { id -> navController.navigate("player/\$id") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(Routes.ARTISTS) {
                ArtistsScreen(
                    libraryViewModel = libraryViewModel,
                    onBack = { navController.popBackStack() },
                    onOpenArtist = { name ->
                        navController.navigate("artist/\${Uri.encode(name)}")
                    }
                )
            }

            composable(
                route = Routes.ARTIST,
                arguments = listOf(navArgument("name") { type = NavType.StringType })
            ) { entry ->
                val encoded = entry.arguments?.getString("name").orEmpty()
                val artistName = Uri.decode(encoded)
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    screenTitle = artistName,
                    filterArtist = artistName,
                    showBackButton = true,
                    onBack = { navController.popBackStack() },
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { id -> navController.navigate("player/\$id") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(Routes.PLAYLISTS) {
                PlaylistsScreen(
                    libraryViewModel = libraryViewModel,
                    onBack = { navController.popBackStack() },
                    onOpenPlaylist = { id -> navController.navigate("playlist/\$id") },
                    onOpenFolder = { id -> navController.navigate("folder/\$id") }
                )
            }

            composable(
                route = Routes.PLAYLIST,
                arguments = listOf(navArgument("id") { type = NavType.StringType })
            ) { entry ->
                val id = entry.arguments?.getString("id").orEmpty()
                val title = playlists.firstOrNull { it.id == id }?.name ?: "Playlist"
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    screenTitle = title,
                    filterPlaylistId = id,
                    showBackButton = true,
                    onBack = { navController.popBackStack() },
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { songId -> navController.navigate("player/\$songId") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(
                route = Routes.FOLDER,
                arguments = listOf(navArgument("id") { type = NavType.StringType })
            ) { entry ->
                val id = entry.arguments?.getString("id").orEmpty()
                val title = folders.firstOrNull { it.id == id }?.name ?: "Dosie"
                MainScreen(
                    viewModel = mainViewModel,
                    libraryViewModel = libraryViewModel,
                    screenTitle = title,
                    filterFolderId = id,
                    showBackButton = true,
                    onBack = { navController.popBackStack() },
                    onOpenDrawer = { scope.launch { drawerState.open() } },
                    onOpenPlayer = { songId -> navController.navigate("player/\$songId") },
                    onUnlockAdmin = { navController.navigate(Routes.ADMIN_LOGIN) }
                )
            }

            composable(Routes.HISTORY) {
                HistoryScreen(
                    libraryViewModel = libraryViewModel,
                    mainViewModel = mainViewModel,
                    onBack = { navController.popBackStack() },
                    onOpenPlayer = { songId -> navController.navigate("player/\$songId") }
                )
            }

            composable(Routes.SYNC) {
                SyncScreen(
                    mainViewModel = mainViewModel,
                    onBack = { navController.popBackStack() }
                )
            }

            composable(Routes.SETTINGS) {
                SettingsScreen(
                    viewModel = mainViewModel,
                    onBack = { navController.popBackStack() }
                )
            }

            composable(Routes.ABOUT) {
                AboutScreen(onBack = { navController.popBackStack() })
            }

            composable(Routes.HELP) {
                HelpScreen(onBack = { navController.popBackStack() })
            }

            composable(
                route = Routes.PLAYER,
                arguments = listOf(navArgument("songId") { type = NavType.StringType })
            ) { entry ->
                val songId = entry.arguments?.getString("songId").orEmpty()
                val playerViewModel: PlayerViewModel = viewModel()
                PlayerScreen(
                    songId = songId,
                    viewModel = playerViewModel,
                    onBack = { navController.popBackStack() }
                )
            }

            composable(Routes.ADMIN_LOGIN) {
                AdminLoginScreen(
                    onBack = { navController.popBackStack() },
                    onAuthenticated = {
                        navController.navigate(Routes.ADMIN_PANEL) {
                            popUpTo(Routes.ADMIN_LOGIN) { inclusive = true }
                        }
                    }
                )
            }

            composable(Routes.ADMIN_PANEL) {
                val adminViewModel: AdminViewModel = viewModel()
                AdminPanelScreen(
                    viewModel = adminViewModel,
                    onBack = { navController.popBackStack() }
                )
            }
        }
    }
}
`,
  },
];
