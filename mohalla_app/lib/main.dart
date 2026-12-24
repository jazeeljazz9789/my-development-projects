import 'package:flutter/material.dart';
import 'core/theme/app_theme.dart';
import 'core/theme/theme_service.dart';
import 'core/theme/app_colors.dart';
import 'core/constants/app_constants.dart';
import 'navigation/app_router.dart';

import 'services/auth_service.dart';
import 'core/network/api_client.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await themeService.init();

  apiClient.onUnauthenticated = () async {
    await AuthService(apiClient).logout();
    MohallaApp.navigatorKey.currentState?.pushNamedAndRemoveUntil(
      AppRouter.roleSelection,
      (route) => false,
    );
  };

  runApp(const MohallaApp());
}

class MohallaApp extends StatelessWidget {
  static final GlobalKey<NavigatorState> navigatorKey =
      GlobalKey<NavigatorState>();

  const MohallaApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: themeService,
      builder: (context, _) {
        return MaterialApp(
          title: AppConstants.appName,
          theme: AppTheme.lightTheme,
          darkTheme: AppTheme.darkTheme,
          themeMode: themeService.themeMode,
          debugShowCheckedModeBanner: false,
          navigatorKey: navigatorKey,
          initialRoute: AppRouter.splash,
          onGenerateRoute: AppRouter.generateRoute,
          builder: (context, child) {
            final isDark = Theme.of(context).brightness == Brightness.dark;
            if (AppColors.isDark != isDark) {
              AppColors.isDark = isDark;
            }
            return child!;
          },
        );
      },
    );
  }
}
