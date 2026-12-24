import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mohalla_app/core/theme/app_colors.dart';
import 'package:mohalla_app/core/theme/theme_service.dart';

class _MockHttpOverrides extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) {
    return super.createHttpClient(context);
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  HttpOverrides.global = _MockHttpOverrides();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  group('AppTheme and Dark Mode Tests', () {
    test('ThemeService initializes to system mode and persists preferences', () async {
      await themeService.init();
      expect(themeService.themeMode, equals(ThemeMode.system));

      await themeService.setThemeMode(ThemeMode.dark);
      expect(themeService.themeMode, equals(ThemeMode.dark));
      expect(themeService.isDarkActive, isTrue);
      expect(AppColors.isDark, isTrue);

      // Verify dynamic colors in dark mode
      expect(AppColors.background, equals(const Color(0xFF111615)));
      expect(AppColors.surface, equals(const Color(0xFF1A2220)));
      expect(AppColors.textPrimary, equals(const Color(0xFFF2F5F4)));

      // Switch back to light mode
      await themeService.setThemeMode(ThemeMode.light);
      expect(themeService.themeMode, equals(ThemeMode.light));
      expect(themeService.isDarkActive, isFalse);
      expect(AppColors.isDark, isFalse);

      // Verify dynamic colors in light mode
      expect(AppColors.background, equals(const Color(0xFFF9F7F3)));
      expect(AppColors.surface, equals(const Color(0xFFFFFFFF)));
      expect(AppColors.textPrimary, equals(const Color(0xFF222825)));

      // Restore system default
      await themeService.setThemeMode(ThemeMode.system);
      expect(themeService.themeMode, equals(ThemeMode.system));
    });
  });
}
