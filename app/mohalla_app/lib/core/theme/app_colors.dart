import 'package:flutter/material.dart';

class AppColors {
  // Global theme brightness state
  static bool isDark = WidgetsBinding.instance.platformDispatcher.platformBrightness ==
      Brightness.dark;

  // Brand static constants (always constant)
  static const Color deepTeal = Color(0xFF0F4C49);
  static const Color warmMarigold = Color(0xFFF2B035);
  static const Color softGreen = Color(0xFF86B093);
  static const Color warmCoral = Color(0xFFEB7C65);

  // Light surfaces
  static const Color _lightWarmIvory = Color(0xFFF9F7F3);
  static const Color _lightSoftSurface = Color(0xFFF2EDE4);
  static const Color _lightSurface = Color(0xFFFFFFFF);

  // Dark surfaces (deep, modern dark theme)
  static const Color _darkBackground = Color(0xFF111615);
  static const Color _darkSurface = Color(0xFF1A2220);
  static const Color _darkCard = Color(0xFF1E2725);
  static const Color _darkSoftSurface = Color(0xFF242E2B);

  // Dynamic Surfaces
  static Color get warmIvory => isDark ? _darkBackground : _lightWarmIvory;
  static Color get softSurface => isDark ? _darkSoftSurface : _lightSoftSurface;
  static Color get surface => isDark ? _darkSurface : _lightSurface;
  static Color get background => isDark ? _darkBackground : _lightWarmIvory;
  static Color get card => isDark ? _darkCard : _lightSurface;

  // Light text
  static const Color _lightDeepCharcoal = Color(0xFF222825);
  static const Color _lightSecondaryText = Color(0xFF6B726F);
  static const Color _lightMutedText = Color(0xFF9CA39F);

  // Dark text
  static const Color _darkDeepCharcoal = Color(0xFFF2F5F4);
  static const Color _darkSecondaryText = Color(0xFFA5B0AC);
  static const Color _darkMutedText = Color(0xFF6E7874);

  // Dynamic Text
  static Color get deepCharcoal =>
      isDark ? _darkDeepCharcoal : _lightDeepCharcoal;
  static Color get secondaryText =>
      isDark ? _darkSecondaryText : _lightSecondaryText;
  static Color get mutedText => isDark ? _darkMutedText : _lightMutedText;

  static Color get textPrimary => deepCharcoal;
  static Color get primaryText => deepCharcoal;
  static Color get textSecondary => secondaryText;
  static Color get textHint => mutedText;

  // Semantic
  static const Color success = Color(0xFF42916E);
  static const Color warning = Color(0xFFD6982F);
  static const Color error = Color(0xFFCC5E56);

  // Borders
  static const Color _lightBorder = Color(0xFFE5DFD5);
  static const Color _darkBorder = Color(0xFF2D3834);
  static Color get border => isDark ? _darkBorder : _lightBorder;

  // Extra states
  static Color get selectionLight =>
      isDark ? const Color(0xFF1E3833) : const Color(0xFFE8F0EF);

  // Brand variations
  static Color get primary => isDark ? const Color(0xFF1EA89F) : deepTeal;
  static const Color primaryLight = Color(0xFF166965);
  static const Color primaryDark = Color(0xFF0A3331);
  static const Color secondary = warmMarigold;
  static const Color secondaryLight = Color(0xFFF5C567);
  static const Color accent = warmCoral;
  static const Color terracotta = warmCoral;

  static Color get successBackground =>
      isDark ? const Color(0xFF153326) : const Color(0xFFE6F2EC);
  static Color get errorBackground =>
      isDark ? const Color(0xFF381B1E) : const Color(0xFFFAEBEE);

  // Legacy mappings for backwards compatibility
  static const Color teal900 = deepTeal;
  static const Color teal800 = primaryLight;
  static const Color marigold100 = Color(0xFFFDF1DC);
  static const Color marigold500 = warmMarigold;
  static const Color marigold600 = Color(0xFFD1972D);
  static const Color brick100 = Color(0xFFFCE9E6);
  static const Color brick500 = warmCoral;

  static Color get paper50 => background;
  static Color get paper100 => softSurface;
  static Color get paper200 => border;
  static Color get ink400 => textHint;
  static Color get ink600 => textSecondary;
  static Color get ink900 => textPrimary;
  static const Color white = Color(0xFFFFFFFF);
}
